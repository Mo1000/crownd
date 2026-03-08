import {createServerFn} from "@tanstack/react-start";
import {PlatformSettingsEnum} from "#/enums/settings.enum.ts";
import {getEm, PlatformSetting} from "#/lib/db";
import z from "zod";
import type {PlatformSettingData} from "#/types/entities.ts";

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


// Default settings applied on first load if missing
const DEFAULT_SETTINGS: Array<Pick<PlatformSettingData,"key"|"value"|"label"|"description"|"valueType"|"isDisabled">
> = [
  {
    key: PlatformSettingsEnum.commission_rate,
    value: "10",
    label: "Taux de commission (%)",
    description: "Pourcentage prélevé sur chaque transaction de vote payant",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.credit_price,
    value: "100",
    label: "Prix par crédit (FCFA)",
    description: "Montant en FCFA pour acheter 1 crédit",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.min_credit_pack,
    value: "50",
    label: "Pack minimum (crédits)",
    description: "Nombre minimum de crédits par achat",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.low_credit_alert_threshold,
    value: "15",
    label: "Seuil d'alerte crédit bas",
    description:
      "Envoyer une notification à l'organisateur quand son solde passe sous ce seuil",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.support_email,
    value: "support@crownd.io",
    label: "Email de support",
    description: "Email de contact affiché aux utilisateurs",
    valueType: "string",
  },
  {
    key: PlatformSettingsEnum.platform_name,
    value: "Crownd",
    label: "Nom de la plateforme",
    description: "Nom officiel de la plateforme",
    valueType: "string",
    isDisabled: true,
  },
  {
    key: PlatformSettingsEnum.max_events_per_organizer,
    value: "0",
    label: "Événements max par organisateur",
    description: "0 = illimité (limité uniquement par les crédits)",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.vote_rate_limit_per_minute,
    value: "30",
    label: "Limite de votes par minute (par IP)",
    description: "Nombre maximum de votes acceptés par IP par minute (anti-fraude)",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.event_cost_base,
    value: "10",
    label: "Création d'événement (base)",
    description: "Crédits déduits à chaque création d'événement",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.event_cost_paid_votes,
    value: "5",
    label: "Votes payants activés",
    description: "Crédits supplémentaires si les votes payants sont activés",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.event_cost_jury,
    value: "3",
    label: "Système jury activé",
    description: "Crédits supplémentaires si le système jury est activé",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.event_cost_custom_page,
    value: "2",
    label: "Page personnalisée (logo/couleurs)",
    description: "Crédits supplémentaires pour une page personnalisée",
    valueType: "number",
  },
  {
    key: PlatformSettingsEnum.event_cost_export,
    value: "2",
    label: "Export résultats (Excel/CSV)",
    description: "Crédits supplémentaires pour l'export des résultats",
    valueType: "number",
  },
];

export const getPlatformSettings = createServerFn({method: "GET"}).handler(
  async () => {
    const em = await getEm();

    try {
      // Seed missing defaults
      for (const def of DEFAULT_SETTINGS) {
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
