import { createServerFn } from "@tanstack/react-start";
import { creditPacks, creditTransactions, db, users } from "#/lib/db";
import { ensureSession } from "#/lib/servers/auth/auth";
import { asc, desc, eq } from "drizzle-orm";

export const getOrganizerCreditsPage = createServerFn({
	method: "GET",
}).handler(async () => {
	const { user } = await ensureSession();

	const organizer = await db.query.users.findFirst({
		where: eq(users.id, user.id),
	});

	if (!organizer) throw new Error("Organizer not found");

	const transactions = await db.query.creditTransactions.findMany({
		where: eq(creditTransactions.organizerId, user.id),
		orderBy: [desc(creditTransactions.createdAt)],
		limit: 50,
	});

	const packs = await db.query.creditPacks.findMany({
		where: eq(creditPacks.isActive, true),
		orderBy: [asc(creditPacks.order)],
	});

	return {
		balance: organizer.creditBalance,
		transactions: transactions.map((t) => ({
			id: t.id,
			type: t.type,
			creditCount: t.creditCount,
			amount: t.amount,
			description: t.description ?? null,
			paymentRef: t.paymentRef ?? null,
			createdAt: t.createdAt.toISOString(),
		})),
		packs: packs.map((p) => ({
			id: p.id,
			name: p.name,
			creditCount: p.creditCount,
			price: p.price,
		})),
	};
});
