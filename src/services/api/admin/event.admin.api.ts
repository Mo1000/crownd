import {createServerFn} from "@tanstack/react-start";
import {EventStatusEnum} from "#/enums/event.enum.ts";
import {Event, getEm, Vote, VoteTransaction} from "#/lib/db";
import z from "zod";

/**
 * Server function to get events list with stats
 * Supports server-side pagination, search, and filtering
 */
export const getAdminEvents = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
      status: z
        .enum(EventStatusEnum)
        .optional()
        .default(EventStatusEnum.ACTIVE),
    })
  )
  .handler(async ({data}) => {
    const em = await getEm();

    // Parse and validate input with defaults
    const page = data?.page || 1;
    const limit = data?.limit || 10;
    const search = data?.search || "";
    const status = data?.status || EventStatusEnum.ACTIVE;

    try {
      // Build filter conditions
      const where: any = {};

      // Filter by status
      if (status !== EventStatusEnum.All) {
        where.status = status;
      }

      // Filter by search (name or organizer name)
      if (search) {
        where.$or = [
          {name: {$ilike: `%${search}%`}},
          {organizer: {name: {$ilike: `%${search}%`}}},
        ];
      }

      // Calculate pagination
      const offset = (page - 1) * limit;

      // Get events with count (server-side pagination)
      const [events, totalCount] = await em.findAndCount(Event, where, {
        populate: ["organizer", "categories", "nominees"],
        orderBy: {createdAt: "DESC"},
        limit,
        offset,
      });

      // Calculate stats for each event
      const eventsData = await Promise.all(
        events.map(async (event) => {
          // Count total votes for this event
          const totalVotes = await em.count(Vote, {event: event.id});

          // Calculate revenue from vote transactions
          const voteTransactions = await em.find(VoteTransaction, {
            event: event.id,
          });
          const revenue = voteTransactions.reduce(
            (sum, t) => sum + (t.totalAmount || 0),
            0
          );

          // Calculate days remaining
          const now = new Date();
          const closeDate = new Date(event.votingCloseAt);
          const daysRemaining =
            event.status === EventStatusEnum.ACTIVE
              ? Math.max(
                0,
                Math.ceil(
                  (closeDate.getTime() - now.getTime()) /
                  (1000 * 60 * 60 * 24)
                )
              )
              : null;

          return {
            id: event.id,
            name: event.name,
            slug: event.slug,
            organizer: event.organizer.name,
            organizerId: event.organizer.id,
            status: event.status,
            categories: event.categories.length,
            nominees: event.nominees.length,
            totalVotes,
            revenue,
            votingOpenAt: event.votingOpenAt.toString(),
            votingCloseAt: event.votingCloseAt.toString(),
            ceremonyAt: event.ceremonyAt?.toString() || null,
            daysRemaining,
          };
        })
      );

      // Calculate total stats (across all events, not just current page)
      const allActiveCount = await em.count(Event, {
        status: EventStatusEnum.ACTIVE,
      });
      const allDraftCount = await em.count(Event, {
        status: EventStatusEnum.DRAFT,
      });
      const allClosedCount = await em.count(Event, {
        status: EventStatusEnum.CLOSED,
      });
      const allTotalCount = await em.count(Event);

      const stats = {
        total: allTotalCount,
        active: allActiveCount,
        draft: allDraftCount,
        closed: allClosedCount,
      };

      return {
        data: eventsData,
        stats,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
      };
    } catch (error) {
      throw error;
    }
  });
