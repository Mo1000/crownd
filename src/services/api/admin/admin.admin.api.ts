import {createServerFn} from "@tanstack/react-start";
import {CreditTransaction, Event, getEm, User, Vote, VoteTransaction} from "#/lib/db";
import {OrganizerStatusEnum, UserRoleEnum} from "#/enums/user.enum.ts";
import z from "zod";
import {CreditTransactionTypeEnum} from "#/enums/credit.enum.ts";
import {EventStatusEnum} from "#/enums/event.enum.ts";

/**
 * Server function to create a new admin account and send credentials by email
 */
export const createAdminAccount = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      name: z.string().min(2),
      email: z.string().email(),
      tempPassword: z.string().min(8),
    }),
  )
  .handler(async ({data}) => {
    const {auth} = await import("#/lib/auth");
    const {sendAdminCredentialsEmail} = await import(
      "#/services/mail/mail.service"
      );
    const em = await getEm();

    // Check email is not already used
    const existing = await em.findOne(User, {email: data.email});
    if (existing) {
      throw new Error("Cette adresse email est déjà utilisée.");
    }

    // Create account via Better Auth (handles password hashing)
    await auth.api.signUpEmail({
      body: {name: data.name, email: data.email, password: data.tempPassword},
    });

    // Update role to ADMIN
    const newUser = await em.findOneOrFail(User, {email: data.email});
    newUser.role = UserRoleEnum.ADMIN;
    await em.flush();

    // Send credentials email
    await sendAdminCredentialsEmail({
      name: data.name,
      email: data.email,
      tempPassword: data.tempPassword,
    });

    return {success: true, id: newUser.id};
  });
/**
 * Server function to list all admin users
 */
export const getAdminAdmins = createServerFn({method: "POST"}).handler(
  async () => {
    const em = await getEm();
    const admins = await em.find(
      User,
      {role: UserRoleEnum.ADMIN},
      {orderBy: {createdAt: "DESC"}},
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
 * Server function to get organizers list with stats
 * Supports server-side pagination, search, and status filtering
 */
export const getAdminOrganizers = createServerFn({method: "POST"})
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
  .handler(async ({data}) => {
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
          where.creditBalance = {$lt: 15};
        } else {
          where.status = status;
        }
      }

      // Filter by search (name or email)
      if (search) {
        where.$or = [
          {name: {$ilike: `%${search}%`}},
          {email: {$ilike: `%${search}%`}},
        ];
      }

      // Calculate pagination
      const offset = (page - 1) * limit;

      // Get organizers with count (server-side pagination)
      const [organizers, totalCount] = await em.findAndCount(User, where, {
        populate: ["events"],
        orderBy: {createdAt: "DESC"},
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
        creditBalance: {$lt: 15},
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
 * Server function to get revenue breakdown
 */
export const getAdminRevenue = createServerFn({method: "GET"}).handler(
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
 * Server function to get admin dashboard KPIs
 */
export const getAdminKPIs = createServerFn({method: "GET"}).handler(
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
