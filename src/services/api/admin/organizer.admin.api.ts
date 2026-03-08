import {createServerFn} from "@tanstack/react-start";
import {getEm, User, Vote} from "#/lib/db";
import {CreditTransactionTypeEnum} from "#/enums/credit.enum.ts";
import z from "zod";
import {OrganizerStatusEnum} from "#/enums/user.enum.ts";

/**
 * Server function to get a single organizer's full details
 * Returns profile, events, credit transactions, and computed stats
 */
export const getAdminOrganizerDetail = createServerFn({method: "POST"})
  .inputValidator(z.object({id: z.string()}))
  .handler(async ({data}) => {
    const em = await getEm();

    const organizer = await em.findOneOrFail(User, data.id, {
      populate: ["events", "creditTransactions"],
    })


    const events = organizer.events.getItems().map((e) => ({
      id: e.id,
      name: e.name,
      slug: e.slug,
      status: e.status,
      creditsCost: e.creditsCost,
      votingOpenAt: new Date(e.votingOpenAt).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      votingCloseAt: new Date(e.votingCloseAt).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      createdAt: e.createdAt.toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    }));


    const creditTransactions = organizer.creditTransactions
      .getItems()
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((t) => ({
        id: t.id,
        type: t.type,
        amount: t.amount,
        creditCount: t.creditCount,
        description: t.description,
        paymentRef: t.paymentRef,
        createdAt: t.createdAt.toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      }));

    const totalCreditsPurchased = creditTransactions
      .filter((t) => t.type === CreditTransactionTypeEnum.PURCHASE)
      .reduce((sum, t) => sum + t.creditCount, 0);

    const totalCreditsSpent = creditTransactions
      .filter((t) => t.type === CreditTransactionTypeEnum.DEDUCTION)
      .reduce((sum, t) => sum + Math.abs(t.creditCount), 0);

    const totalCreditsManual = creditTransactions
      .filter((t) => t.type === CreditTransactionTypeEnum.MANUAL)
      .reduce((sum, t) => sum + t.creditCount, 0);

    // Total votes across all organizer events
    const totalVotes = await em.count(
      Vote,
      {event: {organizer: organizer.id}}
    );

    return {
      id: organizer.id,
      name: organizer.name,
      email: organizer.email,
      status: organizer.status,
      creditBalance: organizer.creditBalance,
      emailVerified: organizer.emailVerified,
      banned: organizer.banned,
      banReason: organizer.banReason,
      registeredAt: organizer.createdAt.toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      stats: {
        totalEvents: events.length,
        activeEvents: events.filter((e) => e.status === "active").length,
        totalVotes,
        totalCreditsPurchased,
        totalCreditsSpent,
        totalCreditsManual,
      },
      events,
      creditTransactions,
    };
  });
/**
 * Server function to update an organizer's status (active / suspended)
 */
export const updateOrganizerStatus = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      id: z.string(),
      status: z.enum([OrganizerStatusEnum.ACTIVE, OrganizerStatusEnum.SUSPENDED]),
    })
  )
  .handler(async ({data}) => {
    const em = await getEm();
    const organizer = await em.findOneOrFail(User, data.id);
    organizer.status = data.status as OrganizerStatusEnum;
    await em.flush();
    return {success: true};
  });
