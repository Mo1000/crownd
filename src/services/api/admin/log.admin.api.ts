import { AuditActionEnum, AuditEntityEnum } from "#/enums/audit.enum.ts";
import { auditLogs, db } from "#/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { desc } from "drizzle-orm";
import z from "zod";

/**
 * Server function to get audit logs list
 * Shows system activity with pagination, search, and filters
 */
export const getAdminAuditLogs = createServerFn({ method: "POST" })
	.validator(
		z.object({
			page: z.number().optional().default(1),
			limit: z.number().optional().default(10),
			search: z.string().optional().default(""),
			action: z.enum(AuditActionEnum).optional(),
			entityType: z.enum(AuditEntityEnum).optional(),
		}),
	)
	.handler(async ({ data }) => {
		const page = data?.page || 1;
		const limit = data?.limit || 10;
		const search = data?.search || "";
		const action = data?.action;
		const entityType = data?.entityType;
		const offset = (page - 1) * limit;

		try {
			const allLogs = await db.query.auditLogs.findMany({
				with: {
					user: true,
				},
				orderBy: [desc(auditLogs.createdAt)],
			});

			let filteredLogs = allLogs;
			if (action) {
				filteredLogs = filteredLogs.filter((l) => l.action === action);
			}
			if (entityType) {
				filteredLogs = filteredLogs.filter(
					(l) => l.entityType === entityType,
				);
			}
			if (search) {
				const lowerSearch = search.toLowerCase();
				filteredLogs = filteredLogs.filter(
					(l) =>
						l.description.toLowerCase().includes(lowerSearch) ||
						(l.user?.name &&
							l.user.name.toLowerCase().includes(lowerSearch)) ||
						(l.user?.email &&
							l.user.email.toLowerCase().includes(lowerSearch)),
				);
			}

			const totalCount = filteredLogs.length;
			const paginatedLogs = filteredLogs.slice(offset, offset + limit);

			const auditLogsData = paginatedLogs.map((log) => ({
				id: log.id,
				user: log.user?.name || "Système",
				userEmail: log.user?.email || "-",
				action: log.action,
				entityType: log.entityType,
				entityId: log.entityId,
				description: log.description,
				ipAddress: log.ipAddress || "-",
				createdAt:
					log.createdAt?.toLocaleDateString("fr-FR", {
						day: "numeric",
						month: "short",
						year: "numeric",
						hour: "2-digit",
						minute: "2-digit",
					}) || "",
			}));

			const totalLogs = allLogs.length;
			const today = new Date();
			today.setHours(0, 0, 0, 0);
			const todayLogs = allLogs.filter(
				(l) => l.createdAt && new Date(l.createdAt) >= today,
			).length;

			const actionCounts: Record<string, number> = {};
			for (const actionType of Object.values(AuditActionEnum)) {
				actionCounts[actionType] = allLogs.filter(
					(l) => l.action === actionType,
				).length;
			}

			const stats = {
				total: totalLogs,
				today: todayLogs,
				actionCounts,
			};

			return {
				data: auditLogsData,
				stats,
				pagination: {
					page,
					limit,
					totalCount,
					totalPages: Math.ceil(totalCount / limit),
				},
			};
		} catch (error) {
			console.error("Error fetching audit logs:", error);
			throw error;
		}
	});
