import { User } from "#/lib/db/entities/user.entity";
import { Event } from "#/lib/db/entities/event.entity";
import { Vote } from "#/lib/db/entities/vote.entity";
import {
  CreditTransaction,
  CreditTransactionType,
} from "#/lib/db/entities/credit-transaction.entity";
import { VoteTransaction } from "#/lib/db/entities/vote-transaction.entity";
import { EventStatus } from "#/enums/event.enum";
import { UserRoleEnum } from "#/enums/user.enum";
import { createServerFn } from "@tanstack/react-start";
import { getEm } from "#/lib/db";
import z from "zod";

/**
 * Server function to get admin dashboard KPIs
 */
export const getAdminKPIs = createServerFn({ method: "GET" }).handler(
  async () => {
    const em = await getEm();

    try {
      // Count organizers (exclude admins)
      const organizersCount = await em.count(User, {
        role: UserRoleEnum.ORGANIZER,
      });

      // Count active events
      const activeEventsCount = await em.count(Event, {
        status: EventStatus.ACTIVE,
      });

      // Count total votes
      const totalVotesCount = await em.count(Vote);

      // Calculate revenue (sum of all vote transactions)
      const voteTransactions = await em.find(VoteTransaction, {});
      const totalRevenue = voteTransactions.reduce(
        (sum, t) => sum + (t.totalAmount || 0),
        0,
      );

      // Count credits sold (sum of purchase transactions)
      const creditTransactions = await em.find(CreditTransaction, {
        type: CreditTransactionType.PURCHASE,
      });
      const totalCreditsSold = creditTransactions.reduce(
        (sum, t) => sum + (t.creditCount || 0),
        0,
      );

      return {
        organizers: organizersCount,
        activeEvents: activeEventsCount,
        totalVotes: totalVotesCount,
        revenue: totalRevenue,
        creditsSold: totalCreditsSold,
      };
    } catch (error) {
      throw error;
    }
  },
);

/**
 * Server function to get revenue breakdown
 */
export const getAdminRevenue = createServerFn({ method: "GET" }).handler(
  async () => {
    const em = await getEm();

    try {
      // Get all vote transactions
      const voteTransactions = await em.find(VoteTransaction, {});

      // Calculate totals
      const totalAmount = voteTransactions.reduce(
        (sum, t) => sum + (t.totalAmount || 0),
        0,
      );
      const commissions = voteTransactions.reduce(
        (sum, t) => sum + (t.crowndCommission || 0),
        0,
      );
      const paidVotesCount = voteTransactions.reduce(
        (sum, t) => sum + (t.voteCount || 0),
        0,
      );

      // Get credit sales
      const creditTransactions = await em.find(CreditTransaction, {
        type: CreditTransactionType.PURCHASE,
      });
      const creditsSales = creditTransactions.reduce(
        (sum, t) => sum + (t.amount || 0),
        0,
      );

      // Calculate commission rate (average)
      const avgCommissionRate =
        voteTransactions.length > 0 ? (commissions / totalAmount) * 100 : 10;

      return {
        total: totalAmount + creditsSales,
        creditsSales,
        commissions,
        commissionRate: `${avgCommissionRate.toFixed(1)}%`,
        paidVotes: paidVotesCount,
      };
    } catch (error) {
      throw error;
    }
  },
);

/**
 * Server function to get organizers list with stats
 * Supports server-side pagination, search, and status filtering
 */
export const getAdminOrganizers = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
      status: z.string().optional().default("all"),
    }),
  )
  .handler(async ({ data }) => {
    const em = await getEm();

    // Parse and validate input with defaults
    const page = data?.page || 1;
    const limit = data?.limit || 10;
    const search = data?.search || "";
    const status = data?.status || "all";

    try {
      // Build filter conditions
      const where: any = {
        role: UserRoleEnum.ORGANIZER,
      };

      // Filter by status
      if (status !== "all") {
        if (status === "suspended") {
          where.banned = true;
        } else if (status === "new") {
          where.banned = false;
          where.creditBalance = { $lt: 10 };
        } else if (status === "active") {
          where.banned = false;
          where.creditBalance = { $gte: 10 };
        }
      }

      // Filter by search (name or email)
      if (search) {
        where.$or = [
          { name: { $ilike: `%${search}%` } },
          { email: { $ilike: `%${search}%` } },
        ];
      }

      // Calculate pagination
      const offset = (page - 1) * limit;

      // Get organizers with count (server-side pagination)
      const [organizers, totalCount] = await em.findAndCount(User, where, {
        populate: ["events"],
        orderBy: { createdAt: "DESC" },
        limit,
        offset,
      });

      const organizersData = organizers.map((org) => ({
        id: org.id,
        name: org.name,
        email: org.email,
        registeredDate: org.createdAt.toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        status: org.banned
          ? ("suspended" as const)
          : org.creditBalance < 10
            ? ("new" as const)
            : ("active" as const),
        credits: org.creditBalance,
        events: org.events.length,
      }));

      // Calculate total stats (across all organizers, not just current page)
      const allActiveCount = await em.count(User, {
        role: UserRoleEnum.ORGANIZER,
        banned: false,
        creditBalance: { $gte: 10 },
      });
      const allNewCount = await em.count(User, {
        role: UserRoleEnum.ORGANIZER,
        banned: false,
        creditBalance: { $lt: 10 },
      });
      const allSuspendedCount = await em.count(User, {
        role: UserRoleEnum.ORGANIZER,
        banned: true,
      });
      const allTotalCount = await em.count(User, {
        role: UserRoleEnum.ORGANIZER,
      });

      const stats = {
        total: allTotalCount,
        active: allActiveCount,
        new: allNewCount,
        suspended: allSuspendedCount,
      };

      return {
        data: organizersData,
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

/**
 * Server function to get events list with stats
 * Supports server-side pagination, search, and filtering
 */
export const getAdminEvents = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
      status: z.string().optional().default("all"),
    }),
  )
  .handler(async ({ data }) => {
    const em = await getEm();

    // Parse and validate input with defaults
    const page = data?.page || 1;
    const limit = data?.limit || 10;
    const search = data?.search || "";
    const status = data?.status || "all";

    try {
      // Build filter conditions
      const where: any = {};

      // Filter by status
      if (status !== "all") {
        where.status = status;
      }

      // Filter by search (name or organizer name)
      if (search) {
        where.$or = [
          { name: { $ilike: `%${search}%` } },
          { organizer: { name: { $ilike: `%${search}%` } } },
        ];
      }

      // Calculate pagination
      const offset = (page - 1) * limit;

      // Get events with count (server-side pagination)
      const [events, totalCount] = await em.findAndCount(Event, where, {
        populate: ["organizer", "categories", "nominees"],
        orderBy: { createdAt: "DESC" },
        limit,
        offset,
      });

      // Calculate stats for each event
      const eventsData = await Promise.all(
        events.map(async (event) => {
          // Count total votes for this event
          const totalVotes = await em.count(Vote, { event: event.id });

          // Calculate revenue from vote transactions
          const voteTransactions = await em.find(VoteTransaction, {
            event: event.id,
          });
          const revenue = voteTransactions.reduce(
            (sum, t) => sum + (t.totalAmount || 0),
            0,
          );

          // Calculate days remaining
          const now = new Date();
          const closeDate = new Date(event.votingCloseAt);
          const daysRemaining =
            event.status === EventStatus.ACTIVE
              ? Math.max(
                  0,
                  Math.ceil(
                    (closeDate.getTime() - now.getTime()) /
                      (1000 * 60 * 60 * 24),
                  ),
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
        }),
      );

      // Calculate total stats (across all events, not just current page)
      const allActiveCount = await em.count(Event, {
        status: EventStatus.ACTIVE,
      });
      const allDraftCount = await em.count(Event, {
        status: EventStatus.DRAFT,
      });
      const allClosedCount = await em.count(Event, {
        status: EventStatus.CLOSED,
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
