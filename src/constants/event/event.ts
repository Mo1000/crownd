// Default settings applied on first load if missing
import type {PlatformSettingData} from "#/types/entities.ts";
import {PlatformSettingsEnum} from "#/enums/settings.enum.ts";

export const DEFAULT_EVENT_SETTINGS: Array<
  Pick<PlatformSettingData, "key" | "value"> &
  Partial<Pick<PlatformSettingData, "label" | "description" | "valueType" | "isDisabled">>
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
