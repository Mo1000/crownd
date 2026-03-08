import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
	Settings,
	Percent,
	CreditCard,
	Bell,
	Mail,
	Shield,
	Globe,
	Save,
	RotateCcw,
} from "lucide-react";
import {
	usePlatformSettings,
	useUpdatePlatformSetting,
} from "#/services/hook/queries/admin.service";
import { ErrorState, LoadingState } from "#/components/states";
import {PlatformSettingsEnum} from "#/enums/settings.enum.ts";
import type {PlatformSettingData} from "#/types/entities.ts";

export const Route = createFileRoute("/_authed/admin/settings")({
	component: SettingsPage,
});

const SECTION_CONFIG = [
	{
		id: "finances",
		label: "Finances",
		icon: Percent,
		color: "text-crownd-green",
		bgColor: "bg-crownd-green-dim",
		keys: [
      PlatformSettingsEnum.commission_rate,
      PlatformSettingsEnum.credit_price,
      PlatformSettingsEnum.min_credit_pack,
		],
	},
	{
		id: "alerts",
		label: "Alertes",
		icon: Bell,
		color: "text-crownd-amber",
		bgColor: "bg-crownd-amber-dim",
		keys: [
    PlatformSettingsEnum.low_credit_alert_threshold,],
	},
	{
		id: "platform",
		label: "Plateforme",
		icon: Globe,
		color: "text-crownd-blue",
		bgColor: "bg-crownd-blue-dim",
		keys: [
      PlatformSettingsEnum.platform_name,PlatformSettingsEnum.support_email,PlatformSettingsEnum.max_events_per_organizer,
    ],
	},
	{
		id: "security",
		label: "Sécurité",
		icon: Shield,
		color: "text-crownd-purple",
		bgColor: "bg-crownd-purple-dim",
		keys: [PlatformSettingsEnum.vote_rate_limit_per_minute],
	},
];



function SettingField({
	setting,
	onSave,
	isSaving,
}: {
	setting: PlatformSettingData;
	onSave: (key: PlatformSettingsEnum, value: string) => void;
	isSaving: boolean;
}) {
	const [localValue, setLocalValue] = useState(setting.value);
	const isDirty = localValue !== setting.value;

	const handleReset = () => setLocalValue(setting.value);

	return (
		<div className="flex flex-col sm:flex-row sm:items-center gap-3 py-4 border-b border-divider last:border-0">
			<div className="flex-1 min-w-0">
				<div className="text-sm font-medium text-content">{setting.label}</div>
				{setting.description && (
					<div className="text-[11px] text-content-secondary mt-0.5">
						{setting.description}
					</div>
				)}
			</div>
			<div className="flex items-center gap-2 shrink-0">
				{setting.valueType === "boolean" ? (
					<button
						type="button"
						onClick={() => {
							const next = localValue === "true" ? "false" : "true";
							setLocalValue(next);
							onSave(setting.key, next);
						}}
						className={`relative w-10 h-5.5 rounded-full transition-colors ${
							localValue === "true"
								? "bg-crownd-blue"
								: "bg-content-subtle"
						}`}
					>
						<span
							className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 bg-white rounded-full shadow transition-transform ${
								localValue === "true" ? "translate-x-4.5" : ""
							}`}
						/>
					</button>
				) : (
					<input
						type={setting.valueType === "number" ? "number" : "text"}
						value={localValue}
						onChange={(e) => setLocalValue(e.target.value)}
						min={setting.valueType === "number" ? "0" : undefined}
            disabled={setting.isDisabled}
						className="w-36 px-3 py-2 rounded-lg border border-divider bg-surface text-content text-sm text-right focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors"
					/>
				)}
				{isDirty && setting.valueType !== "boolean" && (
					<>
						<button
							type="button"
							onClick={handleReset}
							className="p-2 rounded-lg border border-divider bg-surface text-content-secondary hover:text-content hover:bg-surface-alt transition-colors"
							title="Annuler"
						>
							<RotateCcw className="w-3.5 h-3.5" />
						</button>
						<button
							type="button"
							onClick={() => onSave(setting.key, localValue)}
							disabled={isSaving}
							className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-crownd-blue text-white text-xs font-medium hover:bg-crownd-blue-dark transition-colors disabled:opacity-50"
						>
							<Save className="w-3.5 h-3.5" />
							Sauvegarder
						</button>
					</>
				)}
			</div>
		</div>
	);
}

function SettingsPage() {
	const { data: settings, isLoading, error } = usePlatformSettings();
	const updateSetting = useUpdatePlatformSetting();


	if (isLoading) return <LoadingState />;
	if (error) return <ErrorState />;

	const settingsByKey = Object.fromEntries(
		(settings || []).map((s) => [s.key, s])
	);

	const handleSave = (key: PlatformSettingsEnum, value: string) => {
		updateSetting.mutate({ key, value });
	};

	const getSectionIcon = (SectionIcon: React.ElementType, color: string, bg: string) => (
		<div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
			<SectionIcon className={`w-4 h-4 ${color}`} />
		</div>
	);

	return (
		<div className="flex flex-col h-full">
			{/* Topbar */}
			<div className="shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-divider bg-surface">
				<div className="flex flex-col gap-0.5">
					<h1 className="text-sm md:text-base font-bold text-content">
						Configuration
					</h1>
					<p className="text-[10px] md:text-[11px] text-content-subtle hidden sm:block">
						Paramètres globaux de la plateforme Crownd
					</p>
				</div>
				<div className="flex items-center gap-2 px-3 py-1.5 bg-crownd-purple-dim border border-crownd-purple/25 rounded-lg">
					<Settings className="w-3.5 h-3.5 text-crownd-purple" />
					<span className="text-xs font-semibold text-crownd-purple hidden sm:block">
						Super Admin
					</span>
				</div>
			</div>

			{/* Content */}
			<div className="flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7">
				<div className="max-w-3xl space-y-6">
					{SECTION_CONFIG.map((section) => {
						const SectionIcon = section.icon;
						const sectionSettings = section.keys
							.map((k) => settingsByKey[k])
							.filter(Boolean);

						if (sectionSettings.length === 0) return null;

						return (
							<div
								key={section.id}
								className="rounded-[10px] border border-divider bg-surface shadow-sm overflow-hidden"
							>
								{/* Section header */}
								<div className="flex items-center gap-3 px-5 py-4 border-b border-divider bg-surface-alt">
									{getSectionIcon(SectionIcon, section.color, section.bgColor)}
									<div>
										<div className="text-sm font-bold text-content">
											{section.label}
										</div>
										<div className="text-[10px] text-content-subtle">
											{sectionSettings.length} paramètre
											{sectionSettings.length > 1 ? "s" : ""}
										</div>
									</div>
								</div>

								{/* Settings fields */}
								<div className="px-5">
									{sectionSettings.map((setting) => (
										<SettingField
											key={setting.key}
											setting={setting as PlatformSettingData}
											onSave={handleSave}
											isSaving={updateSetting.isPending}
										/>
									))}
								</div>
							</div>
						);
					})}

					{/* Info block */}
					<div className="flex items-start gap-3 p-4 rounded-[10px] bg-crownd-blue-dim border border-crownd-blue-border">
						<Mail className="w-4 h-4 text-crownd-blue shrink-0 mt-0.5" />
						<div className="text-[11px] text-content-secondary leading-relaxed">
							Les modifications sont appliquées immédiatement sur la plateforme.
							Les changements de taux de commission s'appliquent aux nouvelles
							transactions uniquement — les transactions existantes ne sont pas
							affectées.
						</div>
					</div>

					{/* Credit pack info */}
					<div className="rounded-[10px] border border-divider bg-surface shadow-sm p-5">
						<div className="flex items-center gap-3 mb-4">
							<div className="w-8 h-8 rounded-lg bg-crownd-amber-dim flex items-center justify-center">
								<CreditCard className="w-4 h-4 text-crownd-amber" />
							</div>
							<div>
								<div className="text-sm font-bold text-content">
									Exemple de pack calculé
								</div>
								<div className="text-[10px] text-content-subtle">
									Basé sur les paramètres actuels
								</div>
							</div>
						</div>
						{(() => {
							const pricePerCredit = Number(
								settingsByKey[PlatformSettingsEnum.credit_price]?.value || 100
							);
							const minPack = Number(
								settingsByKey[PlatformSettingsEnum.min_credit_pack]?.value || 50
							);
							const commissionRate = Number(
								settingsByKey[PlatformSettingsEnum.commission_rate]?.value || 10
							);

							return (
								<div className="grid grid-cols-3 gap-4">
									<div className="text-center p-3 rounded-lg bg-surface-alt">
										<div className="text-lg font-extrabold text-content">
											{minPack}
										</div>
										<div className="text-[10px] text-content-secondary mt-0.5">
											crédits min.
										</div>
									</div>
									<div className="text-center p-3 rounded-lg bg-surface-alt">
										<div className="text-lg font-extrabold text-crownd-amber">
											{new Intl.NumberFormat("fr-FR").format(
												pricePerCredit * minPack
											)}{" "}
											FCFA
										</div>
										<div className="text-[10px] text-content-secondary mt-0.5">
											prix pack min.
										</div>
									</div>
									<div className="text-center p-3 rounded-lg bg-surface-alt">
										<div className="text-lg font-extrabold text-crownd-green">
											{commissionRate}%
										</div>
										<div className="text-[10px] text-content-secondary mt-0.5">
											commission
										</div>
									</div>
								</div>
							);
						})()}
					</div>
				</div>
			</div>
		</div>
	);
}
