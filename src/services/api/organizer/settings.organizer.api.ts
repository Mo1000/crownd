import { createServerFn } from "@tanstack/react-start";
import { getEm, User } from "#/lib/db";
import { ensureSession } from "#/lib/servers/auth/auth";
import z from "zod";

export const getOrganizerProfile = createServerFn({ method: "GET" }).handler(async () => {
	const { user } = await ensureSession();
	const em = await getEm();
	const organizer = await em.findOneOrFail(User, { id: user.id });
	return {
		id: organizer.id,
		name: organizer.name,
		email: organizer.email,
		emailVerified: organizer.emailVerified,
		creditBalance: organizer.creditBalance,
		status: organizer.status,
		createdAt: organizer.createdAt.toISOString(),
	};
});

export const updateOrganizerProfile = createServerFn({ method: "POST" })
	.inputValidator(
		z.object({
			name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
		}),
	)
	.handler(async ({ data }) => {
		const { user } = await ensureSession();
		const em = await getEm();
		const organizer = await em.findOneOrFail(User, { id: user.id });
		organizer.name = data.name.trim();
		await em.flush();
		return { success: true };
	});
