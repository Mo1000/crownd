import { createServerFn } from "@tanstack/react-start";
import { Event, getEm, VoteTransaction } from "#/lib/db";
import { QueryOrder } from "@mikro-orm/core";
import { ensureSession } from "#/lib/servers/auth/auth";
import { PaymentStatus } from "#/enums/vote.enum";

export const getOrganizerRevenue = createServerFn({ method: "GET" }).handler(async () => {
	const { user } = await ensureSession();
	const em = await getEm();

	// All organizer events
	const events = await em.find(Event, { organizer: { id: user.id } });
	const eventIds = events.map((e) => e.id);

	if (eventIds.length === 0) {
		return {
			kpis: { totalRevenue: 0, totalCommission: 0, totalVotesSold: 0, totalTransactions: 0 },
			byEvent: [],
			transactions: [],
		};
	}

	// Only confirmed transactions
	const confirmed = await em.find(
		VoteTransaction,
		{ event: { id: { $in: eventIds } }, paymentStatus: PaymentStatus.CONFIRMED },
		{ populate: ["event", "nominee", "category"], orderBy: { createdAt: QueryOrder.DESC } },
	);

	// Global KPIs
	const totalRevenue = confirmed.reduce((s, t) => s + t.netAmount, 0);
	const totalCommission = confirmed.reduce((s, t) => s + t.crowndCommission, 0);
	const totalVotesSold = confirmed.reduce((s, t) => s + t.voteCount, 0);

	// Per-event breakdown
	const eventMap = new Map<string, { name: string; slug: string; revenue: number; commission: number; votes: number; count: number }>();
	for (const e of events) {
		eventMap.set(e.id, { name: e.name, slug: e.slug, revenue: 0, commission: 0, votes: 0, count: 0 });
	}
	for (const t of confirmed) {
		const entry = eventMap.get(t.event.id);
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
});
