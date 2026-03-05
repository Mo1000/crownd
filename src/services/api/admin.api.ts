import { MikroORM } from "@mikro-orm/core";
import mikroOrmConfig from "#/lib/db/mikro-orm.config";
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
    const orm = await MikroORM.init(mikroOrmConfig);
    const em = orm.em.fork();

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

      await orm.close();

      return {
        total: totalAmount + creditsSales,
        creditsSales,
        commissions,
        commissionRate: `${avgCommissionRate.toFixed(1)}%`,
        paidVotes: paidVotesCount,
      };
    } catch (error) {
      await orm.close();
      throw error;
    }
  },
);

/**
 * Server function to get organizers list with stats
 */
export const getAdminOrganizers = createServerFn({ method: "GET" }).handler(
  async () => {
    const orm = await MikroORM.init(mikroOrmConfig);
    const em = orm.em.fork();

    try {
      // Get all organizers with their events loaded
      const organizers = await em.find(
        User,
        { role: UserRoleEnum.ORGANIZER },
        {
          populate: ["events"],
          orderBy: { createdAt: "DESC" },
          limit: 50,
        },
      );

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

      await orm.close();

      return organizersData;
    } catch (error) {
      await orm.close();
      throw error;
    }
  },
);
