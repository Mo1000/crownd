import { createServerFn } from "@tanstack/react-start";
import { userRequiredMiddleware } from "#/middlewares/auth/auth.middleware";

export const getUser = createServerFn({ method: "GET" })
  .middleware([userRequiredMiddleware])
  .handler(async ({ context }) => {
    return context.user;
  });
