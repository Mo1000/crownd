import {createServerFn} from "@tanstack/react-start";
import {EventStatusEnum} from "#/enums/event.enum.ts";
import z from "zod";

const LIMIT = 12;

export const searchPublicEvents = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      search: z.string().optional(),
      status: z.enum(["active", "closed"]).optional(),
      cursor: z.number().optional(),
      limit: z.number().optional(),
    }),
  )
  .handler(async ({data}) => {
    const {getEm, Event} = await import("#/lib/db");
    const em = await getEm();

    const limit = data.limit ?? LIMIT;
    const offset = data.cursor ?? 0;

    const statusFilter = data.status === "active"
      ? {status: EventStatusEnum.ACTIVE}
      : data.status === "closed"
        ? {status: EventStatusEnum.CLOSED}
        : {status: {$in: [EventStatusEnum.ACTIVE, EventStatusEnum.CLOSED]}};

    const nameFilter = data.search
      ? {name: {$ilike: `%${data.search}%`}}
      : {};

    const where = {...statusFilter, ...nameFilter};

    const [events, total] = await Promise.all([
      em.find(Event, where, {
        orderBy: {votingOpenAt: "DESC"},
        limit,
        offset,
      }),
      em.count(Event, where),
    ]);

    const nextCursor = offset + limit < total ? offset + limit : undefined;

    return {
      events: events.map((event) => ({
        id: event.id,
        name: event.name,
        slug: event.slug,
        description: event.description,
        bannerUrl: event.bannerUrl,
        logoUrl: event.logoUrl,
        emoji: event.emoji,
        status: event.status as "active" | "closed",
        votingOpenAt: event.votingOpenAt.toString(),
        votingCloseAt: event.votingCloseAt.toString(),
        ceremonyAt: event.ceremonyAt?.toString(),
      })),
      nextCursor,
      total,
    };
  });

export const getPublicEventBySlug = createServerFn({method: "GET"})
  .inputValidator(z.object({slug: z.string()}))
  .handler(async ({data}) => {
    const {getEm, Event, Category, Nominee} = await import("#/lib/db");
    const em = await getEm();

    const event = await em.findOne(
      Event,
      {
        slug: data.slug,
        status: {$in: [EventStatusEnum.ACTIVE, EventStatusEnum.CLOSED]},
      },
    );

    if (!event) throw new Error("EVENT_NOT_FOUND");

    const categories = await em.find(
      Category,
      {event, isActive: true},
      {orderBy: {order: "ASC"}},
    );

    const nominees = await em.find(
      Nominee,
      {event, isActive: true},
      {populate: ["category"]},
    );

    const conn = em.getConnection();
    const voteCounts = await conn.execute<{nominee_id: string; total: string}[]>(
      "SELECT nominee_id, SUM(vote_count)::text as total FROM votes WHERE event_id = ? GROUP BY nominee_id",
      [event.id],
    );

    const voteMap = new Map(voteCounts.map((r) => [r.nominee_id, Number(r.total)]));

    return {
      event: {
        id: event.id,
        name: event.name,
        slug: event.slug,
        description: event.description,
        bannerUrl: event.bannerUrl,
        logoUrl: event.logoUrl,
        emoji: event.emoji,
        location: event.location,
        status: event.status as "active" | "closed",
        votingOpenAt: event.votingOpenAt.toISOString(),
        votingCloseAt: event.votingCloseAt.toISOString(),
        ceremonyAt: event.ceremonyAt?.toISOString(),
        allowPublicResults: event.allowPublicResults,
        requireAccount: event.requireAccount,
        juryEnabled: event.juryEnabled,
        juryWeight: event.juryWeight,
      },
      categories: categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        description: cat.description,
        emoji: cat.emoji,
        voteType: cat.voteType as "free" | "paid",
        pricePerVote: cat.pricePerVote,
        nominees: nominees
          .filter((n) => n.category.id === cat.id)
          .map((n) => ({
            id: n.id,
            name: n.name,
            bio: n.bio,
            photoUrl: n.photoUrl,
            voteCount: voteMap.get(n.id) ?? 0,
          })),
      })),
    };
  });
