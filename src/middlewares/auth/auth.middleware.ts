import { auth } from "#/lib/auth";
import { redirect } from "@tanstack/react-router";
import { createMiddleware } from "@tanstack/react-start";
import { getEm } from "#/lib/db/";
import { Account } from "#/lib/db/entities/account.entity";

export const userRequiredMiddleware = createMiddleware({
  type: "request",
}).server(async ({ next, request }) => {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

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
