import {createServerFn} from "@tanstack/react-start";
import {addSessionToContextFromServer, userRequiredMiddleware,} from "#/middlewares/auth/auth.middleware";
import {getRequestHeaders} from "@tanstack/react-start/server";
import {auth} from "@/lib/auth";
import {redirect} from "@tanstack/react-router";
import {Account, getEm} from "#/lib/db";
import {OrganizerStatusEnum} from "#/enums/user.enum";

export const getUser = createServerFn({ method: "GET" })
  .middleware([userRequiredMiddleware])
  .handler(async ({ context }) => {
    return context.user;
  });

export const getSession = createServerFn({ method: "GET" }).handler(
  async () => {
    const headers = getRequestHeaders();

    return await auth.api.getSession({headers});
  },
);

export const ensureSession = createServerFn({ method: "POST" })
  .inputValidator((data?: Awaited<ReturnType<typeof getSession>>) => data)
  .handler(async ({ data }) => {
    const session = data || (await getSession());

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
    console.log(user,"amos")
    if (!account?.isActive) {
      const status = (user as any).status as string | undefined;

      if (status === OrganizerStatusEnum.SUSPENDED) {
        throw redirect({ to: "/account-suspended" });
      }
      throw redirect({ to: "/account-pending" });
    }

    return session;
  });

export const getSessionFromServer = createServerFn({ method: "GET" })
  .middleware([addSessionToContextFromServer])
  .handler(async ({ context }) => {
    return context.session;
  });
