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
