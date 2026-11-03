import { OrganizerStatusEnum } from "#/enums/user.enum.ts";
import { db, users } from "#/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { z } from "zod";

export const afterVerificationEmail = createServerFn({ method: "POST" })
	.validator(
		z.object({
			userId: z.string(),
		}),
	)
	.handler(async ({ data }) => {
		const { userId } = data;

		await db
			.update(users)
			.set({ status: OrganizerStatusEnum.ACTIVE })
			.where(eq(users.id, userId));

		return {
			success: true,
		};
	});
