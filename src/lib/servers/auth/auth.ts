import { OrganizerStatusEnum } from "#/enums/user.enum";
import { account, db } from "#/lib/db";
import {
	addSessionToContextFromServer,
	userRequiredMiddleware,
} from "#/middlewares/auth/auth.middleware";
import { auth } from "@/lib/auth";
import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { eq } from "drizzle-orm";

export const getUser = createServerFn({ method: "GET" })
	.middleware([userRequiredMiddleware])
	.handler(async ({ context }) => {
		return context.user;
	});

export const getSession = createServerFn({ method: "GET" }).handler(
	async () => {
		const headers = getRequestHeaders();

		return await auth.api.getSession({ headers });
	},
);

export const ensureSession = createServerFn({ method: "POST" })
	.validator((data?: Awaited<ReturnType<typeof getSession>>) => data)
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

		const userAccount = await db.query.account.findFirst({
			where: eq(account.accountId, user.id),
		});

		if (!userAccount?.isActive) {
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
