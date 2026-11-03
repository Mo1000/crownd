import { EventStatusEnum } from "#/enums/event.enum.ts";
import { db, events } from "#/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { desc } from "drizzle-orm";
import z from "zod";

/**
 * Server function to get events list with stats
 * Supports server-side pagination, search, and filtering
 */
export const getAdminEvents = createServerFn({ method: "POST" })
	.validator(
		z.object({
			page: z.number().optional().default(1),
			limit: z.number().optional().default(10),
			search: z.string().optional().default(""),
			status: z
				.enum(EventStatusEnum)
				.optional()
				.default(EventStatusEnum.ACTIVE),
		}),
	)
	.handler(async ({ data }) => {
		const page = data?.page || 1;
		const limit = data?.limit || 10;
		const search = data?.search || "";
		const status = data?.status || EventStatusEnum.ACTIVE;
		const offset = (page - 1) * limit;

		try {
			const allEvents = await db.query.events.findMany({
				with: {
					organizer: true,
					categories: true,
					nominees: true,
				},
				orderBy: [desc(events.createdAt)],
			});

			let filteredEvents = allEvents;
			if (status !== EventStatusEnum.All) {
				filteredEvents = filteredEvents.filter(
					(e) => e.status === status,
				);
			}

			if (search) {
				const lowerSearch = search.toLowerCase();
				filteredEvents = filteredEvents.filter(
					(e) =>
						e.name.toLowerCase().includes(lowerSearch) ||
						e.organizer.name.toLowerCase().includes(lowerSearch),
				);
			}

			const totalCount = filteredEvents.length;
			const paginatedEvents = filteredEvents.slice(
				offset,
				offset + limit,
			);

			const allVotes = await db.query.votes.findMany({});
			const allTransactions = await db.query.voteTransactions.findMany({});

			const eventsData = paginatedEvents.map((event) => {
				const totalVotes = allVotes
					.filter((v) => v.eventId === event.id)
					.reduce((sum, v) => sum + v.voteCount, 0);

				const revenue = allTransactions
					.filter((t) => t.eventId === event.id)
					.reduce((sum, t) => sum + (t.totalAmount || 0), 0);

				const now = new Date();
				const closeDate = new Date(event.votingCloseAt);
				const daysRemaining =
					event.status === EventStatusEnum.ACTIVE
						? Math.max(
								0,
								Math.ceil(
									(closeDate.getTime() - now.getTime()) /
										(1000 * 60 * 60 * 24),
								),
							)
						: null;

				return {
					id: event.id,
					name: event.name,
					slug: event.slug,
					organizer: event.organizer.name,
					organizerId: event.organizer.id,
					status: event.status,
					categories: event.categories.length,
					nominees: event.nominees.length,
					totalVotes,
					revenue,
					votingOpenAt: event.votingOpenAt.toString(),
					votingCloseAt: event.votingCloseAt.toString(),
					ceremonyAt: event.ceremonyAt?.toString() || null,
					daysRemaining,
				};
			});

			const allActiveCount = allEvents.filter(
				(e) => e.status === EventStatusEnum.ACTIVE,
			).length;
			const allDraftCount = allEvents.filter(
				(e) => e.status === EventStatusEnum.DRAFT,
			).length;
			const allClosedCount = allEvents.filter(
				(e) => e.status === EventStatusEnum.CLOSED,
			).length;
			const allTotalCount = allEvents.length;

			const stats = {
				total: allTotalCount,
				active: allActiveCount,
				draft: allDraftCount,
				closed: allClosedCount,
			};

			return {
				data: eventsData,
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
