import {createServerFn} from "@tanstack/react-start";
import {CreditPack, CreditTransaction, getEm, User} from "#/lib/db";
import z from "zod";
import {CreditTransactionTypeEnum} from "#/enums/credit.enum.ts";

/**
 * Server function to create a credit pack
 */
export const createCreditPack = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      name: z.string().min(1),
      creditCount: z.number().min(1),
      price: z.number().min(0),
      isActive: z.boolean().optional().default(true),
    })
  )
  .handler(async ({data}) => {
    const em = await getEm();

    try {
      const maxOrder = await em.count(CreditPack);
      const pack = em.create(CreditPack, {
        name: data.name,
        creditCount: data.creditCount,
        price: data.price,
        isActive: data.isActive ?? true,
        order: maxOrder,
      });
      em.persist(pack);
      await em.flush();

      return {success: true, id: pack.id};
    } catch (error) {
      console.error("Error creating credit pack:", error);
      throw error;
    }
  });
/**
 * Server function to update a credit pack
 */
export const updateCreditPack = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      id: z.string(),
      name: z.string().min(1).optional(),
      creditCount: z.number().min(1).optional(),
      price: z.number().min(0).optional(),
      isActive: z.boolean().optional(),
    })
  )
  .handler(async ({data}) => {
    const em = await getEm();

    try {
      const pack = await em.findOneOrFail(CreditPack, data.id);

      if (data.name !== undefined) pack.name = data.name;
      if (data.creditCount !== undefined) pack.creditCount = data.creditCount;
      if (data.price !== undefined) pack.price = data.price;
      if (data.isActive !== undefined) pack.isActive = data.isActive;

      await em.flush();

      return {success: true};
    } catch (error) {
      console.error("Error updating credit pack:", error);
      throw error;
    }
  });
/**
 * Server function to delete a credit pack
 */
export const deleteCreditPack = createServerFn({method: "POST"})
  .inputValidator(z.object({id: z.string()}))
  .handler(async ({data}) => {
    const em = await getEm();

    try {
      const pack = await em.findOneOrFail(CreditPack, data.id);
      const res = await em.nativeDelete(CreditPack, {
        id: pack.id,
      });

      if (res === 1)
        return {success: true};
      else
        return {success: false};
    } catch (error) {
      console.error("Error deleting credit pack:", error);
      throw error;
    }
  });



/**
 * Server function to get all credit packs
 */

const DEFAULT_CREDIT_PACKS = [
  { name: "Starter", creditCount: 50, price: 5000, order: 0 },
  { name: "Standard", creditCount: 120, price: 10000, order: 1 },
  { name: "Premium", creditCount: 300, price: 22000, order: 2 },
  { name: "Enterprise", creditCount: 700, price: 45000, order: 3 },
];


export const getCreditPacks = createServerFn({method: "GET"}).handler(
  async () => {
    const em = await getEm();

    try {
      // Seed defaults if none exist
      const count = await em.count(CreditPack);
      if (count === 0) {
        for (const pack of DEFAULT_CREDIT_PACKS) {
          const packMapped = {...pack, isActive: true}
          em.persist(em.create(CreditPack, packMapped));
        }
        await em.flush();
      }

      const packs = await em.find(CreditPack, {}, {orderBy: {order: "ASC"}});

      return packs.map((p) => ({
        id: p.id,
        name: p.name,
        creditCount: p.creditCount,
        price: p.price,
        isActive: p.isActive,
        order: p.order,
        pricePerCredit: p.creditCount > 0 ? Math.round(p.price / p.creditCount) : 0,
      }));
    } catch (error) {
      console.error("Error fetching credit packs:", error);
      throw error;
    }
  }
);
/**
 * Server function to get credits list with stats
 * Supports server-side pagination, search, and type filtering
 */
export const getAdminCredits = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      page: z.number().optional().default(1),
      limit: z.number().optional().default(10),
      search: z.string().optional().default(""),
      type: z
        .enum(CreditTransactionTypeEnum)
        .optional()
        .default(CreditTransactionTypeEnum.ALL),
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

      // Filter by transaction type
      if (type && type !== CreditTransactionTypeEnum.ALL) {
        where.type = type;
      }

      // Filter by search (organizer name or email)
      if (search) {
        where.organizer = {
          $or: [
            {name: {$ilike: `%${search}%`}},
            {email: {$ilike: `%${search}%`}},
          ],
        };
      }

      // Calculate pagination
      const offset = (page - 1) * limit;

      // Get credits with count (server-side pagination)
      const [credits, totalCount] = await em.findAndCount(
        CreditTransaction,
        where,
        {
          populate: ["organizer"],
          orderBy: {createdAt: "DESC"},
          limit,
          offset,
        }
      );

      const creditsData = credits.map((credit) => ({
        id: credit.id,
        organizer: credit.organizer.name,
        organizerEmail: credit.organizer.email,
        amount: credit.amount,
        creditCount: credit.creditCount,
        type: credit.type,
        description: credit.description,
        paymentRef: credit.paymentRef,
        createdAt: credit.createdAt.toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      }));

      // Calculate total stats (across all credits, not just current page)
      const allPurchaseCount = await em.count(CreditTransaction, {
        type: CreditTransactionTypeEnum.PURCHASE,
      });
      const allDeductionCount = await em.count(CreditTransaction, {
        type: CreditTransactionTypeEnum.DEDUCTION,
      });
      const allManualCount = await em.count(CreditTransaction, {
        type: CreditTransactionTypeEnum.MANUAL,
      });
      const allTotalCount = await em.count(CreditTransaction);

      // Calculate total credits sold
      const purchaseTransactions = await em.find(CreditTransaction, {
        type: CreditTransactionTypeEnum.PURCHASE,
      });
      const totalSold = purchaseTransactions.reduce(
        (sum, t) => sum + (t.creditCount || 0),
        0
      );

      // Calculate total credits deducted
      const deductionTransactions = await em.find(CreditTransaction, {
        type: CreditTransactionTypeEnum.DEDUCTION,
      });
      const totalDeducted = deductionTransactions.reduce(
        (sum, t) => sum + (t.creditCount || 0),
        0
      );

      // Calculate total revenue
      const totalRevenue = purchaseTransactions.reduce(
        (sum, t) => sum + (t.amount || 0),
        0
      );

      const stats = {
        total: allTotalCount,
        purchase: allPurchaseCount,
        deduction: allDeductionCount,
        manual: allManualCount,
        totalSold,
        totalDeducted,
        totalRevenue,
      };

      return {
        data: creditsData,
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
/**
 * Server function to manually add credits to an organizer
 */
export const addCreditsToOrganizer = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      id: z.string(),
      creditCount: z.number().min(1),
      description: z.string().optional(),
    })
  )
  .handler(async ({data}) => {
    const em = await getEm();
    const organizer = await em.findOneOrFail(User, data.id);

    organizer.creditBalance += data.creditCount;

    const tx = em.create(CreditTransaction, {
      organizer,
      amount: 0,
      creditCount: data.creditCount,
      type: CreditTransactionTypeEnum.MANUAL,
      description: data.description || `Attribution manuelle: ${data.creditCount} crédits`,
    });

    em.persist(tx);
    await em.flush();
    return {success: true, newBalance: organizer.creditBalance};
  });
