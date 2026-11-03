import { createServerFn } from "@tanstack/react-start";
import { db } from "#/lib/db";
import { OrganizerStatusEnum, UserRoleEnum } from "#/enums/user.enum.ts";
import { EventStatusEnum } from "#/enums/event.enum.ts";
import { CreditTransactionTypeEnum } from "#/enums/credit.enum.ts";

/**
 * Server function to get admin reports data
 * Aggregates platform analytics including revenue, users, events, and votes trends
 */
export const getAdminReports = createServerFn({ method: "GET" }).handler(
	async () => {
		try {
			const now = new Date();
			const sevenDaysAgo = new Date(
				now.getTime() - 7 * 24 * 60 * 60 * 1000,
			);
			const thirtyDaysAgo = new Date(
				now.getTime() - 30 * 24 * 60 * 60 * 1000,
			);

			const allUsers = await db.query.users.findMany({});
			const totalUsers = allUsers.length;
			const recentUsers = allUsers.filter(
				(u) => u.createdAt && new Date(u.createdAt) >= thirtyDaysAgo,
			).length;

			const totalOrganizers = allUsers.filter(
				(u) => u.role === UserRoleEnum.ORGANIZER,
			).length;
			const pendingOrganizers = allUsers.filter(
				(u) =>
					u.role === UserRoleEnum.ORGANIZER &&
					u.status === OrganizerStatusEnum.NEW,
			).length;

			const allEvents = await db.query.events.findMany({});
			const totalEvents = allEvents.length;
			const activeEvents = allEvents.filter(
				(e) => e.status === EventStatusEnum.ACTIVE,
			).length;
			const completedEvents = allEvents.filter(
				(e) => e.status === EventStatusEnum.CLOSED,
			).length;
			const draftEvents = allEvents.filter(
				(e) => e.status === EventStatusEnum.DRAFT,
			).length;

			const allCategories = await db.query.categories.findMany({});
			const totalCategories = allCategories.length;

			const allNominees = await db.query.nominees.findMany({});
			const totalNominees = allNominees.length;

			const allVotes = await db.query.votes.findMany({});
			const totalVotes = allVotes.length;
			const recentVotes = allVotes.filter(
				(v) => v.createdAt && new Date(v.createdAt) >= sevenDaysAgo,
			).length;

			const allVoteTransactions =
				await db.query.voteTransactions.findMany({});
			const totalRevenue = allVoteTransactions.reduce(
				(sum, t) => sum + (t.totalAmount || 0),
				0,
			);
			const totalCommissions = allVoteTransactions.reduce(
				(sum, t) => sum + (t.crowndCommission || 0),
				0,
			);
			const netRevenue = totalRevenue - totalCommissions;

			const allCreditTransactions =
				await db.query.creditTransactions.findMany({});
			const creditPurchases = allCreditTransactions.filter(
				(t) => t.type === CreditTransactionTypeEnum.PURCHASE,
			);
			const creditsRevenue = creditPurchases.reduce(
				(sum, t) => sum + (t.amount || 0),
				0,
			);
			const totalCreditsSold = creditPurchases.reduce(
				(sum, t) => sum + (t.creditCount || 0),
				0,
			);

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

				const dayTransactions = allVoteTransactions.filter((t) => {
					const tDate = t.createdAt ? new Date(t.createdAt) : null;
					return tDate && tDate >= dayStart && tDate <= dayEnd;
				});

				const dayRevenue = dayTransactions.reduce(
					(sum, t) => sum + (t.totalAmount || 0),
					0,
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
					totalVoteTransactions: allVoteTransactions.length,
					recentVotes,
				},
				trends: {
					dailyRevenue,
				},
			};
		} catch (error) {
			throw error;
		}
	},
);
