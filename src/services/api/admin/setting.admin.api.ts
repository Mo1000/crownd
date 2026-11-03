import { DEFAULT_EVENT_SETTINGS } from "#/constants/event/event.ts";
import { PlatformSettingsEnum } from "#/enums/settings.enum.ts";
import { db, platformSettings } from "#/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import z from "zod";

/**
 * Server function to update a platform setting by key
 */
export const updatePlatformSetting = createServerFn({ method: "POST" })
	.validator(
		z.object({
			key: z.enum(PlatformSettingsEnum),
			value: z.string(),
		}),
	)
	.handler(async ({ data }) => {
		try {
			const setting = await db.query.platformSettings.findFirst({
				where: eq(platformSettings.key, data.key),
			});

			if (!setting) {
				throw new Error(`Setting "${data.key}" not found`);
			}

			await db
				.update(platformSettings)
				.set({ value: data.value })
				.where(eq(platformSettings.key, data.key));

			return { success: true };
		} catch (error) {
			console.error("Error updating platform setting:", error);
			throw error;
		}
	});

/**
 * Server function to get all platform settings
 * Seeds defaults if settings don't exist yet
 */
export const getPlatformSettings = createServerFn({ method: "GET" }).handler(
	async () => {
		try {
			// Seed missing defaults
			for (const def of DEFAULT_EVENT_SETTINGS) {
				const existing = await db.query.platformSettings.findFirst({
					where: eq(platformSettings.key, def.key),
				});
				if (!existing) {
					await db.insert(platformSettings).values(def);
				}
			}

			const settings = await db.query.platformSettings.findMany({});

			return settings.map((s) => ({
				id: s.id,
				key: s.key,
				value: s.value,
				label: s.label || s.key,
				description: s.description || null,
				valueType: s.valueType,
				isDisabled: s.isDisabled || false,
			}));
		} catch (error) {
			console.error("Error fetching platform settings:", error);
			throw error;
		}
	},
);
