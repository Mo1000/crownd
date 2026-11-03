import { VoteTypeEnum } from "#/enums/user.enum.ts";
import { db, votes } from "#/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { desc } from "drizzle-orm";
import z from "zod";

/**
 * Server function to get votes list with stats
 * Supports server-side pagination, search, and filtering
 */
export const getAdminVotes = createServerFn({ method: "POST" })
	.validator(
		z.object({
			page: z.number().optional().default(1),
			limit: z.number().optional().default(10),
			search: z.string().optional().default(""),
			type: z.enum(VoteTypeEnum).optional().default(VoteTypeEnum.ALL),
		}),
	)
	.handler(async ({ data }) => {
		const page = data?.page || 1;
		const limit = data?.limit || 10;
		const search = data?.search || "";
		const type = data?.type || "all";
		const offset = (page - 1) * limit;

		try {
			const allVotes = await db.query.votes.findMany({
				with: {
					nominee: true,
					category: true,
					event: true,
					transaction: true,
				},
				orderBy: [desc(votes.createdAt)],
			});

			let filteredVotes = allVotes;
			if (type === VoteTypeEnum.FREE) {
				filteredVotes = filteredVotes.filter((v) => !v.isPaid);
			} else if (type === VoteTypeEnum.PAID) {
				filteredVotes = filteredVotes.filter((v) => v.isPaid);
			}

			if (search) {
				const lowerSearch = search.toLowerCase();
				filteredVotes = filteredVotes.filter(
					(v) =>
						v.nominee.name.toLowerCase().includes(lowerSearch) ||
						v.event.name.toLowerCase().includes(lowerSearch) ||
						(v.voterEmail &&
							v.voterEmail.toLowerCase().includes(lowerSearch)),
				);
			}

			const totalCount = filteredVotes.length;
			const paginatedVotes = filteredVotes.slice(offset, offset + limit);

			const votesData = paginatedVotes.map((vote) => ({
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

			const allFreeCount = allVotes.filter((v) => !v.isPaid).length;
			const allPaidCount = allVotes.filter((v) => v.isPaid).length;
			const allTotalCount = allVotes.length;

			const totalRevenue = allVotes
				.filter((v) => v.isPaid)
				.reduce((sum, v) => sum + (v.transaction?.totalAmount || 0), 0);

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
