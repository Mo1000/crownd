import { redirect } from "@tanstack/react-router";
import { createMiddleware } from "@tanstack/react-start";
import { getEm } from "#/lib/db/";
import { Account } from "#/lib/db/entities/account.entity";
import { getSession } from "#/lib/servers/auth/auth";

export const userRequiredMiddleware = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  const session = await getSession();

  if (!session) {
    throw redirect({
      to: "/auth/login",
    });
  }

  const user = session.user;

  if (!user) {
    throw redirect({ to: "/auth/login" });
  }

  const em = await getEm();
  const account = await em.findOne(Account, {
    accountId: user.id,
  });
  if (!account?.isActive) {
    throw redirect({ to: "/account-suspended" });
  }

  return next({ context: { user } });
});

export const addSessionToContextFromServer = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  const session = await getSession();

  return next({ context: { session } });
});

export const retrieveSessionFromClient = createMiddleware({
  type: "function",
})
  .middleware([addSessionToContextFromServer])
  .client(async ({ next }) => {
    const result = await next();

    return result;
  });
