import { User } from "#/lib/db/entities/user.entity";
import { Event } from "#/lib/db/entities/event.entity";
import { Vote } from "#/lib/db/entities/vote.entity";
import { CreditTransaction } from "#/lib/db/entities/credit-transaction.entity";
import { VoteTransaction } from "#/lib/db/entities/vote-transaction.entity";
import { AuditLog } from "#/lib/db/entities/audit-log.entity";
import { Complaint } from "#/lib/db/entities/complaint.entity";
import { PlatformSetting } from "#/lib/db/entities/platform-setting.entity";
import { CreditPack } from "#/lib/db/entities/credit-pack.entity";
import { EventStatusEnum } from "#/enums/event.enum";
import {
  OrganizerStatusEnum,
  UserRoleEnum,
  VoteTypeEnum,
} from "#/enums/user.enum";
import { createServerFn } from "@tanstack/react-start";
import { Category, getEm, Nominee } from "#/lib/db";
import z from "zod";
import { CreditTransactionTypeEnum } from "#/enums/credit.enum";
import { AuditActionEnum, AuditEntityEnum } from "#/enums/audit.enum";
import {
	ComplaintStatusEnum,
	ComplaintTypeEnum,
} from "#/enums/complaint.enum";
import { PlatformSettingsEnum } from "#/enums/settings.enum";
import type {PlatformSettingData} from "#/types/entities.ts";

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
        status: EventStatusEnum.ACTIVE,
      });

      // Count total votes
      const totalVotesCount = await em.count(Vote);

      // Calculate revenue (sum of all vote transactions)
      const voteTransactions = await em.find(VoteTransaction, {});
      const totalRevenue = voteTransactions.reduce(
        (sum, t) => sum + (t.totalAmount || 0),
        0
      );

      // Count credits sold (sum of purchase transactions)
      const creditTransactions = await em.find(CreditTransaction, {
        type: CreditTransactionTypeEnum.PURCHASE,
      });
      const totalCreditsSold = creditTransactions.reduce(
        (sum, t) => sum + (t.creditCount || 0),
        0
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
  }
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
        0
      );
      const commissions = voteTransactions.reduce(
        (sum, t) => sum + (t.crowndCommission || 0),
        0
      );
      const paidVotesCount = voteTransactions.reduce(
        (sum, t) => sum + (t.voteCount || 0),
        0
      );

      // Get credit sales
      const creditTransactions = await em.find(CreditTransaction, {
        type: CreditTransactionTypeEnum.PURCHASE,
      });
      const creditsSales = creditTransactions.reduce(
        (sum, t) => sum + (t.amount || 0),
        0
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
  }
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
      status: z
        .enum(OrganizerStatusEnum)
        .optional()
        .default(OrganizerStatusEnum.ALL),
    })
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
      const where: Record<string, any> = {
        role: UserRoleEnum.ORGANIZER,
      };

      if (status && status !== OrganizerStatusEnum.ALL) {
        if (status === OrganizerStatusEnum.LOW_CREDIT) {
          where.creditBalance = { $lt: 15 };
        } else {
          where.status = status;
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
        status: org.status,
        credits: org.creditBalance,
        events: org.events.length,
      }));

      // Calculate total stats (across all organizers, not just current page)
      const allActiveCount = await em.count(User, {
        role: UserRoleEnum.ORGANIZER,
        status: OrganizerStatusEnum.ACTIVE,
      });
      const allNewCount = await em.count(User, {
        role: UserRoleEnum.ORGANIZER,
        status: OrganizerStatusEnum.NEW,
      });
      const allSuspendedCount = await em.count(User, {
        role: UserRoleEnum.ORGANIZER,
        status: OrganizerStatusEnum.SUSPENDED,
      });
      const allTotalCount = await em.count(User, {
        role: UserRoleEnum.ORGANIZER,
      });
      const allLowCreditCount = await em.count(User, {
        role: UserRoleEnum.ORGANIZER,
        creditBalance: { $lt: 15 },
      });

      const stats = {
        total: allTotalCount,
        active: allActiveCount,
        new: allNewCount,
        suspended: allSuspendedCount,
        lowCredit: allLowCreditCount,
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
 * Server function to get a single organizer's full details
 * Returns profile, events, credit transactions, and computed stats
 */
export const getAdminOrganizerDetail = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const em = await getEm();

    const organizer = await em.findOneOrFail(User, data.id, {
      populate: ["events", "creditTransactions"],
    })




    const events = organizer.events.getItems().map((e) => ({
      id: e.id,
      name: e.name,
      slug: e.slug,
      status: e.status,
      creditsCost: e.creditsCost,
      votingOpenAt: new Date(e.votingOpenAt).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      votingCloseAt: new Date(e.votingCloseAt).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      createdAt: e.createdAt.toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    }));




    const creditTransactions = organizer.creditTransactions
      .getItems()
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((t) => ({
        id: t.id,
        type: t.type,
        amount: t.amount,
        creditCount: t.creditCount,
        description: t.description,
        paymentRef: t.paymentRef,
        createdAt: t.createdAt.toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      }));

    const totalCreditsPurchased = creditTransactions
      .filter((t) => t.type === CreditTransactionTypeEnum.PURCHASE)
      .reduce((sum, t) => sum + t.creditCount, 0);

    const totalCreditsSpent = creditTransactions
      .filter((t) => t.type === CreditTransactionTypeEnum.DEDUCTION)
      .reduce((sum, t) => sum + Math.abs(t.creditCount), 0);

    const totalCreditsManual = creditTransactions
      .filter((t) => t.type === CreditTransactionTypeEnum.MANUAL)
      .reduce((sum, t) => sum + t.creditCount, 0);

    // Total votes across all organizer events
    const totalVotes = await em.count(
    Vote,
      { event: { organizer: organizer.id } }
    );

    return {
      id: organizer.id,
      name: organizer.name,
      email: organizer.email,
      status: organizer.status,
      creditBalance: organizer.creditBalance,
      emailVerified: organizer.emailVerified,
      banned: organizer.banned,
      banReason: organizer.banReason,
      registeredAt: organizer.createdAt.toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      stats: {
        totalEvents: events.length,
        activeEvents: events.filter((e) => e.status === "active").length,
        totalVotes,
        totalCreditsPurchased,
        totalCreditsSpent,
        totalCreditsManual,
      },
      events,
      creditTransactions,
    };
  });

/**
 * Server function to update an organizer's status (active / suspended)
 */
export const updateOrganizerStatus = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string(),
      status: z.enum([OrganizerStatusEnum.ACTIVE, OrganizerStatusEnum.SUSPENDED]),
    })
  )
  .handler(async ({ data }) => {
    const em = await getEm();
    const organizer = await em.findOneOrFail(User, data.id);
    organizer.status = data.status as OrganizerStatusEnum;
    await em.flush();
    return { success: true };
  });

/**
 * Server function to manually add credits to an organizer
 */
export const addCreditsToOrganizer = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string(),
      creditCount: z.number().min(1),
      description: z.string().optional(),
    })
  )
  .handler(async ({ data }) => {
    const em = await getEm();
    const organizer = await em.findOneOrFail(User, data.id);

    organizer.creditBalance += data.creditCount;

    const tx = em.create(CreditTransaction, {
      organizer,
      amount: 0,
      creditCount: data.creditCount,
      type: CreditTransactionTypeEnum.MANUAL,
      description: data.description || `Attribution manuelle: ${data.creditCount} crédits`,
    });

    em.persist(tx);
    await em.flush();
    return { success: true, newBalance: organizer.creditBalance };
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
      status: z
        .enum(EventStatusEnum)
        .optional()
        .default(EventStatusEnum.ACTIVE),
    })
  )
  .handler(async ({ data }) => {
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

/**
 * Server function to get votes list with stats
 * Supports server-side pagination, search, and filtering
 */
export const getAdminVotes = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
      type: z.enum(VoteTypeEnum).optional().default(VoteTypeEnum.ALL),
    })
  )
  .handler(async ({ data }) => {
    const em = await getEm();

    // Parse and validate input with defaults
    const page = data?.page || 1;
    const limit = data?.limit || 10;
    const search = data?.search || "";
    const type = data?.type || "all";

    try {
      // Build filter conditions
      const where: Record<string, any> = {};

      // Filter by vote type (free/paid)
      if (type === VoteTypeEnum.FREE) {
        where.isPaid = false;
      } else if (type === VoteTypeEnum.PAID) {
        where.isPaid = true;
      }

      // Filter by search (nominee name or event name)
      if (search) {
        where.$or = [
          { nominee: { name: { $ilike: `%${search}%` } } },
          { event: { name: { $ilike: `%${search}%` } } },
          { voterEmail: { $ilike: `%${search}%` } },
        ];
      }

      // Calculate pagination
      const offset = (page - 1) * limit;

      // Get votes with count (server-side pagination)
      const [votes, totalCount] = await em.findAndCount(Vote, where, {
        populate: ["nominee", "category", "event", "transaction"],
        orderBy: { createdAt: "DESC" },
        limit,
        offset,
      });

      const votesData = votes.map((vote) => ({
        id: vote.id,
        nominee: vote.nominee.name,
        nomineePhoto: vote.nominee.photoUrl,
        category: vote.category.name,
        event: vote.event.name,
        eventSlug: vote.event.slug,
        voteCount: vote.voteCount,
        isPaid: vote.isPaid,
        voterEmail: vote.voterEmail,
        voterPhone: vote.voterPhone,
        totalAmount: vote.transaction?.totalAmount || 0,
        votedAt: vote.createdAt.toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      }));

      // Calculate total stats (across all votes, not just current page)
      const allFreeCount = await em.count(Vote, { isPaid: false });
      const allPaidCount = await em.count(Vote, { isPaid: true });
      const allTotalCount = await em.count(Vote);

      // Calculate total revenue from paid votes
      const paidVotes = await em.find(
        Vote,
        { isPaid: true },
        {
          populate: ["transaction"],
        }
      );
      const totalRevenue = paidVotes.reduce(
        (sum, v) => sum + (v.transaction?.totalAmount || 0),
        0
      );

      const stats = {
        total: allTotalCount,
        free: allFreeCount,
        paid: allPaidCount,
        revenue: totalRevenue,
      };

      return {
        data: votesData,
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
 * Server function to get credits list with stats
 * Supports server-side pagination, search, and type filtering
 */
export const getAdminCredits = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
      type: z
        .enum(CreditTransactionTypeEnum)
        .optional()
        .default(CreditTransactionTypeEnum.ALL),
    })
  )
  .handler(async ({ data }) => {
    const em = await getEm();

    // Parse and validate input with defaults
    const page = data?.page || 1;
    const limit = data?.limit || 10;
    const search = data?.search || "";
    const type = data?.type || "all";

    try {
      // Build filter conditions
      const where: Record<string, any> = {};

      // Filter by transaction type
      if (type && type !== CreditTransactionTypeEnum.ALL) {
        where.type = type;
      }

      // Filter by search (organizer name or email)
      if (search) {
        where.organizer = {
          $or: [
            { name: { $ilike: `%${search}%` } },
            { email: { $ilike: `%${search}%` } },
          ],
        };
      }

      // Calculate pagination
      const offset = (page - 1) * limit;

      // Get credits with count (server-side pagination)
      const [credits, totalCount] = await em.findAndCount(
        CreditTransaction,
        where,
        {
          populate: ["organizer"],
          orderBy: { createdAt: "DESC" },
          limit,
          offset,
        }
      );

      const creditsData = credits.map((credit) => ({
        id: credit.id,
        organizer: credit.organizer.name,
        organizerEmail: credit.organizer.email,
        amount: credit.amount,
        creditCount: credit.creditCount,
        type: credit.type,
        description: credit.description,
        paymentRef: credit.paymentRef,
        createdAt: credit.createdAt.toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      }));

      // Calculate total stats (across all credits, not just current page)
      const allPurchaseCount = await em.count(CreditTransaction, {
        type: CreditTransactionTypeEnum.PURCHASE,
      });
      const allDeductionCount = await em.count(CreditTransaction, {
        type: CreditTransactionTypeEnum.DEDUCTION,
      });
      const allManualCount = await em.count(CreditTransaction, {
        type: CreditTransactionTypeEnum.MANUAL,
      });
      const allTotalCount = await em.count(CreditTransaction);

      // Calculate total credits sold
      const purchaseTransactions = await em.find(CreditTransaction, {
        type: CreditTransactionTypeEnum.PURCHASE,
      });
      const totalSold = purchaseTransactions.reduce(
        (sum, t) => sum + (t.creditCount || 0),
        0
      );

      // Calculate total credits deducted
      const deductionTransactions = await em.find(CreditTransaction, {
        type: CreditTransactionTypeEnum.DEDUCTION,
      });
      const totalDeducted = deductionTransactions.reduce(
        (sum, t) => sum + (t.creditCount || 0),
        0
      );

      // Calculate total revenue
      const totalRevenue = purchaseTransactions.reduce(
        (sum, t) => sum + (t.amount || 0),
        0
      );

      const stats = {
        total: allTotalCount,
        purchase: allPurchaseCount,
        deduction: allDeductionCount,
        manual: allManualCount,
        totalSold,
        totalDeducted,
        totalRevenue,
      };

      return {
        data: creditsData,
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
 * Server function to get commissions list with stats
 * Shows vote transactions with commission breakdown
 */
export const getAdminCommissions = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
    })
  )
  .handler(async ({ data }) => {
    const em = await getEm();

    // Parse and validate input with defaults
    const page = data?.page || 1;
    const limit = data?.limit || 10;
    const search = data?.search || "";

    try {
      // Build filter conditions for votes with organizers
      const where: Record<string, any> = {};

      if (search) {
        where.event = {
          $or: [
            { name: { $ilike: `%${search}%` } },
            { organizer: { name: { $ilike: `%${search}%` } } },
          ],
        };
      }

      // Calculate pagination
      const offset = (page - 1) * limit;

      // Get vote transactions with pagination
      const [voteTransactions, totalCount] = await em.findAndCount(
        VoteTransaction,
        where,
        {
          populate: ["event", "event.organizer"],
          orderBy: { createdAt: "DESC" },
          limit,
          offset,
        }
      );

      const commissionsData = voteTransactions.map((transaction) => ({
        id: transaction.id,
        event: transaction.event.name,
        organizer: transaction.event.organizer.name,
        organizerEmail: transaction.event.organizer.email,
        voteCount: transaction.voteCount,
        totalAmount: transaction.totalAmount,
        crowndCommission: transaction.crowndCommission,
        netAmount: transaction.netAmount,
        commissionRate: transaction.totalAmount
          ? (
              (transaction.crowndCommission / transaction.totalAmount) *
              100
            ).toFixed(1)
          : "0.0",
        createdAt:
          transaction.createdAt?.toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }) || "",
      }));

      // Calculate total stats
      const allVoteTransactions = await em.find(VoteTransaction, {});

      const totalCommission = allVoteTransactions.reduce(
        (sum, t) => sum + (t.crowndCommission || 0),
        0
      );
      const totalRevenue = allVoteTransactions.reduce(
        (sum, t) => sum + (t.totalAmount || 0),
        0
      );
      const totalNet = allVoteTransactions.reduce(
        (sum, t) => sum + (t.netAmount || 0),
        0
      );
      const totalVotes = allVoteTransactions.reduce(
        (sum, t) => sum + (t.voteCount || 0),
        0
      );

      // Calculate average commission rate
      const avgCommissionRate =
        totalRevenue > 0
          ? ((totalCommission / totalRevenue) * 100).toFixed(1)
          : "0.0";

      const stats = {
        totalTransactions: allVoteTransactions.length,
        totalCommission,
        totalRevenue,
        totalNet,
        totalVotes,
        avgCommissionRate: `${avgCommissionRate}%`,
      };

      return {
        data: commissionsData,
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
 * Server function to get admin reports data
 * Aggregates platform analytics including revenue, users, events, and votes trends
 */
export const getAdminReports = createServerFn({ method: "GET" }).handler(
  async () => {
    const em = await getEm();

    try {
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      // User stats
      const totalUsers = await em.count(User);
      const recentUsers = await em.count(User, {
        createdAt: { $gte: thirtyDaysAgo },
      });

      // Organizers stats
      const totalOrganizers = await em.count(User, {
        role: UserRoleEnum.ORGANIZER,
      });
      const pendingOrganizers = await em.count(User, {
        role: UserRoleEnum.ORGANIZER,
        status: OrganizerStatusEnum.NEW,
      });

      // Events stats
      const totalEvents = await em.count(Event);
      const activeEvents = await em.count(Event, {
        status: EventStatusEnum.ACTIVE,
      });
      const completedEvents = await em.count(Event, {
        status: EventStatusEnum.CLOSED,
      });
      const draftEvents = await em.count(Event, {
        status: EventStatusEnum.DRAFT,
      });

      // Categories and nominees
      const totalCategories = await em.count(Category);
      const totalNominees = await em.count(Nominee);

      // Votes stats
      const totalVotes = await em.count(Vote);
      const recentVotes = await em.count(Vote, {
        createdAt: { $gte: sevenDaysAgo },
      });

      // Revenue calculations
      const voteTransactions = await em.find(VoteTransaction, {});
      const totalRevenue = voteTransactions.reduce(
        (sum, t) => sum + (t.totalAmount || 0),
        0
      );
      const totalCommissions = voteTransactions.reduce(
        (sum, t) => sum + (t.crowndCommission || 0),
        0
      );
      const netRevenue = totalRevenue - totalCommissions;

      // Credit sales
      const creditPurchases = await em.find(CreditTransaction, {
        type: CreditTransactionTypeEnum.PURCHASE,
      });
      const creditsRevenue = creditPurchases.reduce(
        (sum, t) => sum + (t.amount || 0),
        0
      );
      const totalCreditsSold = creditPurchases.reduce(
        (sum, t) => sum + (t.creditCount || 0),
        0
      );

      // Platform metrics
      const avgCommissionRate =
        totalRevenue > 0
          ? ((totalCommissions / totalRevenue) * 100).toFixed(1)
          : "0.0";
      const avgRevenuePerEvent =
        totalEvents > 0 ? (totalRevenue / totalEvents).toFixed(0) : "0";
      const avgVotesPerEvent =
        totalEvents > 0 ? Math.round(totalVotes / totalEvents) : 0;

      // Calculate daily revenue for last 7 days
      const dailyRevenue = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dayStart = new Date(date.setHours(0, 0, 0, 0));
        const dayEnd = new Date(date.setHours(23, 59, 59, 999));

        const dayTransactions = voteTransactions.filter((t) => {
          const tDate = t.createdAt;
          return tDate >= dayStart && tDate <= dayEnd;
        });

        const dayRevenue = dayTransactions.reduce(
          (sum, t) => sum + (t.totalAmount || 0),
          0
        );

        dailyRevenue.push({
          date: dayStart.toLocaleDateString("fr-FR", {
            weekday: "short",
            day: "numeric",
          }),
          revenue: dayRevenue,
        });
      }

      return {
        overview: {
          totalUsers,
          recentUsers,
          totalOrganizers,
          pendingOrganizers,
          totalEvents,
          activeEvents,
          completedEvents,
          draftEvents,
          totalCategories,
          totalNominees,
          totalVotes,
          recentVotes,
        },
        financial: {
          totalRevenue,
          totalCommissions,
          netRevenue,
          creditsRevenue,
          totalCreditsSold,
          avgCommissionRate: `${avgCommissionRate}%`,
          avgRevenuePerEvent: parseInt(avgRevenuePerEvent),
        },
        engagement: {
          avgVotesPerEvent,
          totalVoteTransactions: voteTransactions.length,
          recentVotes,
        },
        trends: {
          dailyRevenue,
        },
      };
    } catch (error) {
      throw error;
    }
  }
);

/**
 * Server function to get audit logs list
 * Shows system activity with pagination, search, and filters
 */
export const getAdminAuditLogs = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
      action: z.enum(AuditActionEnum).optional(),
      entityType: z.enum(AuditEntityEnum).optional(),
    })
  )
  .handler(async ({ data }) => {
    const em = await getEm();

    // Parse and validate input with defaults
    const page = data?.page || 1;
    const limit = data?.limit || 10;
    const search = data?.search || "";
    const action = data?.action;
    const entityType = data?.entityType;

    try {
      // Build filter conditions
      const where: Record<string, any> = {};

      if (search) {
        where.$or = [
          { description: { $ilike: `%${search}%` } },
          { user: { name: { $ilike: `%${search}%` } } },
          { user: { email: { $ilike: `%${search}%` } } },
        ];
      }

      if (action) {
        where.action = action;
      }

      if (entityType) {
        where.entityType = entityType;
      }

      // Calculate pagination
      const offset = (page - 1) * limit;

      // Get audit logs with pagination
      const [auditLogs, totalCount] = await em.findAndCount(AuditLog, where, {
        populate: ["user"],
        orderBy: { createdAt: "DESC" },
        limit,
        offset,
      });

      const auditLogsData = auditLogs.map((log) => ({
        id: log.id,
        user: log.user?.name || "Système",
        userEmail: log.user?.email || "-",
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        description: log.description,
        ipAddress: log.ipAddress || "-",
        createdAt:
          log.createdAt?.toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }) || "",
      }));

      // Calculate stats
      const totalLogs = await em.count(AuditLog);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayLogs = await em.count(AuditLog, {
        createdAt: { $gte: today },
      });

      // Get counts by action type
      const actionCounts: Record<string, number> = {};
      for (const actionType of Object.values(AuditActionEnum)) {
        actionCounts[actionType] = await em.count(AuditLog, {
          action: actionType,
        });
      }

      const stats = {
        total: totalLogs,
        today: todayLogs,
        actionCounts,
      };

      return {
        data: auditLogsData,
        stats,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
      };
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      throw error;
    }
  });

/**
 * Server function to get complaints list with stats
 * Supports server-side pagination, search, and status/type filtering
 */
export const getAdminComplaints = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
      status: z.enum(ComplaintStatusEnum).optional(),
      type: z.enum(ComplaintTypeEnum).optional(),
    })
  )
  .handler(async ({ data }) => {
    const em = await getEm();

    const page = data?.page || 1;
    const limit = data?.limit || 10;
    const search = data?.search || "";
    const status = data?.status;
    const type = data?.type;

    try {
      const where: Record<string, any> = {};

      if (status) {
        where.status = status;
      }

      if (type) {
        where.type = type;
      }

      if (search) {
        where.$or = [
          { reporterEmail: { $ilike: `%${search}%` } },
          { reporterName: { $ilike: `%${search}%` } },
          { description: { $ilike: `%${search}%` } },
        ];
      }

      const offset = (page - 1) * limit;

      const [complaints, totalCount] = await em.findAndCount(
        Complaint,
        where,
        {
          populate: ["event"],
          orderBy: { createdAt: "DESC" },
          limit,
          offset,
        }
      );

      const complaintsData = complaints.map((c) => ({
        id: c.id,
        reporterEmail: c.reporterEmail,
        reporterName: c.reporterName || null,
        type: c.type,
        status: c.status,
        entityType: c.entityType,
        entityId: c.entityId || null,
        event: c.event?.name || null,
        eventId: c.event?.id || null,
        description: c.description,
        adminNote: c.adminNote || null,
        resolvedAt: c.resolvedAt
          ? c.resolvedAt.toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })
          : null,
        ipAddress: c.ipAddress || null,
        createdAt: c.createdAt.toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      }));

      const totalComplaints = await em.count(Complaint);
      const pendingCount = await em.count(Complaint, {
        status: ComplaintStatusEnum.PENDING,
      });
      const resolvedCount = await em.count(Complaint, {
        status: ComplaintStatusEnum.RESOLVED,
      });
      const dismissedCount = await em.count(Complaint, {
        status: ComplaintStatusEnum.DISMISSED,
      });
      const fraudCount = await em.count(Complaint, {
        type: ComplaintTypeEnum.FRAUD,
      });

      const stats = {
        total: totalComplaints,
        pending: pendingCount,
        resolved: resolvedCount,
        dismissed: dismissedCount,
        fraud: fraudCount,
      };

      return {
        data: complaintsData,
        stats,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
      };
    } catch (error) {
      console.error("Error fetching complaints:", error);
      throw error;
    }
  });

/**
 * Server function to update complaint status
 */
export const updateComplaintStatus = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string(),
      status: z.enum(ComplaintStatusEnum),
      adminNote: z.string().optional(),
    })
  )
  .handler(async ({ data }) => {
    const em = await getEm();

    try {
      const complaint = await em.findOneOrFail(Complaint, data.id);

      complaint.status = data.status;

      if (data.adminNote !== undefined) {
        complaint.adminNote = data.adminNote;
      }

      if (
        data.status === ComplaintStatusEnum.RESOLVED ||
        data.status === ComplaintStatusEnum.DISMISSED
      ) {
        complaint.resolvedAt = new Date();
      }

      await em.flush();

      return { success: true };
    } catch (error) {
      console.error("Error updating complaint:", error);
      throw error;
    }
  });

// Default settings applied on first load if missing
const DEFAULT_SETTINGS: Array<

Pick<PlatformSettingData,"key"|"value"|"label"|"description"|"valueType"|"isDisabled">
> = [
  {
    key: PlatformSettingsEnum.commission_rate,
    value: "10",
    label: "Taux de commission (%)",
    description: "Pourcentage prélevé sur chaque transaction de vote payant",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.credit_price,
    value: "100",
    label: "Prix par crédit (FCFA)",
    description: "Montant en FCFA pour acheter 1 crédit",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.min_credit_pack,
    value: "50",
    label: "Pack minimum (crédits)",
    description: "Nombre minimum de crédits par achat",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.low_credit_alert_threshold,
    value: "15",
    label: "Seuil d'alerte crédit bas",
    description:
      "Envoyer une notification à l'organisateur quand son solde passe sous ce seuil",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.support_email,
    value: "support@crownd.io",
    label: "Email de support",
    description: "Email de contact affiché aux utilisateurs",
    valueType: "string",
  },
  {
    key: PlatformSettingsEnum.platform_name,
    value: "Crownd",
    label: "Nom de la plateforme",
    description: "Nom officiel de la plateforme",
    valueType: "string",
    isDisabled: true,
  },
  {
    key: PlatformSettingsEnum.max_events_per_organizer,
    value: "0",
    label: "Événements max par organisateur",
    description: "0 = illimité (limité uniquement par les crédits)",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.vote_rate_limit_per_minute,
    value: "30",
    label: "Limite de votes par minute (par IP)",
    description: "Nombre maximum de votes acceptés par IP par minute (anti-fraude)",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.event_cost_base,
    value: "10",
    label: "Création d'événement (base)",
    description: "Crédits déduits à chaque création d'événement",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.event_cost_paid_votes,
    value: "5",
    label: "Votes payants activés",
    description: "Crédits supplémentaires si les votes payants sont activés",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.event_cost_jury,
    value: "3",
    label: "Système jury activé",
    description: "Crédits supplémentaires si le système jury est activé",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.event_cost_custom_page,
    value: "2",
    label: "Page personnalisée (logo/couleurs)",
    description: "Crédits supplémentaires pour une page personnalisée",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.event_cost_export,
    value: "2",
    label: "Export résultats (Excel/CSV)",
    description: "Crédits supplémentaires pour l'export des résultats",
    valueType: "number",
  },
];

/**
 * Server function to get all platform settings
 * Seeds defaults if settings don't exist yet
 */
export const getPlatformSettings = createServerFn({ method: "GET" }).handler(
  async () => {
    const em = await getEm();

    try {
      // Seed missing defaults
      for (const def of DEFAULT_SETTINGS) {
        const existing = await em.findOne(PlatformSetting, { key: def.key });
        if (!existing) {
          const setting = em.create(PlatformSetting, def);
          em.persist(setting);
        }
      }
      await em.flush();

      const settings = await em.find(PlatformSetting, {});

      return settings.map((s) => ({
        id: s.id,
        key: s.key,
        value: s.value,
        label: s.label || s.key,
        description: s.description || null,
        valueType: s.valueType,
        isDisabled: s.isDisabled || false,
      }));
    } catch (error) {
      console.error("Error fetching platform settings:", error);
      throw error;
    }
  }
);

/**
 * Server function to update a platform setting by key
 */
export const updatePlatformSetting = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      key: z.enum(PlatformSettingsEnum),
      value: z.string(),
    })
  )
  .handler(async ({ data }) => {
    const em = await getEm();

    try {
      const setting = await em.findOne(PlatformSetting, { key: data.key });

      if (!setting) {
        throw new Error(`Setting "${data.key}" not found`);
      }

      setting.value = data.value;
      await em.flush();

      return { success: true };
    } catch (error) {
      console.error("Error updating platform setting:", error);
      throw error;
    }
  });

const DEFAULT_CREDIT_PACKS = [
  { name: "Starter", creditCount: 50, price: 5000, order: 0 },
  { name: "Standard", creditCount: 120, price: 10000, order: 1 },
  { name: "Premium", creditCount: 300, price: 22000, order: 2 },
  { name: "Enterprise", creditCount: 700, price: 45000, order: 3 },
];

/**
 * Server function to get all credit packs
 */
export const getCreditPacks = createServerFn({ method: "GET" }).handler(
  async () => {
    const em = await getEm();

    try {
      // Seed defaults if none exist
      const count = await em.count(CreditPack);
      if (count === 0) {
        for (const pack of DEFAULT_CREDIT_PACKS) {
          const packMapped={...pack,isActive:true}
          em.persist(em.create(CreditPack, packMapped));
        }
        await em.flush();
      }

      const packs = await em.find(CreditPack, {}, { orderBy: { order: "ASC" } });

      return packs.map((p) => ({
        id: p.id,
        name: p.name,
        creditCount: p.creditCount,
        price: p.price,
        isActive: p.isActive,
        order: p.order,
        pricePerCredit: p.creditCount > 0 ? Math.round(p.price / p.creditCount) : 0,
      }));
    } catch (error) {
      console.error("Error fetching credit packs:", error);
      throw error;
    }
  }
);

/**
 * Server function to create a credit pack
 */
export const createCreditPack = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      name: z.string().min(1),
      creditCount: z.number().min(1),
      price: z.number().min(0),
      isActive: z.boolean().optional().default(true),
    })
  )
  .handler(async ({ data }) => {
    const em = await getEm();

    try {
      const maxOrder = await em.count(CreditPack);
      const pack = em.create(CreditPack, {
        name: data.name,
        creditCount: data.creditCount,
        price: data.price,
        isActive: data.isActive ?? true,
        order: maxOrder,
      });
       em.persist(pack);
       await em.flush();

      return { success: true, id: pack.id };
    } catch (error) {
      console.error("Error creating credit pack:", error);
      throw error;
    }
  });

/**
 * Server function to update a credit pack
 */
export const updateCreditPack = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string(),
      name: z.string().min(1).optional(),
      creditCount: z.number().min(1).optional(),
      price: z.number().min(0).optional(),
      isActive: z.boolean().optional(),
    })
  )
  .handler(async ({ data }) => {
    const em = await getEm();

    try {
      const pack = await em.findOneOrFail(CreditPack, data.id);

      if (data.name !== undefined) pack.name = data.name;
      if (data.creditCount !== undefined) pack.creditCount = data.creditCount;
      if (data.price !== undefined) pack.price = data.price;
      if (data.isActive !== undefined) pack.isActive = data.isActive;

      await em.flush();

      return { success: true };
    } catch (error) {
      console.error("Error updating credit pack:", error);
      throw error;
    }
  });

/**
 * Server function to delete a credit pack
 */
export const deleteCreditPack = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const em = await getEm();

    try {
      const pack = await em.findOneOrFail(CreditPack, data.id);
     const res= await em.nativeDelete(CreditPack,{
        id: pack.id,
      });

      if(res===1)
      return { success: true };
      else
      return { success: false };
    } catch (error) {
      console.error("Error deleting credit pack:", error);
      throw error;
    }
  });

/**
 * Server function to list all admin users
 */
export const getAdminAdmins = createServerFn({ method: "POST" }).handler(
	async () => {
		const em = await getEm();
		const admins = await em.find(
			User,
			{ role: UserRoleEnum.ADMIN },
			{ orderBy: { createdAt: "DESC" } },
		);
		return admins.map((admin) => ({
			id: admin.id,
			name: admin.name,
			email: admin.email,
			emailVerified: admin.emailVerified,
			createdAt: admin.createdAt.toLocaleDateString("fr-FR", {
				day: "numeric",
				month: "short",
				year: "numeric",
			}),
		}));
	},
);

/**
 * Server function to create a new admin account and send credentials by email
 */
export const createAdminAccount = createServerFn({ method: "POST" })
	.inputValidator(
		z.object({
			name: z.string().min(2),
			email: z.string().email(),
			tempPassword: z.string().min(8),
		}),
	)
	.handler(async ({ data }) => {
		const { auth } = await import("#/lib/auth");
		const { sendAdminCredentialsEmail } = await import(
			"#/services/mail/mail.service"
		);
		const em = await getEm();

		// Check email is not already used
		const existing = await em.findOne(User, { email: data.email });
		if (existing) {
			throw new Error("Cette adresse email est déjà utilisée.");
		}

		// Create account via Better Auth (handles password hashing)
		await auth.api.signUpEmail({
			body: { name: data.name, email: data.email, password: data.tempPassword },
		});

		// Update role to ADMIN
		const newUser = await em.findOneOrFail(User, { email: data.email });
		newUser.role = UserRoleEnum.ADMIN;
		await em.flush();

		// Send credentials email
		await sendAdminCredentialsEmail({
			name: data.name,
			email: data.email,
			tempPassword: data.tempPassword,
		});

		return { success: true, id: newUser.id };
	});
