import { EventStatusEnum } from "#/enums/event.enum";
import { VoteTypeEnum } from "#/enums/user.enum";
import { categories, db, events, nominees, votes } from "#/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { and, eq } from "drizzle-orm";
import z from "zod";

export const castFreeVote = createServerFn({ method: "POST" })
	.validator(
		z.object({
			nomineeId: z.string(),
			categoryId: z.string(),
			eventId: z.string(),
			voterEmail: z.string().email("Email invalide"),
		}),
	)
	.handler(async ({ data }) => {
		const req = getRequest();
		const ipAddress =
			req?.headers.get("cf-connecting-ip") ??
			req?.headers.get("x-forwarded-for") ??
			"unknown";
		const userAgent = req?.headers.get("user-agent") ?? undefined;

		// Validate event is active
		const event = await db.query.events.findFirst({
			where: and(
				eq(events.id, data.eventId),
				eq(events.status, EventStatusEnum.ACTIVE),
			),
		});
		if (!event) throw new Error("EVENT_NOT_ACTIVE");

		// Validate category exists, belongs to event, and is free
		const category = await db.query.categories.findFirst({
			where: and(
				eq(categories.id, data.categoryId),
				eq(categories.eventId, data.eventId),
				eq(categories.isActive, true),
			),
		});
		if (!category) throw new Error("CATEGORY_NOT_FOUND");
		if (category.voteType !== VoteTypeEnum.FREE)
			throw new Error("CATEGORY_NOT_FREE");

		// Validate nominee exists and belongs to this category
		const nominee = await db.query.nominees.findFirst({
			where: and(
				eq(nominees.id, data.nomineeId),
				eq(nominees.categoryId, data.categoryId),
				eq(nominees.eventId, data.eventId),
				eq(nominees.isActive, true),
			),
		});
		if (!nominee) throw new Error("NOMINEE_NOT_FOUND");

		const cleanEmail = data.voterEmail.toLowerCase().trim();

		// Check if this email already voted in this category (1 email = 1 free vote per category)
		const existingVote = await db.query.votes.findFirst({
			where: and(
				eq(votes.voterEmail, cleanEmail),
				eq(votes.categoryId, data.categoryId),
				eq(votes.eventId, data.eventId),
				eq(votes.isPaid, false),
			),
		});
		if (existingVote) throw new Error("ALREADY_VOTED");

		// Record the vote
		const [newVote] = await db
			.insert(votes)
			.values({
				nomineeId: data.nomineeId,
				categoryId: data.categoryId,
				eventId: data.eventId,
				voterEmail: cleanEmail,
				voteCount: 1,
				isPaid: false,
				ipAddress,
				userAgent,
			})
			.returning();

		return { success: true, voteId: newVote.id };
	});
