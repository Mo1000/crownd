import { createServerFn } from "@tanstack/react-start";
import { userRequiredMiddleware } from "#/middlewares/auth/auth.middleware";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { auth } from "@/lib/auth";
export const getUser = createServerFn({ method: "GET" })
  .middleware([userRequiredMiddleware])
  .handler(async ({ context }) => {
    return context.user;
  });

export const getSession = createServerFn({ method: "GET" }).handler(
  async () => {
    const headers = getRequestHeaders();
    const session = await auth.api.getSession({ headers });

    return session;
  },
);

export const ensureSession = createServerFn({ method: "GET" }).handler(
  async () => {
    const headers = getRequestHeaders();
    const session = await auth.api.getSession({ headers });

    if (!session) {
      throw new Error("Unauthorized");
    }

    return session;
  },
);
