import { EventStatusEnum } from "#/enums/event.enum";
import {
	categories,
	db,
	events,
	nominees,
	votes,
	voteTransactions,
} from "#/lib/db";
import { ensureSession } from "#/lib/servers/auth/auth.ts";
import { createServerFn } from "@tanstack/react-start";
import { asc, count, desc, eq, inArray } from "drizzle-orm";
import moment from "moment";
import z from "zod";

/**
 * Get all dashboard data for the current organizer
 */
export const getOrganizerDashboard = createServerFn({ method: "GET" }).handler(
	async () => {
		const session = await ensureSession();
		const user = session?.user;

		// Fetch all events for this organizer
		const userEvents = await db.query.events.findMany({
			where: eq(events.organizerId, user.id),
			orderBy: [desc(events.createdAt)],
		});

		// Pick "main" event: first active one, else first draft, else first
		const mainEvent =
			userEvents.find((e) => e.status === EventStatusEnum.ACTIVE) ??
			userEvents.find((e) => e.status === EventStatusEnum.DRAFT) ??
			userEvents[0] ??
			null;

		// --- KPIs ---
		const eventIds = userEvents.map((e) => e.id);

		const allVotes =
			eventIds.length > 0
				? await db.query.votes.findMany({
						where: inArray(votes.eventId, eventIds),
					})
				: [];

		const totalVotes = allVotes.reduce((sum, v) => sum + v.voteCount, 0);

		// Votes today
		const todayStart = moment().startOf("day").toDate();
		const votesToday = allVotes
			.filter((v) => v.createdAt >= todayStart)
			.reduce((sum, v) => sum + v.voteCount, 0);

		// Revenue from paid vote transactions
		const allTransactions =
			eventIds.length > 0
				? await db.query.voteTransactions.findMany({
						where: inArray(voteTransactions.eventId, eventIds),
					})
				: [];

		const totalGross = allTransactions.reduce(
			(sum, t) => sum + (t.totalAmount ?? 0),
			0,
		);
		const totalCommission = allTransactions.reduce(
			(sum, t) => sum + (t.crowndCommission ?? 0),
			0,
		);
		const revenueNet = totalGross - totalCommission;
		const paidVotes = allTransactions.reduce(
			(sum, t) => sum + t.voteCount,
			0,
		);
		const averagePackPrice =
			allTransactions.length > 0 ? totalGross / allTransactions.length : 0;

		// Commission rate (from first transaction, or default 10)
		const commissionRate =
			totalGross > 0
				? Math.round((totalCommission / totalGross) * 100)
				: 10;

		// Categories from main event
		let activeCategories = 0;
		let totalCategories = 0;
		let daysRemaining = 0;
		let closingDate = "—";

		if (mainEvent) {
			const cats = await db.query.categories.findMany({
				where: eq(categories.eventId, mainEvent.id),
				orderBy: [asc(categories.order)],
			});
			totalCategories = cats.length;
			activeCategories = cats.filter((c) => c.isActive).length;

			const closeAt = moment(mainEvent.votingCloseAt);
			daysRemaining = Math.max(0, closeAt.diff(moment(), "days"));
			closingDate = closeAt.format("D MMM");
		}

		// --- Category votes chart (main event) ---
		const categoryVotes: Array<{ name: string; votes: number }> = [];
		if (mainEvent) {
			const cats = await db.query.categories.findMany({
				where: eq(categories.eventId, mainEvent.id),
				orderBy: [asc(categories.order)],
			});
			for (const cat of cats) {
				const catVotes = allVotes
					.filter((v) => v.categoryId === cat.id)
					.reduce((sum, v) => sum + v.voteCount, 0);
				categoryVotes.push({ name: cat.name, votes: catVotes });
			}
		}

		// --- Leaderboard: top 5 nominees by vote count across all events ---
		const leaderboard: Array<{
			rank: number;
			nomineeId: string;
			nomineeName: string;
			nomineeEmoji?: string;
			categoryName: string;
			votes: number;
			percentage: number;
		}> = [];

		if (eventIds.length > 0) {
			const nomineeList = await db.query.nominees.findMany({
				where: inArray(nominees.eventId, eventIds),
				with: { category: true },
			});

			const nomineeVoteMap = new Map<string, number>();
			for (const v of allVotes) {
				nomineeVoteMap.set(
					v.nomineeId,
					(nomineeVoteMap.get(v.nomineeId) ?? 0) + v.voteCount,
				);
			}

			const ranked = nomineeList
				.map((n) => ({
					nominee: n,
					votes: nomineeVoteMap.get(n.id) ?? 0,
				}))
				.sort((a, b) => b.votes - a.votes)
				.slice(0, 5);

			const topVotes = ranked[0]?.votes ?? 1;
			ranked.forEach(({ nominee, votes: nVotes }, i) => {
				leaderboard.push({
					rank: i + 1,
					nomineeId: nominee.id,
					nomineeName: nominee.name,
					categoryName: nominee.category?.name ?? "—",
					votes: nVotes,
					percentage: Math.round((nVotes / topVotes) * 100),
				});
			});
		}

		// --- Categories config (main event, for toggle) ---
		const categoriesConfig: Array<{
			categoryId: string;
			name: string;
			emoji?: string;
			nomineeCount: number;
			isActive: boolean;
		}> = [];

		if (mainEvent) {
			const cats = await db.query.categories.findMany({
				where: eq(categories.eventId, mainEvent.id),
				orderBy: [asc(categories.order)],
			});
			for (const cat of cats) {
				const nomineeCountResult = await db
					.select({ count: count() })
					.from(nominees)
					.where(eq(nominees.categoryId, cat.id));
				const nomineeCount = nomineeCountResult[0]?.count ?? 0;
				categoriesConfig.push({
					categoryId: cat.id,
					name: cat.name,
					emoji: cat.emoji ?? undefined,
					nomineeCount,
					isActive: cat.isActive,
				});
			}
		}

		// --- Events table ---
		const eventsTable = userEvents.map((e) => {
			const voteCount = allVotes
				.filter((v) => v.eventId === e.id)
				.reduce((sum, v) => sum + v.voteCount, 0);
			return {
				eventId: e.id,
				name: e.name,
				slug: e.slug,
				status: e.status as "draft" | "active" | "closed",
				votingOpenAt: e.votingOpenAt,
				votingCloseAt: e.votingCloseAt,
				totalVotes: voteCount,
			};
		});

		return {
			kpis: {
				totalVotes,
				votesToday,
				revenueNet,
				activeCategories,
				totalCategories,
				daysRemaining,
				closingDate,
			},
			revenue: {
				totalGross,
				commissionRate,
				commissionAmount: totalCommission,
				netAmount: revenueNet,
				paidVotes,
				averagePackPrice: Math.round(averagePackPrice),
			},
			categoryVotes,
			leaderboard,
			categoriesConfig,
			eventsTable,
			mainEventId: mainEvent?.id ?? null,
		};
	},
);

/**
 * Toggle a category's active state (organizer only, owns the event)
 */
export const toggleOrganizerCategory = createServerFn({ method: "POST" })
	.validator(z.object({ categoryId: z.string(), isActive: z.boolean() }))
	.handler(async ({ data }) => {
		const { user } = await ensureSession();

		const category = await db.query.categories.findFirst({
			where: eq(categories.id, data.categoryId),
			with: { event: true },
		});

		if (!category) throw new Error("Catégorie introuvable.");

		if (String(category.event.organizerId) !== String(user.id)) {
			throw new Error("Accès refusé.");
		}

		await db
			.update(categories)
			.set({ isActive: data.isActive })
			.where(eq(categories.id, data.categoryId));

		return { success: true };
	});
