import { CreditTransactionTypeEnum } from "#/enums/credit.enum.ts";
import { creditPacks, creditTransactions, db, users } from "#/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { asc, count, desc, eq } from "drizzle-orm";
import z from "zod";

/**
 * Server function to create a credit pack
 */
export const createCreditPack = createServerFn({ method: "POST" })
	.validator(
		z.object({
			name: z.string().min(1),
			creditCount: z.number().min(1),
			price: z.number().min(0),
			isActive: z.boolean().optional().default(true),
		}),
	)
	.handler(async ({ data }) => {
		try {
			const maxOrderResult = await db
				.select({ count: count() })
				.from(creditPacks);
			const maxOrder = maxOrderResult[0]?.count ?? 0;

			const [pack] = await db
				.insert(creditPacks)
				.values({
					name: data.name,
					creditCount: data.creditCount,
					price: data.price,
					isActive: data.isActive ?? true,
					order: maxOrder,
				})
				.returning();

			return { success: true, id: pack.id };
		} catch (error) {
			console.error("Error creating credit pack:", error);
			throw error;
		}
	});

/**
 * Server function to update a credit pack
 */
export const updateCreditPack = createServerFn({ method: "POST" })
	.validator(
		z.object({
			id: z.string(),
			name: z.string().min(1).optional(),
			creditCount: z.number().min(1).optional(),
			price: z.number().min(0).optional(),
			isActive: z.boolean().optional(),
		}),
	)
	.handler(async ({ data }) => {
		try {
			await db
				.update(creditPacks)
				.set({
					...(data.name !== undefined ? { name: data.name } : {}),
					...(data.creditCount !== undefined
						? { creditCount: data.creditCount }
						: {}),
					...(data.price !== undefined ? { price: data.price } : {}),
					...(data.isActive !== undefined
						? { isActive: data.isActive }
						: {}),
				})
				.where(eq(creditPacks.id, data.id));

			return { success: true };
		} catch (error) {
			console.error("Error updating credit pack:", error);
			throw error;
		}
	});

/**
 * Server function to delete a credit pack
 */
export const deleteCreditPack = createServerFn({ method: "POST" })
	.validator(z.object({ id: z.string() }))
	.handler(async ({ data }) => {
		try {
			await db
				.delete(creditPacks)
				.where(eq(creditPacks.id, data.id));

			return { success: true };
		} catch (error) {
			console.error("Error deleting credit pack:", error);
			throw error;
		}
	});

/**
 * Server function to get all credit packs
 */
const DEFAULT_CREDIT_PACKS = [
	{ name: "Starter", creditCount: 50, price: 5000, order: 0 },
	{ name: "Standard", creditCount: 120, price: 10000, order: 1 },
	{ name: "Premium", creditCount: 300, price: 22000, order: 2 },
	{ name: "Enterprise", creditCount: 700, price: 45000, order: 3 },
];

export const getCreditPacks = createServerFn({ method: "GET" }).handler(
	async () => {
		try {
			const countResult = await db
				.select({ count: count() })
				.from(creditPacks);
			const totalPacks = countResult[0]?.count ?? 0;

			if (totalPacks === 0) {
				for (const pack of DEFAULT_CREDIT_PACKS) {
					await db.insert(creditPacks).values({
						...pack,
						isActive: true,
					});
				}
			}

			const packs = await db.query.creditPacks.findMany({
				orderBy: [asc(creditPacks.order)],
			});

			return packs.map((p) => ({
				id: p.id,
				name: p.name,
				creditCount: p.creditCount,
				price: p.price,
				isActive: p.isActive,
				order: p.order,
				pricePerCredit:
					p.creditCount > 0 ? Math.round(p.price / p.creditCount) : 0,
			}));
		} catch (error) {
			console.error("Error fetching credit packs:", error);
			throw error;
		}
	},
);

/**
 * Server function to get credits list with stats
 * Supports server-side pagination, search, and type filtering
 */
export const getAdminCredits = createServerFn({ method: "POST" })
	.validator(
		z.object({
			page: z.number().optional().default(1),
			limit: z.number().optional().default(10),
			search: z.string().optional().default(""),
			type: z
				.enum(CreditTransactionTypeEnum)
				.optional()
				.default(CreditTransactionTypeEnum.ALL),
		}),
	)
	.handler(async ({ data }) => {
		const page = data?.page || 1;
		const limit = data?.limit || 10;
		const search = data?.search || "";
		const type = data?.type || "all";
		const offset = (page - 1) * limit;

		try {
			const allCredits = await db.query.creditTransactions.findMany({
				with: {
					organizer: true,
				},
				orderBy: [desc(creditTransactions.createdAt)],
			});

			let filteredCredits = allCredits;
			if (type && type !== CreditTransactionTypeEnum.ALL) {
				filteredCredits = filteredCredits.filter(
					(c) => c.type === type,
				);
			}

			if (search) {
				const lowerSearch = search.toLowerCase();
				filteredCredits = filteredCredits.filter(
					(c) =>
						c.organizer.name.toLowerCase().includes(lowerSearch) ||
						c.organizer.email.toLowerCase().includes(lowerSearch),
				);
			}

			const totalCount = filteredCredits.length;
			const paginatedCredits = filteredCredits.slice(
				offset,
				offset + limit,
			);

			const creditsData = paginatedCredits.map((credit) => ({
				id: credit.id,
				organizer: credit.organizer.name,
				organizerEmail: credit.organizer.email,
				amount: credit.amount,
				creditCount: credit.creditCount,
				type: credit.type,
				description: credit.description,
				paymentRef: credit.paymentRef,
				createdAt: credit.createdAt.toLocaleDateString("fr-FR", {
					day: "numeric",
					month: "short",
					year: "numeric",
					hour: "2-digit",
					minute: "2-digit",
				}),
			}));

			const allPurchaseCount = allCredits.filter(
				(c) => c.type === CreditTransactionTypeEnum.PURCHASE,
			).length;
			const allDeductionCount = allCredits.filter(
				(c) => c.type === CreditTransactionTypeEnum.DEDUCTION,
			).length;
			const allManualCount = allCredits.filter(
				(c) => c.type === CreditTransactionTypeEnum.MANUAL,
			).length;
			const allTotalCount = allCredits.length;

			const purchaseTransactions = allCredits.filter(
				(c) => c.type === CreditTransactionTypeEnum.PURCHASE,
			);
			const totalSold = purchaseTransactions.reduce(
				(sum, t) => sum + (t.creditCount || 0),
				0,
			);

			const deductionTransactions = allCredits.filter(
				(c) => c.type === CreditTransactionTypeEnum.DEDUCTION,
			);
			const totalDeducted = deductionTransactions.reduce(
				(sum, t) => sum + (t.creditCount || 0),
				0,
			);

			const totalRevenue = purchaseTransactions.reduce(
				(sum, t) => sum + (t.amount || 0),
				0,
			);

			const stats = {
				total: allTotalCount,
				purchase: allPurchaseCount,
				deduction: allDeductionCount,
				manual: allManualCount,
				totalSold,
				totalDeducted,
				totalRevenue,
			};

			return {
				data: creditsData,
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

/**
 * Server function to manually add credits to an organizer
 */
export const addCreditsToOrganizer = createServerFn({ method: "POST" })
	.validator(
		z.object({
			id: z.string(),
			creditCount: z.number().min(1),
			description: z.string().optional(),
		}),
	)
	.handler(async ({ data }) => {
		return await db.transaction(async (tx) => {
			const organizer = await tx.query.users.findFirst({
				where: eq(users.id, data.id),
			});
			if (!organizer) throw new Error("Organisateur introuvable.");

			const newBalance = organizer.creditBalance + data.creditCount;

			await tx
				.update(users)
				.set({ creditBalance: newBalance })
				.where(eq(users.id, data.id));

			await tx.insert(creditTransactions).values({
				organizerId: data.id,
				amount: 0,
				creditCount: data.creditCount,
				type: CreditTransactionTypeEnum.MANUAL,
				description:
					data.description ||
					`Attribution manuelle: ${data.creditCount} crédits`,
			});

			return { success: true, newBalance };
		});
	});
