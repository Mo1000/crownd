import {createServerFn} from "@tanstack/react-start";
import {Category, CreditTransaction, Event, getEm, Nominee, User, Vote, VoteTransaction} from "#/lib/db";
import {OrganizerStatusEnum, UserRoleEnum} from "#/enums/user.enum.ts";
import {EventStatusEnum} from "#/enums/event.enum.ts";
import {CreditTransactionTypeEnum} from "#/enums/credit.enum.ts";

/**
 * Server function to get admin reports data
 * Aggregates platform analytics including revenue, users, events, and votes trends
 */
export const getAdminReports = createServerFn({method: "GET"}).handler(
  async () => {
    const em = await getEm();

    try {
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      // User stats
      const totalUsers = await em.count(User);
      const recentUsers = await em.count(User, {
        createdAt: {$gte: thirtyDaysAgo},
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
        createdAt: {$gte: sevenDaysAgo},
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
