import {
	ComplaintStatusEnum,
	ComplaintTypeEnum,
} from "#/enums/complaint.enum.ts";
import { complaints, db } from "#/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { desc, eq } from "drizzle-orm";
import z from "zod";

/**
 * Server function to update complaint status
 */
export const updateComplaintStatus = createServerFn({ method: "POST" })
	.validator(
		z.object({
			id: z.string(),
			status: z.enum(ComplaintStatusEnum),
			adminNote: z.string().optional(),
		}),
	)
	.handler(async ({ data }) => {
		try {
			const resolvedAt =
				data.status === ComplaintStatusEnum.RESOLVED ||
				data.status === ComplaintStatusEnum.DISMISSED
					? new Date()
					: undefined;

			await db
				.update(complaints)
				.set({
					status: data.status,
					...(data.adminNote !== undefined
						? { adminNote: data.adminNote }
						: {}),
					...(resolvedAt ? { resolvedAt } : {}),
				})
				.where(eq(complaints.id, data.id));

			return { success: true };
		} catch (error) {
			console.error("Error updating complaint:", error);
			throw error;
		}
	});

/**
 * Server function to get complaints list with stats
 * Supports server-side pagination, search, and status/type filtering
 */
export const getAdminComplaints = createServerFn({ method: "POST" })
	.validator(
		z.object({
			page: z.number().optional().default(1),
			limit: z.number().optional().default(10),
			search: z.string().optional().default(""),
			status: z.enum(ComplaintStatusEnum).optional(),
			type: z.enum(ComplaintTypeEnum).optional(),
		}),
	)
	.handler(async ({ data }) => {
		const page = data?.page || 1;
		const limit = data?.limit || 10;
		const search = data?.search || "";
		const status = data?.status;
		const type = data?.type;
		const offset = (page - 1) * limit;

		try {
			const allComplaints = await db.query.complaints.findMany({
				with: {
					event: true,
				},
				orderBy: [desc(complaints.createdAt)],
			});

			let filteredComplaints = allComplaints;
			if (status) {
				filteredComplaints = filteredComplaints.filter(
					(c) => c.status === status,
				);
			}
			if (type) {
				filteredComplaints = filteredComplaints.filter(
					(c) => c.type === type,
				);
			}
			if (search) {
				const lowerSearch = search.toLowerCase();
				filteredComplaints = filteredComplaints.filter(
					(c) =>
						c.reporterEmail.toLowerCase().includes(lowerSearch) ||
						(c.reporterName &&
							c.reporterName
								.toLowerCase()
								.includes(lowerSearch)) ||
						c.description.toLowerCase().includes(lowerSearch),
				);
			}

			const totalCount = filteredComplaints.length;
			const paginatedComplaints = filteredComplaints.slice(
				offset,
				offset + limit,
			);

			const complaintsData = paginatedComplaints.map((c) => ({
				id: c.id,
				reporterEmail: c.reporterEmail,
				reporterName: c.reporterName || null,
				type: c.type,
				status: c.status,
				entityType: c.entityType,
				entityId: c.entityId || null,
				event: c.event?.name || null,
				eventId: c.event?.id || null,
				description: c.description,
				adminNote: c.adminNote || null,
				resolvedAt: c.resolvedAt
					? c.resolvedAt.toLocaleDateString("fr-FR", {
							day: "numeric",
							month: "short",
							year: "numeric",
						})
					: null,
				ipAddress: c.ipAddress || null,
				createdAt: c.createdAt.toLocaleDateString("fr-FR", {
					day: "numeric",
					month: "short",
					year: "numeric",
					hour: "2-digit",
					minute: "2-digit",
				}),
			}));

			const totalComplaints = allComplaints.length;
			const pendingCount = allComplaints.filter(
				(c) => c.status === ComplaintStatusEnum.PENDING,
			).length;
			const resolvedCount = allComplaints.filter(
				(c) => c.status === ComplaintStatusEnum.RESOLVED,
			).length;
			const dismissedCount = allComplaints.filter(
				(c) => c.status === ComplaintStatusEnum.DISMISSED,
			).length;
			const fraudCount = allComplaints.filter(
				(c) => c.type === ComplaintTypeEnum.FRAUD,
			).length;

			const stats = {
				total: totalComplaints,
				pending: pendingCount,
				resolved: resolvedCount,
				dismissed: dismissedCount,
				fraud: fraudCount,
			};

			return {
				data: complaintsData,
				stats,
				pagination: {
					page,
					limit,
					totalCount,
					totalPages: Math.ceil(totalCount / limit),
				},
			};
		} catch (error) {
			console.error("Error fetching complaints:", error);
			throw error;
		}
	});
