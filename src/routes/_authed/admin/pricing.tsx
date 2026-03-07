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
	ChevronRight,
	ToggleLeft,
	ToggleRight,
} from "lucide-react";
import {
	useCreditPacks,
	useCreateCreditPack,
	useUpdateCreditPack,
	useDeleteCreditPack,
} from "#/services/hook/queries/admin.service";
import { ErrorState, LoadingState } from "#/components/states";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/_authed/admin/pricing")({
	component: PricingPage,
});

// Event creation costs — defined in CLAUDE.md, shown as read-only reference
const EVENT_COSTS = [
	{ label: "Création d'événement (base)", credits: 10, color: "text-crownd-blue" },
	{ label: "Votes payants activés", credits: 5, color: "text-crownd-amber" },
	{ label: "Système jury activé", credits: 3, color: "text-crownd-purple" },
	{ label: "Page personnalisée (logo/couleurs)", credits: 2, color: "text-crownd-green" },
	{ label: "Export résultats (Excel/CSV)", credits: 2, color: "text-crownd-green" },
];

type Pack = {
	id: string;
	name: string;
	creditCount: number;
	priceFcfa: number;
	isActive: boolean;
	order: number;
	pricePerCredit: number;
};

type PackFormData = {
	name: string;
	creditCount: string;
	priceFcfa: string;
};

const emptyForm: PackFormData = { name: "", creditCount: "", priceFcfa: "" };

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
			{/* Icon */}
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

			{/* Info */}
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

			{/* Price */}
			<div className="text-right shrink-0 hidden sm:block">
				<div className="text-base font-extrabold text-content">
					{formatCurrency(pack.priceFcfa)}
				</div>
				<div className="text-[10px] text-content-secondary">{pack.creditCount} crédits</div>
			</div>

			{/* Actions */}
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
			? Math.round(Number(form.priceFcfa) / Number(form.creditCount))
			: 0;

	const isValid =
		form.name.trim() &&
		Number(form.creditCount) > 0 &&
		Number(form.priceFcfa) >= 0;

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
						onChange={(e) =>
							setForm((f) => ({ ...f, creditCount: e.target.value }))
						}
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
						value={form.priceFcfa}
						onChange={(e) =>
							setForm((f) => ({ ...f, priceFcfa: e.target.value }))
						}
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
	const { data: packs, isLoading, error } = useCreditPacks();
	const createPack = useCreateCreditPack();
	const updatePack = useUpdateCreditPack();
	const deletePack = useDeleteCreditPack();

	const [showCreateForm, setShowCreateForm] = useState(false);
	const [editingId, setEditingId] = useState<string | null>(null);

	const isMutating =
		createPack.isPending || updatePack.isPending || deletePack.isPending;

	if (isLoading) return <LoadingState />;
	if (error) return <ErrorState />;

	const activePacks = (packs || []).filter((p) => p.isActive);
	const formatCurrency = (n: number) =>
		new Intl.NumberFormat("fr-FR").format(n) + " FCFA";

	const handleCreate = (form: PackFormData) => {
		createPack.mutate(
			{
				name: form.name,
				creditCount: Number(form.creditCount),
				priceFcfa: Number(form.priceFcfa),
			},
			{
				onSuccess: () => setShowCreateForm(false),
			}
		);
	};

	const handleUpdate = (id: string, form: PackFormData) => {
		updatePack.mutate(
			{
				id,
				name: form.name,
				creditCount: Number(form.creditCount),
				priceFcfa: Number(form.priceFcfa),
			},
			{
				onSuccess: () => setEditingId(null),
			}
		);
	};

	const handleToggle = (id: string, isActive: boolean) => {
		updatePack.mutate({ id, isActive });
	};

	const handleDelete = (id: string) => {
		deletePack.mutate(id);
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
					pack{activePacks.length > 1 ? "s" : ""} actif{activePacks.length > 1 ? "s" : ""}
				</div>
			</div>

			{/* Content */}
			<div className="flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7">
				<div className="max-w-3xl space-y-6">

					{/* Credit Packs section */}
					<div className="rounded-[10px] border border-divider bg-surface shadow-sm overflow-hidden">
						{/* Header */}
						<div className="flex items-center justify-between px-5 py-4 border-b border-divider bg-surface-alt">
							<div className="flex items-center gap-3">
								<div className="w-8 h-8 rounded-lg bg-crownd-blue-dim flex items-center justify-center">
									<CreditCard className="w-4 h-4 text-crownd-blue" />
								</div>
								<div>
									<div className="text-sm font-bold text-content">
										Packs de crédits
									</div>
									<div className="text-[10px] text-content-subtle">
										Proposés aux organisateurs lors de l'achat
									</div>
								</div>
							</div>
							<button
								type="button"
								onClick={() => {
									setShowCreateForm(true);
									setEditingId(null);
								}}
								disabled={showCreateForm || isMutating}
								className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-crownd-blue text-white text-xs font-medium hover:bg-crownd-blue-dark transition-colors disabled:opacity-50"
							>
								<Plus className="w-3.5 h-3.5" />
								Nouveau pack
							</button>
						</div>

						{/* Packs list */}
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
								(packs || []).map((pack) =>
									editingId === pack.id ? (
										<PackForm
											key={pack.id}
											initial={{
												name: pack.name,
												creditCount: String(pack.creditCount),
												priceFcfa: String(pack.priceFcfa),
											}}
											onSubmit={(form) => handleUpdate(pack.id, form)}
											onCancel={() => setEditingId(null)}
											isLoading={isMutating}
										/>
									) : (
										<PackRow
											key={pack.id}
											pack={pack}
											onEdit={(p) => {
												setEditingId(p.id);
												setShowCreateForm(false);
											}}
											onDelete={handleDelete}
											onToggle={handleToggle}
											isLoading={isMutating}
										/>
									)
								)
							)}
						</div>
					</div>

					{/* Event creation costs — read-only reference */}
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
							{EVENT_COSTS.map((item, i) => (
								<div
									key={i}
									className="flex items-center justify-between py-3 border-b border-divider last:border-0"
								>
									<div className="flex items-center gap-2">
										<ChevronRight className="w-3.5 h-3.5 text-content-subtle shrink-0" />
										<span className="text-sm text-content">{item.label}</span>
									</div>
									<span
										className={cn(
											"text-sm font-extrabold shrink-0",
											item.color
										)}
									>
										+{item.credits} crédits
									</span>
								</div>
							))}
						</div>

						{/* Max cost example */}
						<div className="mx-5 mb-5 p-3 rounded-lg bg-surface-alt border border-divider">
							<div className="flex items-center justify-between">
								<span className="text-xs text-content-secondary">
									Coût maximum (toutes options)
								</span>
								<span className="text-sm font-extrabold text-content">
									{EVENT_COSTS.reduce((sum, c) => sum + c.credits, 0)} crédits
								</span>
							</div>
							<div className="text-[10px] text-content-subtle mt-1">
								Base + votes payants + jury + page custom + export
							</div>
						</div>
					</div>

					{/* Preview: what organizers see */}
					{activePacks.length > 0 && (
						<div className="rounded-[10px] border border-divider bg-surface shadow-sm overflow-hidden">
							<div className="flex items-center gap-3 px-5 py-4 border-b border-divider bg-surface-alt">
								<div className="w-8 h-8 rounded-lg bg-crownd-green-dim flex items-center justify-center">
									<Package className="w-4 h-4 text-crownd-green" />
								</div>
								<div>
									<div className="text-sm font-bold text-content">
										Aperçu organisateur
									</div>
									<div className="text-[10px] text-content-subtle">
										Ce que voient les organisateurs lors de l'achat
									</div>
								</div>
							</div>
							<div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-3">
								{activePacks.map((pack) => (
									<div
										key={pack.id}
										className="flex flex-col items-center text-center p-4 rounded-lg border border-divider bg-surface-alt hover:border-crownd-blue/30 transition-colors"
									>
										<div className="text-xl font-extrabold text-content mb-0.5">
											{pack.creditCount}
										</div>
										<div className="text-[10px] text-content-secondary mb-3">
											crédits
										</div>
										<div className="text-sm font-bold text-crownd-blue">
											{formatCurrency(pack.priceFcfa)}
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
