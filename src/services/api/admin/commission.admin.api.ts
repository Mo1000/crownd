import {createServerFn} from "@tanstack/react-start";
import {getEm, VoteTransaction} from "#/lib/db";
import z from "zod";

/**
 * Server function to get commissions list with stats
 * Shows vote transactions with commission breakdown
 */
export const getAdminCommissions = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
    })
  )
  .handler(async ({data}) => {
    const em = await getEm();

    // Parse and validate input with defaults
    const page = data?.page || 1;
    const limit = data?.limit || 10;
    const search = data?.search || "";

    try {
      // Build filter conditions for votes with organizers
      const where: Record<string, any> = {};

      if (search) {
        where.event = {
          $or: [
            {name: {$ilike: `%${search}%`}},
            {organizer: {name: {$ilike: `%${search}%`}}},
          ],
        };
      }

      // Calculate pagination
      const offset = (page - 1) * limit;

      // Get vote transactions with pagination
      const [voteTransactions, totalCount] = await em.findAndCount(
        VoteTransaction,
        where,
        {
          populate: ["event", "event.organizer"],
          orderBy: {createdAt: "DESC"},
          limit,
          offset,
        }
      );

      const commissionsData = voteTransactions.map((transaction) => ({
        id: transaction.id,
        event: transaction.event.name,
        organizer: transaction.event.organizer.name,
        organizerEmail: transaction.event.organizer.email,
        voteCount: transaction.voteCount,
        totalAmount: transaction.totalAmount,
        crowndCommission: transaction.crowndCommission,
        netAmount: transaction.netAmount,
        commissionRate: transaction.totalAmount
          ? (
            (transaction.crowndCommission / transaction.totalAmount) *
            100
          ).toFixed(1)
          : "0.0",
        createdAt:
          transaction.createdAt?.toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }) || "",
      }));

      // Calculate total stats
      const allVoteTransactions = await em.find(VoteTransaction, {});

      const totalCommission = allVoteTransactions.reduce(
        (sum, t) => sum + (t.crowndCommission || 0),
        0
      );
      const totalRevenue = allVoteTransactions.reduce(
        (sum, t) => sum + (t.totalAmount || 0),
        0
      );
      const totalNet = allVoteTransactions.reduce(
        (sum, t) => sum + (t.netAmount || 0),
        0
      );
      const totalVotes = allVoteTransactions.reduce(
        (sum, t) => sum + (t.voteCount || 0),
        0
      );

      // Calculate average commission rate
      const avgCommissionRate =
        totalRevenue > 0
          ? ((totalCommission / totalRevenue) * 100).toFixed(1)
          : "0.0";

      const stats = {
        totalTransactions: allVoteTransactions.length,
        totalCommission,
        totalRevenue,
        totalNet,
        totalVotes,
        avgCommissionRate: `${avgCommissionRate}%`,
      };

      return {
        data: commissionsData,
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
