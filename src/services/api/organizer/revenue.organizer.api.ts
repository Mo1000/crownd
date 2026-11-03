import { createServerFn } from "@tanstack/react-start";
import { db, events, voteTransactions } from "#/lib/db";
import { ensureSession } from "#/lib/servers/auth/auth";
import { PaymentStatus } from "#/enums/vote.enum";
import { and, desc, eq, inArray } from "drizzle-orm";

export const getOrganizerRevenue = createServerFn({ method: "GET" }).handler(
	async () => {
		const { user } = await ensureSession();

		// All organizer events
		const userEvents = await db.query.events.findMany({
			where: eq(events.organizerId, user.id),
		});
		const eventIds = userEvents.map((e) => e.id);

		if (eventIds.length === 0) {
			return {
				kpis: {
					totalRevenue: 0,
					totalCommission: 0,
					totalVotesSold: 0,
					totalTransactions: 0,
				},
				byEvent: [],
				transactions: [],
			};
		}

		// Only confirmed transactions
		const confirmed = await db.query.voteTransactions.findMany({
			where: and(
				inArray(voteTransactions.eventId, eventIds),
				eq(voteTransactions.paymentStatus, PaymentStatus.CONFIRMED),
			),
			with: {
				event: true,
				nominee: true,
				category: true,
			},
			orderBy: [desc(voteTransactions.createdAt)],
		});

		// Global KPIs
		const totalRevenue = confirmed.reduce((s, t) => s + t.netAmount, 0);
		const totalCommission = confirmed.reduce(
			(s, t) => s + t.crowndCommission,
			0,
		);
		const totalVotesSold = confirmed.reduce((s, t) => s + t.voteCount, 0);

		// Per-event breakdown
		const eventMap = new Map<
			string,
			{
				name: string;
				slug: string;
				revenue: number;
				commission: number;
				votes: number;
				count: number;
			}
		>();
		for (const e of userEvents) {
			eventMap.set(e.id, {
				name: e.name,
				slug: e.slug,
				revenue: 0,
				commission: 0,
				votes: 0,
				count: 0,
			});
		}
		for (const t of confirmed) {
			const entry = eventMap.get(t.eventId);
			if (entry) {
				entry.revenue += t.netAmount;
				entry.commission += t.crowndCommission;
				entry.votes += t.voteCount;
				entry.count += 1;
			}
		}
		const byEvent = [...eventMap.values()]
			.filter((e) => e.count > 0)
			.sort((a, b) => b.revenue - a.revenue);

		// Last 30 transactions
		const transactions = confirmed.slice(0, 30).map((t) => ({
			id: t.id,
			eventName: t.event.name,
			nomineeName: t.nominee.name,
			categoryName: t.category.name,
			voterEmail: t.voterEmail,
			voteCount: t.voteCount,
			totalAmount: t.totalAmount,
			netAmount: t.netAmount,
			crowndCommission: t.crowndCommission,
			paymentMethod: t.paymentMethod,
			paymentRef: t.paymentRef ?? null,
			createdAt: t.createdAt.toISOString(),
		}));

		return {
			kpis: {
				totalRevenue,
				totalCommission,
				totalVotesSold,
				totalTransactions: confirmed.length,
			},
			byEvent,
			transactions,
		};
	},
);
