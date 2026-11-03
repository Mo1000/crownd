import { db, users } from "#/lib/db";
import { ensureSession } from "#/lib/servers/auth/auth";
import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import z from "zod";

export const getOrganizerProfile = createServerFn({ method: "GET" }).handler(
	async () => {
		const { user } = await ensureSession();
		const organizer = await db.query.users.findFirst({
			where: eq(users.id, user.id),
		});
		if (!organizer) throw new Error("Organizer not found");

		return {
			id: organizer.id,
			name: organizer.name,
			email: organizer.email,
			emailVerified: organizer.emailVerified,
			creditBalance: organizer.creditBalance,
			status: organizer.status,
			createdAt: organizer.createdAt.toISOString(),
		};
	},
);

export const updateOrganizerProfile = createServerFn({ method: "POST" })
	.validator(
		z.object({
			name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
		}),
	)
	.handler(async ({ data }) => {
		const { user } = await ensureSession();
		await db
			.update(users)
			.set({ name: data.name.trim() })
			.where(eq(users.id, user.id));

		return { success: true };
	});
