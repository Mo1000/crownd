import { EventStatusEnum } from "#/enums/event.enum.ts";
import { categories, db, events, nominees, votes } from "#/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { and, asc, count, desc, eq, ilike, inArray, sql } from "drizzle-orm";
import z from "zod";

const LIMIT = 12;

export const searchPublicEvents = createServerFn({ method: "POST" })
	.validator(
		z.object({
			search: z.string().optional(),
			status: z.enum(["active", "closed"]).optional(),
			cursor: z.number().optional(),
			limit: z.number().optional(),
		}),
	)
	.handler(async ({ data }) => {
		const limit = data.limit ?? LIMIT;
		const offset = data.cursor ?? 0;

		const conditions = [];

		if (data.status === "active") {
			conditions.push(eq(events.status, EventStatusEnum.ACTIVE));
		} else if (data.status === "closed") {
			conditions.push(eq(events.status, EventStatusEnum.CLOSED));
		} else {
			conditions.push(
				inArray(events.status, [
					EventStatusEnum.ACTIVE,
					EventStatusEnum.CLOSED,
				]),
			);
		}

		if (data.search) {
			conditions.push(ilike(events.name, `%${data.search}%`));
		}

		const where = and(...conditions);

		const [eventList, totalResult] = await Promise.all([
			db.query.events.findMany({
				where,
				orderBy: [desc(events.votingOpenAt)],
				limit,
				offset,
			}),
			db.select({ count: count() }).from(events).where(where),
		]);

		const total = totalResult[0]?.count ?? 0;
		const nextCursor = offset + limit < total ? offset + limit : undefined;

		return {
			events: eventList.map((event) => ({
				id: event.id,
				name: event.name,
				slug: event.slug,
				description: event.description,
				bannerUrl: event.bannerUrl,
				logoUrl: event.logoUrl,
				emoji: event.emoji,
				status: event.status as "active" | "closed",
				votingOpenAt: event.votingOpenAt.toString(),
				votingCloseAt: event.votingCloseAt.toString(),
				ceremonyAt: event.ceremonyAt?.toString(),
			})),
			nextCursor,
			total,
		};
	});

export const getPublicEventBySlug = createServerFn({ method: "GET" })
	.validator(z.object({ slug: z.string() }))
	.handler(async ({ data }) => {
		const event = await db.query.events.findFirst({
			where: and(
				eq(events.slug, data.slug),
				inArray(events.status, [
					EventStatusEnum.ACTIVE,
					EventStatusEnum.CLOSED,
				]),
			),
		});

		if (!event) throw new Error("EVENT_NOT_FOUND");

		const categoryList = await db.query.categories.findMany({
			where: and(
				eq(categories.eventId, event.id),
				eq(categories.isActive, true),
			),
			orderBy: [asc(categories.order)],
		});

		const nomineeList = await db.query.nominees.findMany({
			where: and(
				eq(nominees.eventId, event.id),
				eq(nominees.isActive, true),
			),
			with: {
				category: true,
			},
		});

		const voteCounts = await db
			.select({
				nomineeId: votes.nomineeId,
				total: sql<string>`sum(${votes.voteCount})::text`,
			})
			.from(votes)
			.where(eq(votes.eventId, event.id))
			.groupBy(votes.nomineeId);

		const voteMap = new Map(
			voteCounts.map((r) => [r.nomineeId, Number(r.total)]),
		);

		return {
			event: {
				id: event.id,
				name: event.name,
				slug: event.slug,
				description: event.description,
				bannerUrl: event.bannerUrl,
				logoUrl: event.logoUrl,
				emoji: event.emoji,
				location: event.location,
				status: event.status as "active" | "closed",
				votingOpenAt: event.votingOpenAt.toISOString(),
				votingCloseAt: event.votingCloseAt.toISOString(),
				ceremonyAt: event.ceremonyAt?.toISOString(),
				allowPublicResults: event.allowPublicResults,
				requireAccount: event.requireAccount,
				juryEnabled: event.juryEnabled,
				juryWeight: event.juryWeight,
			},
			categories: categoryList.map((cat) => ({
				id: cat.id,
				name: cat.name,
				description: cat.description,
				emoji: cat.emoji,
				voteType: cat.voteType as "free" | "paid",
				pricePerVote: cat.pricePerVote,
				nominees: nomineeList
					.filter((n) => n.categoryId === cat.id)
					.map((n) => ({
						id: n.id,
						name: n.name,
						bio: n.bio,
						photoUrl: n.photoUrl,
						voteCount: voteMap.get(n.id) ?? 0,
					})),
			})),
		};
	});
