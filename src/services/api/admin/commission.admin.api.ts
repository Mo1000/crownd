import { db, voteTransactions } from "#/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { desc } from "drizzle-orm";
import z from "zod";

/**
 * Server function to get commissions list with stats
 * Shows vote transactions with commission breakdown
 */
export const getAdminCommissions = createServerFn({ method: "POST" })
	.validator(
		z.object({
			page: z.number().optional().default(1),
			limit: z.number().optional().default(10),
			search: z.string().optional().default(""),
		}),
	)
	.handler(async ({ data }) => {
		const page = data?.page || 1;
		const limit = data?.limit || 10;
		const search = data?.search || "";
		const offset = (page - 1) * limit;

		try {
			const transactionList = await db.query.voteTransactions.findMany({
				with: {
					event: {
						with: {
							organizer: true,
						},
					},
				},
				orderBy: [desc(voteTransactions.createdAt)],
			});

			let filteredTransactions = transactionList;
			if (search) {
				const lowerSearch = search.toLowerCase();
				filteredTransactions = transactionList.filter(
					(t) =>
						t.event.name.toLowerCase().includes(lowerSearch) ||
						t.event.organizer.name
							.toLowerCase()
							.includes(lowerSearch),
				);
			}

			const totalCount = filteredTransactions.length;
			const paginatedTransactions = filteredTransactions.slice(
				offset,
				offset + limit,
			);

			const commissionsData = paginatedTransactions.map(
				(transaction) => ({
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
								(transaction.crowndCommission /
									transaction.totalAmount) *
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
				}),
			);

			const totalCommission = transactionList.reduce(
				(sum, t) => sum + (t.crowndCommission || 0),
				0,
			);
			const totalRevenue = transactionList.reduce(
				(sum, t) => sum + (t.totalAmount || 0),
				0,
			);
			const totalNet = transactionList.reduce(
				(sum, t) => sum + (t.netAmount || 0),
				0,
			);
			const totalVotes = transactionList.reduce(
				(sum, t) => sum + (t.voteCount || 0),
				0,
			);

			const avgCommissionRate =
				totalRevenue > 0
					? ((totalCommission / totalRevenue) * 100).toFixed(1)
					: "0.0";

			const stats = {
				totalTransactions: transactionList.length,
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
