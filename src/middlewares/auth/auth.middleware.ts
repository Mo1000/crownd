import { UserRole } from "#/enums/user.enum";
import { auth } from "#/lib/auth";
import { redirect } from "@tanstack/react-router";
import { createMiddleware } from "@tanstack/react-start";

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

  if (user.role === UserRole.ADMIN) {
    return redirect({ to: "/admin/dashboard" });
  }

  if (user.role !== UserRole.ORGANIZER) {
    throw redirect({ to: "/organizer/dashboard" });
  }

  // if (!user.isActive) {
  // 	throw redirect({ to: "/account-suspended" });
  // }

  return next({ context: { user } });
});
