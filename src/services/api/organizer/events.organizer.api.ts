import {createServerFn} from "@tanstack/react-start";
import z from "zod";
import {
  Category,
  CreditTransaction,
  Event,
  getEm,
  Nominee,
  PlatformSetting,
  User,
  Vote,
  VoteTransaction
} from "#/lib/db";
import {EventStatusEnum} from "#/enums/event.enum";
import {PlatformSettingsEnum} from "#/enums/settings.enum";
import {VoteTypeEnum} from "#/enums/user.enum";
import {CreditTransactionTypeEnum} from "#/enums/credit.enum";
import moment from "moment";
import {ensureSession} from "#/lib/servers/auth/auth";
import {QueryOrder} from "@mikro-orm/core";
import {DEFAULT_EVENT_SETTINGS} from "#/constants/event/event.ts";
import {newEventValidator} from "#/utils/form/validator/event.validator.ts";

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

function computeProgress(openAt: Date, closeAt: Date, status: EventStatusEnum): number {
  if (status === EventStatusEnum.CLOSED) return 100;
  if (status === EventStatusEnum.DRAFT) return 0;
  const total = new Date(closeAt).getTime() - new Date(openAt).getTime();
  const elapsed = Date.now() - openAt.getTime();
  return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
}

/**
 * Get event creation costs from platform settings
 */
export const getEventCosts = createServerFn({method: "GET"}).handler(async () => {
  const em = await getEm();
  const keys = [
    PlatformSettingsEnum.event_cost_base,
    PlatformSettingsEnum.event_cost_paid_votes,
    PlatformSettingsEnum.event_cost_jury,
    PlatformSettingsEnum.event_cost_custom_page,
    PlatformSettingsEnum.event_cost_export,
  ];
  const settings = await em.find(PlatformSetting, {key: {$in: keys}});


  const getDefaultSetting = (key: PlatformSettingsEnum, fallback: number = 0) => {
    return Number(DEFAULT_EVENT_SETTINGS.find((s) => s.key === key)?.value ?? fallback);
  }
  const get = (key: PlatformSettingsEnum, fallback: number = 0) => {
    return Number(settings.find((s) => s.key === key)?.value ?? getDefaultSetting(key, fallback));
  }
  return {
    base: get(PlatformSettingsEnum.event_cost_base, 10),
    paidVotes: get(PlatformSettingsEnum.event_cost_paid_votes, 5),
    jury: get(PlatformSettingsEnum.event_cost_jury, 3),
    customPage: get(PlatformSettingsEnum.event_cost_custom_page, 2),
    export: get(PlatformSettingsEnum.event_cost_export, 2),
  };
});

/**
 * Get the current organizer's live credit balance from the database
 */
export const getOrganizerCreditBalance = createServerFn({method: "GET"}).handler(async () => {
  const {user} = await ensureSession();
  const em = await getEm();
  const organizer = await em.findOneOrFail(User, {id: user.id});
  return {creditBalance: organizer.creditBalance};
});

/**
 * Get the list of all events for the current organizer
 */
export const getOrganizerEvents = createServerFn({method: "GET"}).handler(async () => {
  try {
    const {user} = await ensureSession();
    const em = await getEm();

    const events = await em.find(
      Event,
      {organizer: {id: user.id}},
      {populate: ["categories", "nominees"], orderBy: {createdAt: QueryOrder.DESC}},
    );

    const eventIds = events.map((e) => e.id);

    const allVotes = eventIds.length
      ? await em.find(Vote, {event: {id: {$in: eventIds}}})
      : [];

    const allTransactions = eventIds.length
      ? await em.find(VoteTransaction, {event: {id: {$in: eventIds}}})
      : [];

    const list = events.map((e) => {
      const votes = allVotes
        .filter((v) => (v.event as any).id === e.id)
        .reduce((sum, v) => sum + v.voteCount, 0);

      const revenue = allTransactions
        .filter((t) => (t.event as any).id === e.id)
        .reduce((sum, t) => sum + t.netAmount, 0);

      const closeAt = moment(e.votingCloseAt);
      const daysRemaining = Math.max(0, closeAt.diff(moment(), "days"));

      return {
        id: e.id,
        name: e.name,
        emoji: e.emoji,
        status: statusToUI(e.status),
        slug: e.slug,
        location: e.location ?? "",
        categories: e.categories.count(),
        nominees: e.nominees.count(),
        votes,
        revenue,
        daysRemaining,
        progress: computeProgress(e.votingOpenAt, e.votingCloseAt, e.status),
        closingDate: e.status !== EventStatusEnum.DRAFT ? closeAt.format("D MMM YYYY") : null,
        bannerGradient: pickGradient(e.id),
      };
    });

    const liveCount = list.filter((e) => e.status === "live").length;

    return {events: list, total: list.length, liveCount};
  } catch (e) {
    console.log(e, "amos")
  }
});

/**
 * Get full detail of one event (organizer must own it)
 */
export const getOrganizerEventDetail = createServerFn({method: "POST"})
  .inputValidator(z.object({eventId: z.string()}))
  .handler(async ({data}) => {
    const {user} = await ensureSession();
    const em = await getEm();

    const event = await em.findOneOrFail(Event, data.eventId, {
      populate: ["categories", "nominees", "juryMembers"],
    });

    // Ownership check
    if ((event.organizer as any).id !== user.id) {
      throw new Error("Accès refusé.");
    }

    // --- Votes ---
    const votes = await em.find(Vote, {event});
    const totalVotes = votes.reduce((sum, v) => sum + v.voteCount, 0);
    const todayStart = moment().startOf("day").toDate();
    const votesToday = votes
      .filter((v) => v.createdAt >= todayStart)
      .reduce((sum, v) => sum + v.voteCount, 0);

    // --- Revenue ---
    const transactions = await em.find(VoteTransaction, {event});
    const totalGross = transactions.reduce((sum, t) => sum + t.totalAmount, 0);
    const totalCommission = transactions.reduce((sum, t) => sum + t.crowndCommission, 0);
    const revenueNet = totalGross - totalCommission;

    // --- Categories + stats ---
    const categories = await em.find(
      Category,
      {event},
      {orderBy: {order: "ASC"}},
    );

    const categoriesData = await Promise.all(
      categories.map(async (cat) => {
        const catVotes = votes
          .filter((v) => (v.category as any).id === cat.id)
          .reduce((sum, v) => sum + v.voteCount, 0);
        const nomineeCount = await em.count(Nominee, {category: cat});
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
      }),
    );

    const activeCategories = categories.filter((c) => c.isActive).length;

    // --- Leaderboard ---
    const nominees = await em.find(
      Nominee,
      {event},
      {populate: ["category"]},
    );

    const nomineeVoteMap = new Map<string, number>();
    for (const v of votes) {
      const nid = (v.nominee as any).id;
      nomineeVoteMap.set(nid, (nomineeVoteMap.get(nid) ?? 0) + v.voteCount);
    }

    const topVotes = Math.max(...Array.from(nomineeVoteMap.values()), 1);
    const leaderboard = nominees
      .map((n) => ({nominee: n, votes: nomineeVoteMap.get(n.id) ?? 0}))
      .sort((a, b) => b.votes - a.votes)
      .slice(0, 10)
      .map(({nominee, votes}, i) => ({
        rank: i + 1,
        emoji: (nominee.category as any)?.emoji ?? "🏆",
        name: nominee.name,
        category: (nominee.category as any)?.name ?? "—",
        votes,
        percentage: Math.round((votes / topVotes) * 100),
      }));

    // --- Closing date / days remaining ---
    const closeAt = moment(event.votingCloseAt);
    const daysRemaining = Math.max(0, closeAt.diff(moment(), "days"));

    // --- Paid votes detection ---
    const hasPaidVotes = categories.some((c) => c.voteType === VoteTypeEnum.PAID);
    const pricePerVote = categories.find((c) => c.voteType === VoteTypeEnum.PAID)?.pricePerVote;

    // --- Full nominees for edit form ---
    const nomineesForEdit = nominees.map((n) => ({
      id: String(n.id),
      categoryId: String((n.category as any).id),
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
        nominees: nominees.length,
        closingDate: closeAt.format("D MMM"),
        votingOpenAt: moment(event.votingOpenAt).format("YYYY-MM-DD"),
        votingCloseAt: moment(event.votingCloseAt).format("YYYY-MM-DD"),
        ceremonyAt: event.ceremonyAt ? moment(event.ceremonyAt).format("YYYY-MM-DD") : "",
        categories: categories.length,
        daysRemaining,
        votes: {total: totalVotes, todayIncrease: votesToday},
        revenue: {net: revenueNet, trend: "up" as const},
        categoriesActive: activeCategories,
        categoriesTotal: categories.length,
        settings: {
          paidVotes: hasPaidVotes,
          pricePerVote,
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
export const checkSlugAvailability = createServerFn({method: "POST"})
  .inputValidator(z.object({slug: z.string(), excludeEventId: z.string().optional()}))
  .handler(async ({data}) => {
    const em = await getEm();
    const existing = await em.findOne(Event, {slug: data.slug});
    const available = !existing || (!!data.excludeEventId && existing.id === data.excludeEventId);
    return {available};
  });

/**
 * Publish a draft event (draft → active)
 */
export const publishEvent = createServerFn({method: "POST"})
  .inputValidator(z.object({eventId: z.string()}))
  .handler(async ({data}) => {
    const {user} = await ensureSession();
    const em = await getEm();

    const event = await em.findOneOrFail(Event, data.eventId);
    if ((event.organizer as any).id !== user.id) throw new Error("Accès refusé.");
    if (event.status !== EventStatusEnum.DRAFT) throw new Error("Seuls les événements en brouillon peuvent être publiés.");

    event.status = EventStatusEnum.ACTIVE;
    await em.flush();
    return {success: true};
  });

/**
 * Unpublish a live event (active → draft)
 */
export const unpublishEvent = createServerFn({method: "POST"})
  .inputValidator(z.object({eventId: z.string()}))
  .handler(async ({data}) => {
    const {user} = await ensureSession();
    const em = await getEm();

    const event = await em.findOneOrFail(Event, data.eventId);
    if ((event.organizer as any).id !== user.id) throw new Error("Accès refusé.");
    if (event.status !== EventStatusEnum.ACTIVE) throw new Error("Seuls les événements en ligne peuvent être repassés en brouillon.");

    event.status = EventStatusEnum.DRAFT;
    await em.flush();
    return {success: true};
  });

/**
 * Update basic info of an existing event (organizer must own it)
 */
export const updateEvent = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      eventId: z.string(),
      name: z.string().min(2),
      description: z.string().optional(),
      slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
      votingOpenAt: z.string(),
      votingCloseAt: z.string(),
      ceremonyAt: z.string().optional(),
      allowPublicResults: z.boolean(),
    }),
  )
  .handler(async ({data}) => {
    const {user} = await ensureSession();
    const em = await getEm();

    const event = await em.findOneOrFail(Event, data.eventId);
    if ((event.organizer as any).id !== user.id) throw new Error("Accès refusé.");

    event.name = data.name.trim();
    if (data.description !== undefined) event.description = data.description;
    event.slug = data.slug;
    event.votingOpenAt = new Date(data.votingOpenAt);
    event.votingCloseAt = new Date(data.votingCloseAt);
    event.ceremonyAt = data.ceremonyAt ? new Date(data.ceremonyAt) : undefined;
    event.allowPublicResults = data.allowPublicResults;

    await em.flush();
    return {success: true};
  });

/**
 * Create a new event with categories and nominees, deduct credits from organizer
 */
export const createEvent = createServerFn({method: "POST"})
  .inputValidator(newEventValidator)
  .handler(async ({data}) => {
    const {user} = await ensureSession();
    const em = await getEm();

    const organizer = await em.findOneOrFail(User, user.id);

    const baseCost = 10;
    const paidVotesCost = data.step4.voteType === VoteTypeEnum.PAID ? 5 : 0;
    const juryCost = data.step4.juryEnabled ? 3 : 0;
    const totalCost = baseCost + paidVotesCost + juryCost;

    if (organizer.creditBalance < totalCost) {
      throw new Error(
        `Crédits insuffisants. Requis : ${totalCost}, disponible : ${organizer.creditBalance}.`,
      );
    }

    const event = em.create(Event, {
      organizer,
      name: data.step1.name,
      description: data.step1.description,
      slug: data.step1.slug,
      emoji: data.step1.emoji,
      location: data.step1.location,
      votingOpenAt: new Date(data.step1.votingOpenAt),
      votingCloseAt: new Date(data.step1.votingCloseAt),
      ceremonyAt: data.step1.ceremonyAt ? new Date(data.step1.ceremonyAt) : undefined,
      status: EventStatusEnum.DRAFT,
      allowPublicResults: data.step4.publicResults,
      requireAccount: data.step4.requireAccount,
      juryEnabled: data.step4.juryEnabled,
      juryWeight: data.step4.juryWeight,
      creditsCost: totalCost,
    });

    // Create categories and map temp form IDs to real entities
    const categoryMap = new Map<string, ReturnType<typeof em.create<Category>>>();
    for (let i = 0; i < data.step2.categories.length; i++) {
      const cat = data.step2.categories[i];
      const category = em.create(Category, {
        event,
        name: cat.name,
        description: cat.description,
        emoji: cat.emoji,
        isActive: cat.active,
        order: cat.order ?? i,
        voteType: data.step4.voteType === VoteTypeEnum.PAID ? VoteTypeEnum.PAID : VoteTypeEnum.FREE,
        pricePerVote: data.step4.voteType === VoteTypeEnum.PAID ? data.step4.pricePerVote : undefined,
      });
      categoryMap.set(cat.id, category);
    }

    // Create nominees linked to their real category entity
    if (data.step3.nominees && data.step3.nominees.length > 0) {
      for (const nom of data.step3.nominees) {
        const category = categoryMap.get(nom.categoryId);
        if (!category) continue;
        em.create(Nominee, {
          event,
          category,
          name: nom.name,
          bio: nom.bio,
          photoUrl: nom.photoUrl,
          isActive: nom.active,
        });
      }
    }

    // Deduct credits and record the transaction
    organizer.creditBalance -= totalCost;
    em.create(CreditTransaction, {
      organizer,
      amount: 0,
      creditCount: -totalCost,
      type: CreditTransactionTypeEnum.DEDUCTION,
      description: `Création événement : ${data.step1.name}`,
    });

    await em.flush();

    return {success: true, eventId: event.id, slug: event.slug};
  });

/**
 * Full update of an existing event: base info + categories upsert + nominees upsert (no credit deduction)
 */
export const updateEventFull = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      eventId: z.string(),
      step1: z.object({
        name: z.string().min(2),
        description: z.string().optional(),
        slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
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
  .handler(async ({data}) => {
    const {user} = await ensureSession();
    const em = await getEm();

    const event = await em.findOneOrFail(Event, data.eventId);
    if ((event.organizer as any).id !== user.id) throw new Error("Accès refusé.");

    // Update event base fields
    event.name = data.step1.name.trim();
    if (data.step1.description !== undefined) event.description = data.step1.description;
    event.slug = data.step1.slug;
    if (data.step1.emoji) event.emoji = data.step1.emoji;
    if (data.step1.location !== undefined) event.location = data.step1.location;
    event.votingOpenAt = new Date(data.step1.votingOpenAt);
    event.votingCloseAt = new Date(data.step1.votingCloseAt);
    event.ceremonyAt = data.step1.ceremonyAt ? new Date(data.step1.ceremonyAt) : undefined;
    event.allowPublicResults = data.step4.publicResults;
    event.requireAccount = data.step4.requireAccount;
    event.juryEnabled = data.step4.juryEnabled;
    event.juryWeight = data.step4.juryWeight;

    const existingCategories = await em.find(Category, {event});
    const existingNominees = await em.find(Nominee, {event});

    const existingCategoryIds = new Set(existingCategories.map((c) => c.id));
    const keepCategoryIds = new Set<string>();
    const categoryIdMap = new Map<string, Category>(); // formId -> entity

    for (let i = 0; i < data.step2.categories.length; i++) {
      const catData = data.step2.categories[i];
      const isPaid = data.step4.voteType === VoteTypeEnum.PAID;

      if (existingCategoryIds.has(catData.id)) {
        // Existing category — update it
        const existing = existingCategories.find((c) => c.id === catData.id)!;
        existing.name = catData.name;
        existing.description = catData.description;
        existing.emoji = catData.emoji;
        existing.isActive = catData.active;
        existing.order = catData.order ?? i;
        existing.voteType = isPaid ? VoteTypeEnum.PAID : VoteTypeEnum.FREE;
        existing.pricePerVote = isPaid ? data.step4.pricePerVote : undefined;
        keepCategoryIds.add(catData.id);
        categoryIdMap.set(catData.id, existing);
      } else {
        // New category — create it
        const newCat = em.create(Category, {
          event,
          name: catData.name,
          description: catData.description,
          emoji: catData.emoji,
          isActive: catData.active,
          order: catData.order ?? i,
          voteType: isPaid ? VoteTypeEnum.PAID : VoteTypeEnum.FREE,
          pricePerVote: isPaid ? data.step4.pricePerVote : undefined,
        });
        categoryIdMap.set(catData.id, newCat);
      }
    }

    // Track which category IDs are being deleted
    const deletedCategoryIds = new Set<string>(
      existingCategories.filter((c) => !keepCategoryIds.has(c.id)).map((c) => c.id),
    );

    // Remove nominees belonging to deleted categories
    for (const nom of existingNominees) {
      if (deletedCategoryIds.has((nom.category as any).id)) {
        em.remove(nom);
      }
    }

    // Remove deleted categories
    for (const cat of existingCategories) {
      if (deletedCategoryIds.has(cat.id)) {
        em.remove(cat);
      }
    }

    // Upsert nominees
    const existingNomineeIds = new Set(existingNominees.map((n) => n.id));
    const keepNomineeIds = new Set<string>();
    for (const nomData of data.step3?.nominees ?? []) {
      const targetCategory = categoryIdMap.get(nomData.categoryId);
      if (!targetCategory) continue;

      if (existingNomineeIds.has(nomData.id)) {
        // Existing nominee — update it
        const existing = existingNominees.find((n) => n.id === nomData.id)!;
        if (!deletedCategoryIds.has((existing.category as any).id)) {
          existing.name = nomData.name;
          existing.bio = nomData.bio;
          existing.photoUrl = nomData.photoUrl;
          existing.isActive = nomData.active;
          existing.category = targetCategory;
          keepNomineeIds.add(nomData.id);
        }
      } else {
        // New nominee — create it
        em.create(Nominee, {
          event,
          category: targetCategory,
          name: nomData.name,
          bio: nomData.bio,
          photoUrl: nomData.photoUrl,
          isActive: nomData.active,
        });
      }
    }

    // Remove nominees not in submitted list (and not already removed via category deletion)
    for (const nom of existingNominees) {
      if (!deletedCategoryIds.has((nom.category as any).id) && !keepNomineeIds.has(nom.id)) {
        em.remove(nom);
      }
    }

    await em.flush();
    return {success: true};
  });
