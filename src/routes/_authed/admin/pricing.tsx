import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
	CreditCard,
	Plus,
	Pencil,
	Trash2,
	Check,
	X,
	Zap,
	Package,
	ToggleLeft,
	ToggleRight,
	Save,
	RotateCcw,
} from "lucide-react";
import {
  useCreateCreditPack,
  useUpdateCreditPack,
  useDeleteCreditPack,
  usePlatformSettings,
  useUpdatePlatformSetting, useCreditPacks,
} from "#/services/hook/queries/admin.service";
import { ErrorState, LoadingState } from "#/components/states";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/_authed/admin/pricing")({
	component: PricingPage,
});

const EVENT_COST_KEYS = [
	"event_cost_base",
	"event_cost_paid_votes",
	"event_cost_jury",
	"event_cost_custom_page",
	"event_cost_export",
];

const EVENT_COST_COLORS: Record<string, string> = {
	event_cost_base: "text-crownd-blue",
	event_cost_paid_votes: "text-crownd-amber",
	event_cost_jury: "text-crownd-purple",
	event_cost_custom_page: "text-crownd-green",
	event_cost_export: "text-crownd-green",
};

type Pack = {
	id: string;
	name: string;
	creditCount: number;
	price: number;
	isActive: boolean;
	order: number;
	pricePerCredit: number;
};

type PackFormData = {
	name: string;
	creditCount: string;
	price: string;
};

const emptyForm: PackFormData = { name: "", creditCount: "", price: "" };

function CostField({
	label,
	description,
	value,
	colorClass,
	onSave,
	isSaving,
}: {
	label: string;
	description: string | null;
	value: string;
	colorClass: string;
	onSave: (value: string) => void;
	isSaving: boolean;
}) {
	const [local, setLocal] = useState(value);
	const isDirty = local !== value;

	return (
		<div className="flex items-center justify-between py-3 border-b border-divider last:border-0 gap-4">
			<div className="flex-1 min-w-0">
				<div className="text-sm text-content">{label}</div>
				{description && (
					<div className="text-[10px] text-content-subtle mt-0.5">{description}</div>
				)}
			</div>
			<div className="flex items-center gap-2 shrink-0">
				<div className="flex items-center gap-1.5">
					<input
						type="number"
						value={local}
						onChange={(e) => setLocal(e.target.value)}
						min="0"
						className="w-20 px-2.5 py-1.5 rounded-lg border border-divider bg-surface text-sm font-extrabold text-center focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors"
					/>
					<span className={cn("text-xs font-semibold", colorClass)}>crédits</span>
				</div>
				{isDirty && (
					<>
						<button
							type="button"
							onClick={() => setLocal(value)}
							className="p-1.5 rounded-lg border border-divider bg-surface text-content-secondary hover:bg-surface-alt transition-colors"
							title="Annuler"
						>
							<RotateCcw className="w-3.5 h-3.5" />
						</button>
						<button
							type="button"
							onClick={() => onSave(local)}
							disabled={isSaving || !local || Number(local) < 0}
							className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-crownd-blue text-white text-xs font-medium hover:bg-crownd-blue-dark transition-colors disabled:opacity-50"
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

function PackRow({
	pack,
	onEdit,
	onDelete,
	onToggle,
	isLoading,
}: {
	pack: Pack;
	onEdit: (pack: Pack) => void;
	onDelete: (id: string) => void;
	onToggle: (id: string, isActive: boolean) => void;
	isLoading: boolean;
}) {
	const formatCurrency = (n: number) =>
		new Intl.NumberFormat("fr-FR").format(n) + " FCFA";

	return (
		<div
			className={cn(
				"flex items-center gap-4 p-4 rounded-[10px] border transition-colors",
				pack.isActive
					? "border-divider bg-surface"
					: "border-divider bg-surface-alt opacity-60"
			)}
		>
			<div
				className={cn(
					"w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
					pack.isActive ? "bg-crownd-blue-dim" : "bg-surface-elevated"
				)}
			>
				<Package
					className={cn(
						"w-5 h-5",
						pack.isActive ? "text-crownd-blue" : "text-content-subtle"
					)}
				/>
			</div>

			<div className="flex-1 min-w-0">
				<div className="flex items-center gap-2">
					<span className="text-sm font-bold text-content">{pack.name}</span>
					{!pack.isActive && (
						<span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-elevated text-content-subtle font-medium">
							Inactif
						</span>
					)}
				</div>
				<div className="text-[11px] text-content-secondary mt-0.5">
					{pack.creditCount} crédits · {pack.pricePerCredit} FCFA/crédit
				</div>
			</div>

			<div className="text-right shrink-0 hidden sm:block">
				<div className="text-base font-extrabold text-content">
					{formatCurrency(pack.price)}
				</div>
				<div className="text-[10px] text-content-secondary">{pack.creditCount} crédits</div>
			</div>

			<div className="flex items-center gap-1.5 shrink-0">
				<button
					type="button"
					onClick={() => onToggle(pack.id, !pack.isActive)}
					disabled={isLoading}
					className="p-2 rounded-lg border border-divider hover:bg-surface-alt text-content-secondary transition-colors disabled:opacity-50"
					title={pack.isActive ? "Désactiver" : "Activer"}
				>
					{pack.isActive ? (
						<ToggleRight className="w-4 h-4 text-crownd-green" />
					) : (
						<ToggleLeft className="w-4 h-4" />
					)}
				</button>
				<button
					type="button"
					onClick={() => onEdit(pack)}
					disabled={isLoading}
					className="p-2 rounded-lg border border-divider hover:bg-surface-alt text-content-secondary hover:text-crownd-blue transition-colors disabled:opacity-50"
					title="Modifier"
				>
					<Pencil className="w-4 h-4" />
				</button>
				<button
					type="button"
					onClick={() => onDelete(pack.id)}
					disabled={isLoading}
					className="p-2 rounded-lg border border-divider hover:bg-crownd-red-dim text-content-secondary hover:text-crownd-red transition-colors disabled:opacity-50"
					title="Supprimer"
				>
					<Trash2 className="w-4 h-4" />
				</button>
			</div>
		</div>
	);
}

function PackForm({
	initial,
	onSubmit,
	onCancel,
	isLoading,
}: {
	initial?: PackFormData;
	onSubmit: (data: PackFormData) => void;
	onCancel: () => void;
	isLoading: boolean;
}) {
	const [form, setForm] = useState<PackFormData>(initial || emptyForm);

	const pricePerCredit =
		Number(form.creditCount) > 0
			? Math.round(Number(form.price) / Number(form.creditCount))
			: 0;

	const isValid =
		form.name.trim() && Number(form.creditCount) > 0 && Number(form.price) >= 0;

	return (
		<div className="p-4 rounded-[10px] border border-crownd-blue/30 bg-crownd-blue-dim">
			<div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
				<div>
					<label className="text-[11px] font-medium text-content-secondary block mb-1">
						Nom du pack
					</label>
					<input
						type="text"
						value={form.name}
						onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
						placeholder="ex: Premium"
						className="w-full px-3 py-2 rounded-lg border border-divider bg-surface text-content text-sm focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors"
					/>
				</div>
				<div>
					<label className="text-[11px] font-medium text-content-secondary block mb-1">
						Nombre de crédits
					</label>
					<input
						type="number"
						value={form.creditCount}
						onChange={(e) => setForm((f) => ({ ...f, creditCount: e.target.value }))}
						placeholder="ex: 100"
						min="1"
						className="w-full px-3 py-2 rounded-lg border border-divider bg-surface text-content text-sm focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors"
					/>
				</div>
				<div>
					<label className="text-[11px] font-medium text-content-secondary block mb-1">
						Prix (FCFA)
					</label>
					<input
						type="number"
						value={form.price}
						onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
						placeholder="ex: 10000"
						min="0"
						className="w-full px-3 py-2 rounded-lg border border-divider bg-surface text-content text-sm focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors"
					/>
				</div>
			</div>

			{pricePerCredit > 0 && (
				<div className="text-[11px] text-crownd-blue mb-3">
					→ {pricePerCredit} FCFA / crédit
				</div>
			)}

			<div className="flex items-center gap-2">
				<button
					type="button"
					onClick={() => onSubmit(form)}
					disabled={!isValid || isLoading}
					className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-crownd-blue text-white text-xs font-medium hover:bg-crownd-blue-dark transition-colors disabled:opacity-50"
				>
					<Check className="w-3.5 h-3.5" />
					Sauvegarder
				</button>
				<button
					type="button"
					onClick={onCancel}
					className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-divider bg-surface text-content text-xs font-medium hover:bg-surface-alt transition-colors"
				>
					<X className="w-3.5 h-3.5" />
					Annuler
				</button>
			</div>
		</div>
	);
}

function PricingPage() {
	const { data: packs, isLoading: packsLoading, error: packsError } = useCreditPacks();
	const { data: settings, isLoading: settingsLoading, error: settingsError } = usePlatformSettings();

	const createPack = useCreateCreditPack();
	const updatePack = useUpdateCreditPack();
	const deletePack = useDeleteCreditPack();
	const updateSetting = useUpdatePlatformSetting();

	const [showCreateForm, setShowCreateForm] = useState(false);
	const [editingId, setEditingId] = useState<string | null>(null);

	const isMutating =
		createPack.isPending || updatePack.isPending || deletePack.isPending;

	if (packsLoading || settingsLoading) return <LoadingState />;
	if (packsError || settingsError) return <ErrorState />;

	const settingsByKey = Object.fromEntries(
		(settings || []).map((s:any) => [s.key, s])
	);

	const eventCostSettings = EVENT_COST_KEYS.map((k) => settingsByKey[k]).filter(Boolean);
	const totalMaxCost = eventCostSettings.reduce((sum, s) => sum + Number(s.value), 0);

	const activePacks = (packs || []).filter((p:any) => p.isActive);
	const formatCurrency = (n: number) =>
		new Intl.NumberFormat("fr-FR").format(n) + " FCFA";

	const handleCreate = (form: PackFormData) => {
		createPack.mutate(
			{ name: form.name, creditCount: Number(form.creditCount), price: Number(form.price) },
			{ onSuccess: () => setShowCreateForm(false) }
		);
	};

	const handleUpdate = (id: string, form: PackFormData) => {
		updatePack.mutate(
			{ id, name: form.name, creditCount: Number(form.creditCount), price: Number(form.price) },
			{ onSuccess: () => setEditingId(null) }
		);
	};

	return (
		<div className="flex flex-col h-full">
			{/* Topbar */}
			<div className="shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-divider bg-surface">
				<div className="flex flex-col gap-0.5">
					<h1 className="text-sm md:text-base font-bold text-content">
						Taux & Tarifs
					</h1>
					<p className="text-[10px] md:text-[11px] text-content-subtle hidden sm:block">
						Packs de crédits et coûts de création d'événements
					</p>
				</div>
				<div className="flex items-center gap-1.5 text-[11px] text-content-secondary">
					<span className="font-bold text-crownd-blue">{activePacks.length}</span>
					{" "}pack{activePacks.length > 1 ? "s" : ""} actif{activePacks.length > 1 ? "s" : ""}
				</div>
			</div>

			{/* Content */}
			<div className="flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7">
				<div className="max-w-3xl space-y-6">

					{/* Credit Packs */}
					<div className="rounded-[10px] border border-divider bg-surface shadow-sm overflow-hidden">
						<div className="flex items-center justify-between px-5 py-4 border-b border-divider bg-surface-alt">
							<div className="flex items-center gap-3">
								<div className="w-8 h-8 rounded-lg bg-crownd-blue-dim flex items-center justify-center">
									<CreditCard className="w-4 h-4 text-crownd-blue" />
								</div>
								<div>
									<div className="text-sm font-bold text-content">Packs de crédits</div>
									<div className="text-[10px] text-content-subtle">
										Proposés aux organisateurs lors de l'achat
									</div>
								</div>
							</div>
							<button
								type="button"
								onClick={() => { setShowCreateForm(true); setEditingId(null); }}
								disabled={showCreateForm || isMutating}
								className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-crownd-blue text-white text-xs font-medium hover:bg-crownd-blue-dark transition-colors disabled:opacity-50"
							>
								<Plus className="w-3.5 h-3.5" />
								Nouveau pack
							</button>
						</div>

						<div className="p-4 space-y-2">
							{showCreateForm && (
								<PackForm
									onSubmit={handleCreate}
									onCancel={() => setShowCreateForm(false)}
									isLoading={isMutating}
								/>
							)}
							{(packs || []).length === 0 && !showCreateForm ? (
								<div className="text-center py-8 text-content-secondary text-sm">
									Aucun pack configuré
								</div>
							) : (
								(packs || []).map((pack:any) =>
									editingId === pack.id ? (
										<PackForm
											key={pack.id}
											initial={{
												name: pack.name,
												creditCount: String(pack.creditCount),
												price: String(pack.price),
											}}
											onSubmit={(form) => handleUpdate(pack.id, form)}
											onCancel={() => setEditingId(null)}
											isLoading={isMutating}
										/>
									) : (
										<PackRow
											key={pack.id}
											pack={pack}
											onEdit={(p) => { setEditingId(p.id); setShowCreateForm(false); }}
											onDelete={(id) => deletePack.mutate(id)}
											onToggle={(id, isActive) => updatePack.mutate({ id, isActive })}
											isLoading={isMutating}
										/>
									)
								)
							)}
						</div>
					</div>

					{/* Event creation costs — editable */}
					<div className="rounded-[10px] border border-divider bg-surface shadow-sm overflow-hidden">
						<div className="flex items-center gap-3 px-5 py-4 border-b border-divider bg-surface-alt">
							<div className="w-8 h-8 rounded-lg bg-crownd-amber-dim flex items-center justify-center">
								<Zap className="w-4 h-4 text-crownd-amber" />
							</div>
							<div>
								<div className="text-sm font-bold text-content">
									Coûts de création d'événement
								</div>
								<div className="text-[10px] text-content-subtle">
									Crédits déduits à la création selon les options activées
								</div>
							</div>
						</div>

						<div className="px-5 py-2">
							{eventCostSettings.length === 0 ? (
								<div className="py-8 text-center text-sm text-content-secondary">
									Chargement des paramètres…
								</div>
							) : (
								eventCostSettings.map((s) => (
									<CostField
										key={s.key}
										label={s.label}
										description={s.description}
										value={s.value}
										colorClass={EVENT_COST_COLORS[s.key] || "text-content"}
										onSave={(val) => updateSetting.mutate({ key: s.key, value: val })}
										isSaving={updateSetting.isPending}
									/>
								))
							)}
						</div>

						{eventCostSettings.length > 0 && (
							<div className="mx-5 mb-5 p-3 rounded-lg bg-surface-alt border border-divider">
								<div className="flex items-center justify-between">
									<span className="text-xs text-content-secondary">
										Coût maximum (toutes options)
									</span>
									<span className="text-sm font-extrabold text-content">
										{totalMaxCost} crédits
									</span>
								</div>
								<div className="text-[10px] text-content-subtle mt-1">
									Base + votes payants + jury + page custom + export
								</div>
							</div>
						)}
					</div>

					{/* Organizer preview */}
					{activePacks.length > 0 && (
						<div className="rounded-[10px] border border-divider bg-surface shadow-sm overflow-hidden">
							<div className="flex items-center gap-3 px-5 py-4 border-b border-divider bg-surface-alt">
								<div className="w-8 h-8 rounded-lg bg-crownd-green-dim flex items-center justify-center">
									<Package className="w-4 h-4 text-crownd-green" />
								</div>
								<div>
									<div className="text-sm font-bold text-content">Aperçu organisateur</div>
									<div className="text-[10px] text-content-subtle">
										Ce que voient les organisateurs lors de l'achat
									</div>
								</div>
							</div>
							<div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-3">
								{activePacks.map((pack:any) => (
									<div
										key={pack.id}
										className="flex flex-col items-center text-center p-4 rounded-lg border border-divider bg-surface-alt hover:border-crownd-blue/30 transition-colors"
									>
										<div className="text-xl font-extrabold text-content mb-0.5">
											{pack.creditCount}
										</div>
										<div className="text-[10px] text-content-secondary mb-3">crédits</div>
										<div className="text-sm font-bold text-crownd-blue">
											{formatCurrency(pack.price)}
										</div>
										<div className="text-[9px] text-content-subtle mt-0.5">
											{pack.pricePerCredit} FCFA/crédit
										</div>
										<div className="mt-2 text-[10px] font-semibold text-content">
											{pack.name}
										</div>
									</div>
								))}
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
