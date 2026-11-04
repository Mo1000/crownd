import { CreditTransactionTypeEnum } from "#/enums/credit.enum.ts";
import { EventStatusEnum } from "#/enums/event.enum.ts";
import { OrganizerStatusEnum, UserRoleEnum } from "#/enums/user.enum.ts";
import { creditTransactions, db, events, users } from "#/lib/db";
import { sendAdminCredentialsEmail } from "#/services/mail/mail.service.ts";
import { createServerFn } from "@tanstack/react-start";
import { desc, eq } from "drizzle-orm";
import z from "zod";

/**
 * Server function to create a new admin account and send credentials by email
 */
export const createAdminAccount = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().min(2),
      email: z.string().email(),
      tempPassword: z.string().min(8),
    }),
  )
  .handler(async ({ data }) => {
    const { auth } = await import("#/lib/auth");

    // Check email is not already used
    const existing = await db.query.users.findFirst({
      where: eq(users.email, data.email),
    });
    if (existing) {
      throw new Error("Cette adresse email est déjà utilisée.");
    }

    // Create account via Better Auth (handles password hashing)
    await auth.api.signUpEmail({
      body: {
        name: data.name,
        email: data.email,
        password: data.tempPassword,
      },
    });

    // Update role to ADMIN
    await db
      .update(users)
      .set({ role: UserRoleEnum.ADMIN })
      .where(eq(users.email, data.email));

    const newUser = await db.query.users.findFirst({
      where: eq(users.email, data.email),
    });

    // Send credentials email
    await sendAdminCredentialsEmail({
      name: data.name,
      email: data.email,
      tempPassword: data.tempPassword,
    });

    return { success: true, id: newUser?.id };
  });

/**
 * Server function to list all admin users
 */
export const getAdminAdmins = createServerFn({ method: "POST" }).handler(
  async () => {
    const admins = await db.query.users.findMany({
      where: eq(users.role, UserRoleEnum.ADMIN),
      orderBy: [desc(users.createdAt)],
    });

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
 * Server function to get organizers list with stats
 * Supports server-side pagination, search, and status filtering
 */
export const getAdminOrganizers = createServerFn({ method: "POST" })
  .validator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
      status: z
        .enum(OrganizerStatusEnum)
        .optional()
        .default(OrganizerStatusEnum.ALL),
    }),
  )
  .handler(async ({ data }) => {
    const page = data?.page || 1;
    const limit = data?.limit || 10;
    const search = data?.search || "";
    const status = data?.status || "all";
    const offset = (page - 1) * limit;

    try {
      const allOrganizers = await db.query.users.findMany({
        where: eq(users.role, UserRoleEnum.ORGANIZER),
        with: {
          events: true,
        },
        orderBy: [desc(users.createdAt)],
      });

      let filteredOrganizers = allOrganizers;
      if (status && status !== OrganizerStatusEnum.ALL) {
        if (status === OrganizerStatusEnum.LOW_CREDIT) {
          filteredOrganizers = filteredOrganizers.filter(
            (u) => (u?.creditBalance ?? 0) < 15,
          );
        } else {
          filteredOrganizers = filteredOrganizers.filter(
            (u) => u.status === status,
          );
        }
      }

      if (search) {
        const lowerSearch = search.toLowerCase();
        filteredOrganizers = filteredOrganizers.filter(
          (u) =>
            u.name.toLowerCase().includes(lowerSearch) ||
            u.email.toLowerCase().includes(lowerSearch),
        );
      }

      const totalCount = filteredOrganizers.length;
      const paginatedOrganizers = filteredOrganizers.slice(
        offset,
        offset + limit,
      );

      const organizersData = paginatedOrganizers.map((org) => ({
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

      const allActiveCount = allOrganizers.filter(
        (u) => u.status === OrganizerStatusEnum.ACTIVE,
      ).length;
      const allNewCount = allOrganizers.filter(
        (u) => u.status === OrganizerStatusEnum.NEW,
      ).length;
      const allSuspendedCount = allOrganizers.filter(
        (u) => u.status === OrganizerStatusEnum.SUSPENDED,
      ).length;
      const allTotalCount = allOrganizers.length;
      const allLowCreditCount = allOrganizers.filter(
        (u) => (u?.creditBalance ?? 0) < 15,
      ).length;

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
 * Server function to get revenue breakdown
 */
export const getAdminRevenue = createServerFn({ method: "GET" }).handler(
  async () => {
    try {
      const allVoteTransactions = await db.query.voteTransactions.findMany({});

      const totalAmount = allVoteTransactions.reduce(
        (sum, t) => sum + (t.totalAmount || 0),
        0,
      );
      const commissions = allVoteTransactions.reduce(
        (sum, t) => sum + (t.crowndCommission || 0),
        0,
      );
      const paidVotesCount = allVoteTransactions.reduce(
        (sum, t) => sum + (t.voteCount || 0),
        0,
      );

      const creditPurchases = await db.query.creditTransactions.findMany({
        where: eq(creditTransactions.type, CreditTransactionTypeEnum.PURCHASE),
      });
      const creditsSales = creditPurchases.reduce(
        (sum, t) => sum + (t.amount || 0),
        0,
      );

      const avgCommissionRate =
        allVoteTransactions.length > 0 ? (commissions / totalAmount) * 100 : 10;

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
 * Server function to get admin dashboard KPIs
 */
export const getAdminKPIs = createServerFn({ method: "GET" }).handler(
  async () => {
    try {
      const allUsers = await db.query.users.findMany({
        where: eq(users.role, UserRoleEnum.ORGANIZER),
      });
      const organizersCount = allUsers.length;

      const allActiveEvents = await db.query.events.findMany({
        where: eq(events.status, EventStatusEnum.ACTIVE),
      });
      const activeEventsCount = allActiveEvents.length;

      const allVotes = await db.query.votes.findMany({});
      const totalVotesCount = allVotes.length;

      const allVoteTransactions = await db.query.voteTransactions.findMany({});
      const totalRevenue = allVoteTransactions.reduce(
        (sum, t) => sum + (t.totalAmount || 0),
        0,
      );

      const creditPurchases = await db.query.creditTransactions.findMany({
        where: eq(creditTransactions.type, CreditTransactionTypeEnum.PURCHASE),
      });
      const totalCreditsSold = creditPurchases.reduce(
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
