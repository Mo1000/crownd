import {createServerFn} from "@tanstack/react-start";
import {ComplaintStatusEnum, ComplaintTypeEnum} from "#/enums/complaint.enum.ts";
import {Complaint, getEm} from "#/lib/db";
import z from "zod";

/**
 * Server function to update complaint status
 */
export const updateComplaintStatus = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      id: z.string(),
      status: z.enum(ComplaintStatusEnum),
      adminNote: z.string().optional(),
    })
  )
  .handler(async ({data}) => {
    const em = await getEm();

    try {
      const complaint = await em.findOneOrFail(Complaint, data.id);

      complaint.status = data.status;

      if (data.adminNote !== undefined) {
        complaint.adminNote = data.adminNote;
      }

      if (
        data.status === ComplaintStatusEnum.RESOLVED ||
        data.status === ComplaintStatusEnum.DISMISSED
      ) {
        complaint.resolvedAt = new Date();
      }

      await em.flush();

      return {success: true};
    } catch (error) {
      console.error("Error updating complaint:", error);
      throw error;
    }
  });
/**
 * Server function to get complaints list with stats
 * Supports server-side pagination, search, and status/type filtering
 */
export const getAdminComplaints = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
      status: z.enum(ComplaintStatusEnum).optional(),
      type: z.enum(ComplaintTypeEnum).optional(),
    })
  )
  .handler(async ({data}) => {
    const em = await getEm();

    const page = data?.page || 1;
    const limit = data?.limit || 10;
    const search = data?.search || "";
    const status = data?.status;
    const type = data?.type;

    try {
      const where: Record<string, any> = {};

      if (status) {
        where.status = status;
      }

      if (type) {
        where.type = type;
      }

      if (search) {
        where.$or = [
          {reporterEmail: {$ilike: `%${search}%`}},
          {reporterName: {$ilike: `%${search}%`}},
          {description: {$ilike: `%${search}%`}},
        ];
      }

      const offset = (page - 1) * limit;

      const [complaints, totalCount] = await em.findAndCount(
        Complaint,
        where,
        {
          populate: ["event"],
          orderBy: {createdAt: "DESC"},
          limit,
          offset,
        }
      );

      const complaintsData = complaints.map((c) => ({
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

      const totalComplaints = await em.count(Complaint);
      const pendingCount = await em.count(Complaint, {
        status: ComplaintStatusEnum.PENDING,
      });
      const resolvedCount = await em.count(Complaint, {
        status: ComplaintStatusEnum.RESOLVED,
      });
      const dismissedCount = await em.count(Complaint, {
        status: ComplaintStatusEnum.DISMISSED,
      });
      const fraudCount = await em.count(Complaint, {
        type: ComplaintTypeEnum.FRAUD,
      });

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
