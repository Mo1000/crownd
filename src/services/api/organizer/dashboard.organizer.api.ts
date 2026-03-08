import {createServerFn} from "@tanstack/react-start";
import z from "zod";
import {Category, Event, getEm, Nominee, Vote, VoteTransaction} from "#/lib/db";
import {EventStatusEnum} from "#/enums/event.enum";
import moment from "moment";
import {ensureSession} from "#/lib/servers/auth/auth.ts";
import {QueryOrder} from "@mikro-orm/core";


/**
 * Get all dashboard data for the current organizer
 */
export const getOrganizerDashboard = createServerFn({method: "GET"}).handler(
  async () => {
    const session = await ensureSession();
    const user = session?.user;

    const em = await getEm();

    // Fetch all events for this organizer
    const events = await em.find(
      Event,
      {organizer: {id: user.id}},
      {orderBy: {createdAt: QueryOrder.DESC}},
    );

    // Pick "main" event: first active one, else first draft, else first
    const mainEvent =
      events.find((e) => e.status === EventStatusEnum.ACTIVE) ??
      events.find((e) => e.status === EventStatusEnum.DRAFT) ??
      events[0] ??
      null;

    // --- KPIs ---
    const eventIds = events.map((e) => e.id);

    const allVotes =
      eventIds.length > 0
        ? await em.find(Vote, {event: {id: {$in: eventIds}}})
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
        ? await em.find(VoteTransaction, {
          event: {id: {$in: eventIds}},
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
    const paidVotes = allTransactions.reduce((sum, t) => sum + t.voteCount, 0);
    const averagePackPrice =
      allTransactions.length > 0 ? totalGross / allTransactions.length : 0;

    // Commission rate (from first transaction, or default 10)
    const commissionRate =
      totalGross > 0 ? Math.round((totalCommission / totalGross) * 100) : 10;

    // Categories from main event
    let activeCategories = 0;
    let totalCategories = 0;
    let daysRemaining = 0;
    let closingDate = "—";

    if (mainEvent) {
      const cats = await em.find(Category, {event: mainEvent});
      totalCategories = cats.length;
      activeCategories = cats.filter((c) => c.isActive).length;

      const closeAt = moment(mainEvent.votingCloseAt);
      daysRemaining = Math.max(0, closeAt.diff(moment(), "days"));
      closingDate = closeAt.format("D MMM");
    }

    // --- Category votes chart (main event) ---
    const categoryVotes: Array<{ name: string; votes: number }> = [];
    if (mainEvent) {
      const cats = await em.find(Category, {event: mainEvent}, {orderBy: {order: "ASC"}});
      for (const cat of cats) {
        const catVotes = allVotes
          .filter((v) => (v.category as any)?.id === cat.id || v.category === cat)
          .reduce((sum, v) => sum + v.voteCount, 0);
        categoryVotes.push({name: cat.name, votes: catVotes});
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
      const nominees = await em.find(
        Nominee,
        {event: {id: {$in: eventIds}}},
        {populate: ["category"]},
      );

      const nomineeVoteMap = new Map<string, number>();
      for (const v of allVotes) {
        const nid =
          typeof v.nominee === "object" ? (v.nominee as any).id : v.nominee;
        nomineeVoteMap.set(nid, (nomineeVoteMap.get(nid) ?? 0) + v.voteCount);
      }

      const ranked = nominees
        .map((n) => ({nominee: n, votes: nomineeVoteMap.get(n.id) ?? 0}))
        .sort((a, b) => b.votes - a.votes)
        .slice(0, 5);

      const topVotes = ranked[0]?.votes ?? 1;
      ranked.forEach(({nominee, votes}, i) => {
        leaderboard.push({
          rank: i + 1,
          nomineeId: nominee.id,
          nomineeName: nominee.name,
          categoryName: (nominee.category as any)?.name ?? "—",
          votes,
          percentage: Math.round((votes / topVotes) * 100),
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
      const cats = await em.find(Category, {event: mainEvent}, {orderBy: {order: "ASC"}});
      for (const cat of cats) {
        const nomineeCount = await em.count(Nominee, {category: cat});
        categoriesConfig.push({
          categoryId: cat.id,
          name: cat.name,
          emoji: cat.emoji,
          nomineeCount,
          isActive: cat.isActive,
        });
      }
    }

    // --- Events table ---
    const eventsTable = await Promise.all(
      events.map(async (e) => {
        const voteCount = allVotes
          .filter((v) => (v.event as any)?.id === e.id || v.event === e)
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
      }),
    );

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
export const toggleOrganizerCategory = createServerFn({method: "POST"})
  .inputValidator(z.object({categoryId: z.string(), isActive: z.boolean()}))
  .handler(async ({data}) => {
    const {user} = await ensureSession();
    const em = await getEm();

    const category = await em.findOneOrFail(Category, data.categoryId, {
      populate: ["event"],
    });

    // Security: verify organizer owns this event
    const eventOrganizerId =
      typeof (category.event as any).organizer === "object"
        ? (category.event as any).organizer.id
        : (category.event as any).organizer;

    if (String(eventOrganizerId) !== String(user.id)) {
      throw new Error("Accès refusé.");
    }

    category.isActive = data.isActive;
    await em.flush();

    return {success: true};
  });
