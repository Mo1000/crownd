import {createServerFn} from "@tanstack/react-start";
import {AuditActionEnum, AuditEntityEnum} from "#/enums/audit.enum.ts";
import {AuditLog, getEm} from "#/lib/db";
import z from "zod";

/**
 * Server function to get audit logs list
 * Shows system activity with pagination, search, and filters
 */
export const getAdminAuditLogs = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
      action: z.enum(AuditActionEnum).optional(),
      entityType: z.enum(AuditEntityEnum).optional(),
    })
  )
  .handler(async ({data}) => {
    const em = await getEm();

    // Parse and validate input with defaults
    const page = data?.page || 1;
    const limit = data?.limit || 10;
    const search = data?.search || "";
    const action = data?.action;
    const entityType = data?.entityType;

    try {
      // Build filter conditions
      const where: Record<string, any> = {};

      if (search) {
        where.$or = [
          {description: {$ilike: `%${search}%`}},
          {user: {name: {$ilike: `%${search}%`}}},
          {user: {email: {$ilike: `%${search}%`}}},
        ];
      }

      if (action) {
        where.action = action;
      }

      if (entityType) {
        where.entityType = entityType;
      }

      // Calculate pagination
      const offset = (page - 1) * limit;

      // Get audit logs with pagination
      const [auditLogs, totalCount] = await em.findAndCount(AuditLog, where, {
        populate: ["user"],
        orderBy: {createdAt: "DESC"},
        limit,
        offset,
      });

      const auditLogsData = auditLogs.map((log) => ({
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

      // Calculate stats
      const totalLogs = await em.count(AuditLog);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayLogs = await em.count(AuditLog, {
        createdAt: {$gte: today},
      });

      // Get counts by action type
      const actionCounts: Record<string, number> = {};
      for (const actionType of Object.values(AuditActionEnum)) {
        actionCounts[actionType] = await em.count(AuditLog, {
          action: actionType,
        });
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
