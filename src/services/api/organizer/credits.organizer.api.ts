import { createServerFn } from "@tanstack/react-start";
import { CreditPack, CreditTransaction, getEm, User } from "#/lib/db";
import { QueryOrder } from "@mikro-orm/core";
import { ensureSession } from "#/lib/servers/auth/auth";

export const getOrganizerCreditsPage = createServerFn({ method: "GET" }).handler(async () => {
	const { user } = await ensureSession();
	const em = await getEm();

	const organizer = await em.findOneOrFail(User, { id: user.id });

	const transactions = await em.find(
		CreditTransaction,
		{ organizer: { id: user.id } },
		{ orderBy: { createdAt: QueryOrder.DESC }, limit: 50 },
	);

	const packs = await em.find(
		CreditPack,
		{ isActive: true },
		{ orderBy: { order: QueryOrder.ASC } },
	);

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
