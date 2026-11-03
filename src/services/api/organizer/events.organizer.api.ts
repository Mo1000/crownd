import { DEFAULT_EVENT_SETTINGS } from "#/constants/event/event.ts";
import { CreditTransactionTypeEnum } from "#/enums/credit.enum";
import { EventStatusEnum } from "#/enums/event.enum";
import { PlatformSettingsEnum } from "#/enums/settings.enum";
import { VoteTypeEnum } from "#/enums/user.enum";
import {
	categories,
	creditTransactions,
	db,
	events,
	nominees,
	platformSettings,
	users,
	votes,
	voteTransactions,
} from "#/lib/db";
import { ensureSession } from "#/lib/servers/auth/auth";
import { newEventValidator } from "#/utils/form/validator/event.validator.ts";
import { createServerFn } from "@tanstack/react-start";
import { asc, desc, eq, inArray } from "drizzle-orm";
import moment from "moment";
import z from "zod";

type UIStatus = "live" | "draft" | "closed";
type BannerGradient = "music" | "culture" | "fashion";

const GRADIENTS: BannerGradient[] = ["music", "culture", "fashion"];

function statusToUI(status: EventStatusEnum): UIStatus {
	if (status === EventStatusEnum.ACTIVE) return "live";
	if (status === EventStatusEnum.CLOSED) return "closed";
	return "draft";
}

function pickGradient(id: string): BannerGradient {
	const hash = id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
	return GRADIENTS[hash % GRADIENTS.length];
}

function computeProgress(
	openAt: Date,
	closeAt: Date,
	status: EventStatusEnum,
): number {
	if (status === EventStatusEnum.CLOSED) return 100;
	if (status === EventStatusEnum.DRAFT) return 0;
	const total = new Date(closeAt).getTime() - new Date(openAt).getTime();
	const elapsed = Date.now() - openAt.getTime();
	return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
}

/**
 * Get event creation costs from platform settings
 */
export const getEventCosts = createServerFn({ method: "GET" }).handler(
	async () => {
		const keys = [
			PlatformSettingsEnum.event_cost_base,
			PlatformSettingsEnum.event_cost_paid_votes,
			PlatformSettingsEnum.event_cost_jury,
			PlatformSettingsEnum.event_cost_custom_page,
			PlatformSettingsEnum.event_cost_export,
		];
		const settings = await db.query.platformSettings.findMany({
			where: inArray(platformSettings.key, keys),
		});

		const getDefaultSetting = (
			key: PlatformSettingsEnum,
			fallback: number = 0,
		) => {
			return Number(
				DEFAULT_EVENT_SETTINGS.find((s) => s.key === key)?.value ??
					fallback,
			);
		};
		const get = (key: PlatformSettingsEnum, fallback: number = 0) => {
			return Number(
				settings.find((s) => s.key === key)?.value ??
					getDefaultSetting(key, fallback),
			);
		};

		return {
			base: get(PlatformSettingsEnum.event_cost_base, 10),
			paidVotes: get(PlatformSettingsEnum.event_cost_paid_votes, 5),
			jury: get(PlatformSettingsEnum.event_cost_jury, 3),
			customPage: get(PlatformSettingsEnum.event_cost_custom_page, 2),
			export: get(PlatformSettingsEnum.event_cost_export, 2),
		};
	},
);

/**
 * Get the current organizer's live credit balance from the database
 */
export const getOrganizerCreditBalance = createServerFn({
	method: "GET",
}).handler(async () => {
	const { user } = await ensureSession();
	const organizer = await db.query.users.findFirst({
		where: eq(users.id, user.id),
	});
	if (!organizer) throw new Error("Organizer not found");
	return { creditBalance: organizer.creditBalance };
});

/**
 * Get the list of all events for the current organizer
 */
export const getOrganizerEvents = createServerFn({ method: "GET" }).handler(
	async () => {
		try {
			const { user } = await ensureSession();

			const eventList = await db.query.events.findMany({
				where: eq(events.organizerId, user.id),
				with: {
					categories: true,
					nominees: true,
				},
				orderBy: [desc(events.createdAt)],
			});

			const eventIds = eventList.map((e) => e.id);

			const allVotes = eventIds.length
				? await db.query.votes.findMany({
						where: inArray(votes.eventId, eventIds),
					})
				: [];

			const allTransactions = eventIds.length
				? await db.query.voteTransactions.findMany({
						where: inArray(voteTransactions.eventId, eventIds),
					})
				: [];

			const list = eventList.map((e) => {
				const eventVotes = allVotes
					.filter((v) => v.eventId === e.id)
					.reduce((sum, v) => sum + v.voteCount, 0);

				const revenue = allTransactions
					.filter((t) => t.eventId === e.id)
					.reduce((sum, t) => sum + t.netAmount, 0);

				const closeAt = moment(e.votingCloseAt);
				const daysRemaining = Math.max(
					0,
					closeAt.diff(moment(), "days"),
				);

				return {
					id: e.id,
					name: e.name,
					emoji: e.emoji,
					status: statusToUI(e.status),
					slug: e.slug,
					location: e.location ?? "",
					categories: e.categories.length,
					nominees: e.nominees.length,
					votes: eventVotes,
					revenue,
					daysRemaining,
					progress: computeProgress(
						e.votingOpenAt,
						e.votingCloseAt,
						e.status,
					),
					closingDate:
						e.status !== EventStatusEnum.DRAFT
							? closeAt.format("D MMM YYYY")
							: null,
					bannerGradient: pickGradient(e.id),
				};
			});

			const liveCount = list.filter((e) => e.status === "live").length;

			return { events: list, total: list.length, liveCount };
		} catch (e) {
			console.log(e, "amos");
		}
	},
);

/**
 * Get full detail of one event (organizer must own it)
 */
export const getOrganizerEventDetail = createServerFn({ method: "POST" })
	.validator(z.object({ eventId: z.string() }))
	.handler(async ({ data }) => {
		const { user } = await ensureSession();

		const event = await db.query.events.findFirst({
			where: eq(events.id, data.eventId),
			with: {
				categories: {
					orderBy: [asc(categories.order)],
				},
				nominees: {
					with: { category: true },
				},
				juryMembers: true,
			},
		});

		if (!event) throw new Error("Événement introuvable.");

		// Ownership check
		if (event.organizerId !== user.id) {
			throw new Error("Accès refusé.");
		}

		// --- Votes ---
		const voteList = await db.query.votes.findMany({
			where: eq(votes.eventId, event.id),
		});
		const totalVotes = voteList.reduce((sum, v) => sum + v.voteCount, 0);
		const todayStart = moment().startOf("day").toDate();
		const votesToday = voteList
			.filter((v) => v.createdAt >= todayStart)
			.reduce((sum, v) => sum + v.voteCount, 0);

		// --- Revenue ---
		const transactionList = await db.query.voteTransactions.findMany({
			where: eq(voteTransactions.eventId, event.id),
		});
		const totalGross = transactionList.reduce(
			(sum, t) => sum + t.totalAmount,
			0,
		);
		const totalCommission = transactionList.reduce(
			(sum, t) => sum + t.crowndCommission,
			0,
		);
		const revenueNet = totalGross - totalCommission;

		// --- Categories + stats ---
		const categoriesData = event.categories.map((cat) => {
			const catVotes = voteList
				.filter((v) => v.categoryId === cat.id)
				.reduce((sum, v) => sum + v.voteCount, 0);
			const nomineeCount = event.nominees.filter(
				(n) => n.categoryId === cat.id,
			).length;
			return {
				id: cat.id,
				icon: cat.emoji ?? "📂",
				name: cat.name,
				description: cat.description ?? "",
				nominees: nomineeCount,
				type: cat.voteType as "paid" | "free",
				votes: catVotes,
				active: cat.isActive,
				order: cat.order,
			};
		});

		const activeCategories = event.categories.filter(
			(c) => c.isActive,
		).length;

		// --- Leaderboard ---
		const nomineeVoteMap = new Map<string, number>();
		for (const v of voteList) {
			nomineeVoteMap.set(
				v.nomineeId,
				(nomineeVoteMap.get(v.nomineeId) ?? 0) + v.voteCount,
			);
		}

		const topVotes = Math.max(...Array.from(nomineeVoteMap.values()), 1);
		const leaderboard = event.nominees
			.map((n) => ({ nominee: n, votes: nomineeVoteMap.get(n.id) ?? 0 }))
			.sort((a, b) => b.votes - a.votes)
			.slice(0, 10)
			.map(({ nominee, votes: nVotes }, i) => ({
				rank: i + 1,
				emoji: nominee.category?.emoji ?? "🏆",
				name: nominee.name,
				category: nominee.category?.name ?? "—",
				votes: nVotes,
				percentage: Math.round((nVotes / topVotes) * 100),
			}));

		// --- Closing date / days remaining ---
		const closeAt = moment(event.votingCloseAt);
		const daysRemaining = Math.max(0, closeAt.diff(moment(), "days"));

		// --- Paid votes detection ---
		const hasPaidVotes = event.categories.some(
			(c) => c.voteType === VoteTypeEnum.PAID,
		);
		const pricePerVote = event.categories.find(
			(c) => c.voteType === VoteTypeEnum.PAID,
		)?.pricePerVote;

		// --- Full nominees for edit form ---
		const nomineesForEdit = event.nominees.map((n) => ({
			id: String(n.id),
			categoryId: String(n.categoryId),
			name: n.name,
			bio: n.bio ?? "",
			photoUrl: n.photoUrl ?? "",
			active: n.isActive,
		}));

		return {
			event: {
				id: event.id,
				name: event.name,
				description: event.description ?? "",
				emoji: event.emoji,
				status: statusToUI(event.status),
				slug: event.slug,
				location: event.location ?? "",
				nominees: event.nominees.length,
				closingDate: closeAt.format("D MMM"),
				votingOpenAt: moment(event.votingOpenAt).format("YYYY-MM-DD"),
				votingCloseAt: moment(event.votingCloseAt).format("YYYY-MM-DD"),
				ceremonyAt: event.ceremonyAt
					? moment(event.ceremonyAt).format("YYYY-MM-DD")
					: "",
				categories: event.categories.length,
				daysRemaining,
				votes: { total: totalVotes, todayIncrease: votesToday },
				revenue: { net: revenueNet, trend: "up" as const },
				categoriesActive: activeCategories,
				categoriesTotal: event.categories.length,
				settings: {
					paidVotes: hasPaidVotes,
					pricePerVote: pricePerVote ?? undefined,
					publicResults: event.allowPublicResults,
					jury: event.juryEnabled,
					requireAccount: event.requireAccount,
					juryWeight: event.juryWeight,
				},
			},
			categories: categoriesData,
			leaderboard,
			nomineesForEdit,
		};
	});

/**
 * Check if a slug is available (not taken by another event)
 */
export const checkSlugAvailability = createServerFn({ method: "POST" })
	.validator(
		z.object({ slug: z.string(), excludeEventId: z.string().optional() }),
	)
	.handler(async ({ data }) => {
		const existing = await db.query.events.findFirst({
			where: eq(events.slug, data.slug),
		});
		const available =
			!existing ||
			(!!data.excludeEventId && existing.id === data.excludeEventId);
		return { available };
	});

/**
 * Publish a draft event (draft → active)
 */
export const publishEvent = createServerFn({ method: "POST" })
	.validator(z.object({ eventId: z.string() }))
	.handler(async ({ data }) => {
		const { user } = await ensureSession();

		const event = await db.query.events.findFirst({
			where: eq(events.id, data.eventId),
		});
		if (!event) throw new Error("Événement introuvable.");
		if (event.organizerId !== user.id) throw new Error("Accès refusé.");
		if (event.status !== EventStatusEnum.DRAFT)
			throw new Error(
				"Seuls les événements en brouillon peuvent être publiés.",
			);

		await db
			.update(events)
			.set({ status: EventStatusEnum.ACTIVE })
			.where(eq(events.id, data.eventId));

		return { success: true };
	});

/**
 * Unpublish a live event (active → draft)
 */
export const unpublishEvent = createServerFn({ method: "POST" })
	.validator(z.object({ eventId: z.string() }))
	.handler(async ({ data }) => {
		const { user } = await ensureSession();

		const event = await db.query.events.findFirst({
			where: eq(events.id, data.eventId),
		});
		if (!event) throw new Error("Événement introuvable.");
		if (event.organizerId !== user.id) throw new Error("Accès refusé.");
		if (event.status !== EventStatusEnum.ACTIVE)
			throw new Error(
				"Seuls les événements en ligne peuvent être repassés en brouillon.",
			);

		await db
			.update(events)
			.set({ status: EventStatusEnum.DRAFT })
			.where(eq(events.id, data.eventId));

		return { success: true };
	});

/**
 * Update basic info of an existing event (organizer must own it)
 */
export const updateEvent = createServerFn({ method: "POST" })
	.validator(
		z.object({
			eventId: z.string(),
			name: z.string().min(2),
			description: z.string().optional(),
			slug: z
				.string()
				.min(2)
				.regex(/^[a-z0-9-]+$/),
			votingOpenAt: z.string(),
			votingCloseAt: z.string(),
			ceremonyAt: z.string().optional(),
			allowPublicResults: z.boolean(),
		}),
	)
	.handler(async ({ data }) => {
		const { user } = await ensureSession();

		const event = await db.query.events.findFirst({
			where: eq(events.id, data.eventId),
		});
		if (!event) throw new Error("Événement introuvable.");
		if (event.organizerId !== user.id) throw new Error("Accès refusé.");

		await db
			.update(events)
			.set({
				name: data.name.trim(),
				description: data.description,
				slug: data.slug,
				votingOpenAt: new Date(data.votingOpenAt),
				votingCloseAt: new Date(data.votingCloseAt),
				ceremonyAt: data.ceremonyAt
					? new Date(data.ceremonyAt)
					: undefined,
				allowPublicResults: data.allowPublicResults,
			})
			.where(eq(events.id, data.eventId));

		return { success: true };
	});

/**
 * Create a new event with categories and nominees, deduct credits from organizer
 */
export const createEvent = createServerFn({ method: "POST" })
	.validator(newEventValidator)
	.handler(async ({ data }) => {
		const { user } = await ensureSession();

		const baseCost = 10;
		const paidVotesCost = data.step4.voteType === VoteTypeEnum.PAID ? 5 : 0;
		const juryCost = data.step4.juryEnabled ? 3 : 0;
		const totalCost = baseCost + paidVotesCost + juryCost;

		return await db.transaction(async (tx) => {
			const organizer = await tx.query.users.findFirst({
				where: eq(users.id, user.id),
			});
			if (!organizer) throw new Error("Organisateur introuvable.");

			if (organizer.creditBalance < totalCost) {
				throw new Error(
					`Crédits insuffisants. Requis : ${totalCost}, disponible : ${organizer.creditBalance}.`,
				);
			}

			const [newEvent] = await tx
				.insert(events)
				.values({
					organizerId: organizer.id,
					name: data.step1.name,
					description: data.step1.description,
					slug: data.step1.slug,
					emoji: data.step1.emoji,
					location: data.step1.location,
					votingOpenAt: new Date(data.step1.votingOpenAt),
					votingCloseAt: new Date(data.step1.votingCloseAt),
					ceremonyAt: data.step1.ceremonyAt
						? new Date(data.step1.ceremonyAt)
						: undefined,
					status: EventStatusEnum.DRAFT,
					allowPublicResults: data.step4.publicResults,
					requireAccount: data.step4.requireAccount,
					juryEnabled: data.step4.juryEnabled,
					juryWeight: data.step4.juryWeight,
					creditsCost: totalCost,
				})
				.returning();

			const categoryIdMap = new Map<string, string>(); // formId -> realId

			for (let i = 0; i < data.step2.categories.length; i++) {
				const cat = data.step2.categories[i];
				const [newCat] = await tx
					.insert(categories)
					.values({
						eventId: newEvent.id,
						name: cat.name,
						description: cat.description,
						emoji: cat.emoji,
						isActive: cat.active,
						order: cat.order ?? i,
						voteType:
							data.step4.voteType === VoteTypeEnum.PAID
								? VoteTypeEnum.PAID
								: VoteTypeEnum.FREE,
						pricePerVote:
							data.step4.voteType === VoteTypeEnum.PAID
								? data.step4.pricePerVote
								: undefined,
					})
					.returning();
				categoryIdMap.set(cat.id, newCat.id);
			}

			if (data.step3.nominees && data.step3.nominees.length > 0) {
				for (const nom of data.step3.nominees) {
					const realCategoryId = categoryIdMap.get(nom.categoryId);
					if (!realCategoryId) continue;
					await tx.insert(nominees).values({
						eventId: newEvent.id,
						categoryId: realCategoryId,
						name: nom.name,
						bio: nom.bio,
						photoUrl: nom.photoUrl,
						isActive: nom.active,
					});
				}
			}

			// Deduct credits and record the transaction
			await tx
				.update(users)
				.set({ creditBalance: organizer.creditBalance - totalCost })
				.where(eq(users.id, organizer.id));

			await tx.insert(creditTransactions).values({
				organizerId: organizer.id,
				amount: 0,
				creditCount: -totalCost,
				type: CreditTransactionTypeEnum.DEDUCTION,
				description: `Création événement : ${data.step1.name}`,
			});

			return { success: true, eventId: newEvent.id, slug: newEvent.slug };
		});
	});

/**
 * Full update of an existing event: base info + categories upsert + nominees upsert (no credit deduction)
 */
export const updateEventFull = createServerFn({ method: "POST" })
	.validator(
		z.object({
			eventId: z.string(),
			step1: z.object({
				name: z.string().min(2),
				description: z.string().optional(),
				slug: z
					.string()
					.min(2)
					.regex(/^[a-z0-9-]+$/),
				emoji: z.string().optional(),
				location: z.string().optional(),
				votingOpenAt: z.string(),
				votingCloseAt: z.string(),
				ceremonyAt: z.string().optional(),
			}),
			step2: z.object({
				categories: z.array(
					z.object({
						id: z.string(),
						name: z.string().min(1),
						description: z.string().optional(),
						emoji: z.string(),
						active: z.boolean(),
						order: z.number().optional(),
					}),
				),
			}),
			step3: z.object({
				nominees: z
					.array(
						z.object({
							id: z.string(),
							categoryId: z.string(),
							name: z.string().min(1),
							bio: z.string().optional(),
							photoUrl: z.string().optional(),
							active: z.boolean(),
						}),
					)
					.optional(),
			}),
			step4: z.object({
				voteType: z.string(),
				pricePerVote: z.number().optional(),
				requireAccount: z.boolean(),
				identificationMethod: z.string().optional(),
				juryEnabled: z.boolean(),
				juryWeight: z.number(),
				publicResults: z.boolean(),
			}),
		}),
	)
	.handler(async ({ data }) => {
		const { user } = await ensureSession();

		return await db.transaction(async (tx) => {
			const event = await tx.query.events.findFirst({
				where: eq(events.id, data.eventId),
			});
			if (!event) throw new Error("Événement introuvable.");
			if (event.organizerId !== user.id)
				throw new Error("Accès refusé.");

			// Update event base fields
			await tx
				.update(events)
				.set({
					name: data.step1.name.trim(),
					description: data.step1.description,
					slug: data.step1.slug,
					emoji: data.step1.emoji ?? "🎉",
					location: data.step1.location,
					votingOpenAt: new Date(data.step1.votingOpenAt),
					votingCloseAt: new Date(data.step1.votingCloseAt),
					ceremonyAt: data.step1.ceremonyAt
						? new Date(data.step1.ceremonyAt)
						: undefined,
					allowPublicResults: data.step4.publicResults,
					requireAccount: data.step4.requireAccount,
					juryEnabled: data.step4.juryEnabled,
					juryWeight: data.step4.juryWeight,
				})
				.where(eq(events.id, data.eventId));

			const existingCategories = await tx.query.categories.findMany({
				where: eq(categories.eventId, data.eventId),
			});
			const existingNominees = await tx.query.nominees.findMany({
				where: eq(nominees.eventId, data.eventId),
			});

			const existingCategoryIds = new Set(
				existingCategories.map((c) => c.id),
			);
			const keepCategoryIds = new Set<string>();
			const categoryIdMap = new Map<string, string>(); // formId -> realId

			for (let i = 0; i < data.step2.categories.length; i++) {
				const catData = data.step2.categories[i];
				const isPaid = data.step4.voteType === VoteTypeEnum.PAID;

				if (existingCategoryIds.has(catData.id)) {
					// Existing category — update it
					await tx
						.update(categories)
						.set({
							name: catData.name,
							description: catData.description,
							emoji: catData.emoji,
							isActive: catData.active,
							order: catData.order ?? i,
							voteType: isPaid
								? VoteTypeEnum.PAID
								: VoteTypeEnum.FREE,
							pricePerVote: isPaid
								? data.step4.pricePerVote
								: undefined,
						})
						.where(eq(categories.id, catData.id));
					keepCategoryIds.add(catData.id);
					categoryIdMap.set(catData.id, catData.id);
				} else {
					// New category — create it
					const [newCat] = await tx
						.insert(categories)
						.values({
							eventId: data.eventId,
							name: catData.name,
							description: catData.description,
							emoji: catData.emoji,
							isActive: catData.active,
							order: catData.order ?? i,
							voteType: isPaid
								? VoteTypeEnum.PAID
								: VoteTypeEnum.FREE,
							pricePerVote: isPaid
								? data.step4.pricePerVote
								: undefined,
						})
						.returning();
					keepCategoryIds.add(newCat.id);
					categoryIdMap.set(catData.id, newCat.id);
				}
			}

			// Delete categories that are no longer kept
			const deletedCategoryIds = existingCategories
				.filter((c) => !keepCategoryIds.has(c.id))
				.map((c) => c.id);

			if (deletedCategoryIds.length > 0) {
				await tx
					.delete(nominees)
					.where(inArray(nominees.categoryId, deletedCategoryIds));
				await tx
					.delete(categories)
					.where(inArray(categories.id, deletedCategoryIds));
			}

			// Upsert nominees
			const existingNomineeIds = new Set(
				existingNominees.map((n) => n.id),
			);
			const keepNomineeIds = new Set<string>();

			for (const nomData of data.step3?.nominees ?? []) {
				const realCategoryId = categoryIdMap.get(nomData.categoryId);
				if (!realCategoryId) continue;

				if (existingNomineeIds.has(nomData.id)) {
					if (!deletedCategoryIds.includes(realCategoryId)) {
						await tx
							.update(nominees)
							.set({
								name: nomData.name,
								bio: nomData.bio,
								photoUrl: nomData.photoUrl,
								isActive: nomData.active,
								categoryId: realCategoryId,
							})
							.where(eq(nominees.id, nomData.id));
						keepNomineeIds.add(nomData.id);
					}
				} else {
					const [newNom] = await tx
						.insert(nominees)
						.values({
							eventId: data.eventId,
							categoryId: realCategoryId,
							name: nomData.name,
							bio: nomData.bio,
							photoUrl: nomData.photoUrl,
							isActive: nomData.active,
						})
						.returning();
					keepNomineeIds.add(newNom.id);
				}
			}

			// Delete nominees not kept (that were for this event)
			const nomineesToDelete = existingNominees
				.filter(
					(n) =>
						!deletedCategoryIds.includes(n.categoryId) &&
						!keepNomineeIds.has(n.id),
				)
				.map((n) => n.id);

			if (nomineesToDelete.length > 0) {
				await tx
					.delete(nominees)
					.where(inArray(nominees.id, nomineesToDelete));
			}

			return { success: true };
		});
	});
