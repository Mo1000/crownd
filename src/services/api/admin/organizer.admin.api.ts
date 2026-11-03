import { CreditTransactionTypeEnum } from "#/enums/credit.enum.ts";
import { OrganizerStatusEnum } from "#/enums/user.enum.ts";
import { creditTransactions, db, users, votes } from "#/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { count, desc, eq, inArray } from "drizzle-orm";
import z from "zod";

/**
 * Server function to get a single organizer's full details
 * Returns profile, events, credit transactions, and computed stats
 */
export const getAdminOrganizerDetail = createServerFn({ method: "POST" })
	.validator(z.object({ id: z.string() }))
	.handler(async ({ data }) => {
		const organizer = await db.query.users.findFirst({
			where: eq(users.id, data.id),
			with: {
				events: true,
				creditTransactions: {
					orderBy: [desc(creditTransactions.createdAt)],
				},
			},
		});

		if (!organizer) throw new Error("Organisateur introuvable.");

		const eventList = organizer.events.map((e) => ({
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
			votingCloseAt: new Date(e.votingCloseAt).toLocaleDateString(
				"fr-FR",
				{
					day: "numeric",
					month: "short",
					year: "numeric",
				},
			),
			createdAt: e.createdAt.toLocaleDateString("fr-FR", {
				day: "numeric",
				month: "short",
				year: "numeric",
			}),
		}));

		const txList = organizer.creditTransactions.map((t) => ({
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

		const totalCreditsPurchased = txList
			.filter((t) => t.type === CreditTransactionTypeEnum.PURCHASE)
			.reduce((sum, t) => sum + t.creditCount, 0);

		const totalCreditsSpent = txList
			.filter((t) => t.type === CreditTransactionTypeEnum.DEDUCTION)
			.reduce((sum, t) => sum + Math.abs(t.creditCount), 0);

		const totalCreditsManual = txList
			.filter((t) => t.type === CreditTransactionTypeEnum.MANUAL)
			.reduce((sum, t) => sum + t.creditCount, 0);

		// Total votes across all organizer events
		const eventIds = organizer.events.map((e) => e.id);
		let totalVotes = 0;
		if (eventIds.length > 0) {
			const voteCountResult = await db
				.select({ count: count() })
				.from(votes)
				.where(inArray(votes.eventId, eventIds));
			totalVotes = voteCountResult[0]?.count ?? 0;
		}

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
				totalEvents: eventList.length,
				activeEvents: eventList.filter((e) => e.status === "active")
					.length,
				totalVotes,
				totalCreditsPurchased,
				totalCreditsSpent,
				totalCreditsManual,
			},
			events: eventList,
			creditTransactions: txList,
		};
	});

/**
 * Server function to update an organizer's status (active / suspended)
 */
export const updateOrganizerStatus = createServerFn({ method: "POST" })
	.validator(
		z.object({
			id: z.string(),
			status: z.enum([
				OrganizerStatusEnum.ACTIVE,
				OrganizerStatusEnum.SUSPENDED,
			]),
		}),
	)
	.handler(async ({ data }) => {
		await db
			.update(users)
			.set({ status: data.status as OrganizerStatusEnum })
			.where(eq(users.id, data.id));
		return { success: true };
	});
