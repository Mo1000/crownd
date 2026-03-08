import {createServerFn} from "@tanstack/react-start";
import {VoteTypeEnum} from "#/enums/user.enum.ts";
import {getEm, Vote} from "#/lib/db";
import z from "zod";

/**
 * Server function to get votes list with stats
 * Supports server-side pagination, search, and filtering
 */
export const getAdminVotes = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
      type: z.enum(VoteTypeEnum).optional().default(VoteTypeEnum.ALL),
    })
  )
  .handler(async ({data}) => {
    const em = await getEm();

    // Parse and validate input with defaults
    const page = data?.page || 1;
    const limit = data?.limit || 10;
    const search = data?.search || "";
    const type = data?.type || "all";

    try {
      // Build filter conditions
      const where: Record<string, any> = {};

      // Filter by vote type (free/paid)
      if (type === VoteTypeEnum.FREE) {
        where.isPaid = false;
      } else if (type === VoteTypeEnum.PAID) {
        where.isPaid = true;
      }

      // Filter by search (nominee name or event name)
      if (search) {
        where.$or = [
          {nominee: {name: {$ilike: `%${search}%`}}},
          {event: {name: {$ilike: `%${search}%`}}},
          {voterEmail: {$ilike: `%${search}%`}},
        ];
      }

      // Calculate pagination
      const offset = (page - 1) * limit;

      // Get votes with count (server-side pagination)
      const [votes, totalCount] = await em.findAndCount(Vote, where, {
        populate: ["nominee", "category", "event", "transaction"],
        orderBy: {createdAt: "DESC"},
        limit,
        offset,
      });

      const votesData = votes.map((vote) => ({
        id: vote.id,
        nominee: vote.nominee.name,
        nomineePhoto: vote.nominee.photoUrl,
        category: vote.category.name,
        event: vote.event.name,
        eventSlug: vote.event.slug,
        voteCount: vote.voteCount,
        isPaid: vote.isPaid,
        voterEmail: vote.voterEmail,
        voterPhone: vote.voterPhone,
        totalAmount: vote.transaction?.totalAmount || 0,
        votedAt: vote.createdAt.toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      }));

      // Calculate total stats (across all votes, not just current page)
      const allFreeCount = await em.count(Vote, {isPaid: false});
      const allPaidCount = await em.count(Vote, {isPaid: true});
      const allTotalCount = await em.count(Vote);

      // Calculate total revenue from paid votes
      const paidVotes = await em.find(
        Vote,
        {isPaid: true},
        {
          populate: ["transaction"],
        }
      );
      const totalRevenue = paidVotes.reduce(
        (sum, v) => sum + (v.transaction?.totalAmount || 0),
        0
      );

      const stats = {
        total: allTotalCount,
        free: allFreeCount,
        paid: allPaidCount,
        revenue: totalRevenue,
      };

      return {
        data: votesData,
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
