import {createServerFn} from "@tanstack/react-start";
import {PlatformSettingsEnum} from "#/enums/settings.enum.ts";
import {getEm, PlatformSetting} from "#/lib/db";
import z from "zod";
import {DEFAULT_EVENT_SETTINGS} from "#/constants/event/event.ts";

/**
 * Server function to update a platform setting by key
 */
export const updatePlatformSetting = createServerFn({method: "POST"})
  .inputValidator(
    z.object({
      key: z.enum(PlatformSettingsEnum),
      value: z.string(),
    })
  )
  .handler(async ({data}) => {
    const em = await getEm();

    try {
      const setting = await em.findOne(PlatformSetting, {key: data.key});

      if (!setting) {
        throw new Error(`Setting "${data.key}" not found`);
      }

      setting.value = data.value;
      await em.flush();

      return {success: true};
    } catch (error) {
      console.error("Error updating platform setting:", error);
      throw error;
    }
  });
/**
 * Server function to get all platform settings
 * Seeds defaults if settings don't exist yet
 */




export const getPlatformSettings = createServerFn({method: "GET"}).handler(
  async () => {
    const em = await getEm();

    try {
      // Seed missing defaults
      for (const def of DEFAULT_EVENT_SETTINGS) {
        const existing = await em.findOne(PlatformSetting, {key: def.key});
        if (!existing) {
          const setting = em.create(PlatformSetting, def);
          em.persist(setting);
        }
      }
      await em.flush();

      const settings = await em.find(PlatformSetting, {});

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
  }
);
