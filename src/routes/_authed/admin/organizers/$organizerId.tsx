import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
	useAdminOrganizerDetail,
	useUpdateOrganizerStatus,
	useAddCreditsToOrganizer,
} from "#/services/hook/queries/admin.service";
import { OrganizerStatusEnum } from "#/enums/user.enum";
import { CreditTransactionTypeEnum } from "#/enums/credit.enum";
import { EventStatusEnum } from "#/enums/event.enum";
import {
	ArrowLeft,
	Users,
	Calendar,
	Coins,
	TrendingUp,
	ShieldOff,
	ShieldCheck,
	Plus,
	CheckCircle,
	Clock,
	XCircle,
	ExternalLink,
	Mail,
	CreditCard,
	BarChart3,
} from "lucide-react";
import {LoadingState} from "#/components/states";

export const Route = createFileRoute(
	"/_authed/admin/organizers/$organizerId",
)({
	component: OrganizerDetailPage,
});

type ActiveTab = "events" | "credits";

function StatusBadge({ status }: { status: OrganizerStatusEnum }) {
	const map: Record<string, { label: string; className: string }> = {
		[OrganizerStatusEnum.ACTIVE]: {
			label: "Actif",
			className: "bg-crownd-green-dim text-crownd-green border-crownd-green/20",
		},
		[OrganizerStatusEnum.NEW]: {
			label: "Nouveau",
			className: "bg-crownd-amber-dim text-crownd-amber border-crownd-amber/20",
		},
		[OrganizerStatusEnum.SUSPENDED]: {
			label: "Suspendu",
			className: "bg-crownd-red-dim text-crownd-red border-crownd-red/20",
		},
	};
	const cfg = map[status] ?? map[OrganizerStatusEnum.ACTIVE];
	return (
		<span
			className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-bold ${cfg.className}`}
		>
			● {cfg.label}
		</span>
	);
}

function EventStatusBadge({ status }: { status: string }) {
	const map: Record<string, { label: string; className: string; icon: React.ReactNode }> = {
		[EventStatusEnum.ACTIVE]: {
			label: "Actif",
			className: "text-crownd-green",
			icon: <CheckCircle className="w-3 h-3" />,
		},
		[EventStatusEnum.DRAFT]: {
			label: "Brouillon",
			className: "text-content-subtle",
			icon: <Clock className="w-3 h-3" />,
		},
		[EventStatusEnum.CLOSED]: {
			label: "Clôturé",
			className: "text-crownd-red",
			icon: <XCircle className="w-3 h-3" />,
		},
	};
	const cfg = map[status] ?? { label: status, className: "text-content-subtle", icon: null };
	return (
		<span className={`inline-flex items-center gap-1 text-[11px] font-bold ${cfg.className}`}>
			{cfg.icon}
			{cfg.label}
		</span>
	);
}

function CreditTypeBadge({ type }: { type: string }) {
	const map: Record<string, { label: string; className: string }> = {
		[CreditTransactionTypeEnum.PURCHASE]: {
			label: "Achat",
			className: "bg-crownd-blue-dim text-crownd-blue border-crownd-blue-border",
		},
		[CreditTransactionTypeEnum.DEDUCTION]: {
			label: "Déduction",
			className: "bg-crownd-red-dim text-crownd-red border-crownd-red/20",
		},
		[CreditTransactionTypeEnum.MANUAL]: {
			label: "Manuel",
			className: "bg-crownd-purple-dim text-crownd-purple border-crownd-purple/20",
		},
	};
	const cfg = map[type] ?? { label: type, className: "bg-surface-alt text-content-subtle border-divider" };
	return (
		<span className={`inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-bold ${cfg.className}`}>
			{cfg.label}
		</span>
	);
}

function StatCard({
	icon,
	label,
	value,
	color = "text-content",
}: {
	icon: React.ReactNode;
	label: string;
	value: string | number;
	color?: string;
}) {
	return (
		<div className="rounded-[10px] border border-divider bg-surface p-4 shadow-sm">
			<div className="flex items-start justify-between mb-3">
				<span className="text-[11px] font-medium text-content-secondary">{label}</span>
				<div className="text-content-subtle">{icon}</div>
			</div>
			<div className={`text-2xl font-extrabold ${color}`}>{value}</div>
		</div>
	);
}

function OrganizerDetailPage() {
	const { organizerId } = Route.useParams();
	const { data, isLoading, error } = useAdminOrganizerDetail(organizerId);
	const { mutate: updateStatus, isPending: isUpdatingStatus } = useUpdateOrganizerStatus();
	const { mutate: addCredits, isPending: isAddingCredits } = useAddCreditsToOrganizer();

	const [activeTab, setActiveTab] = useState<ActiveTab>("events");
	const [showAddCredits, setShowAddCredits] = useState(false);
	const [creditAmount, setCreditAmount] = useState("");
	const [creditNote, setCreditNote] = useState("");

	const handleAddCredits = () => {
		const count = Number.parseInt(creditAmount, 10);
		if (!count || count < 1) return;
		addCredits(
			{ id: organizerId, creditCount: count, description: creditNote || undefined },
			{
				onSuccess: () => {
					setCreditAmount("");
					setCreditNote("");
					setShowAddCredits(false);
				},
			},
		);
	};

	const handleStatusToggle = () => {
		if (!data) return;
		const newStatus =
			data.status === OrganizerStatusEnum.SUSPENDED
				? OrganizerStatusEnum.ACTIVE
				: OrganizerStatusEnum.SUSPENDED;
		updateStatus({ id: organizerId, status: newStatus });
	};

	if (isLoading) {
		return <LoadingState/>
	}

	if (error || !data) {
		return (
			<div className="flex flex-col items-center justify-center h-screen gap-6 px-4">
				<div className="flex flex-col items-center gap-3 text-center">
					<div className="w-12 h-12 rounded-full bg-crownd-red-dim border border-crownd-red/20 flex items-center justify-center">
						<XCircle className="w-6 h-6 text-crownd-red" />
					</div>
					<div>
						<p className="text-sm font-bold text-content mb-1">Organisateur introuvable</p>
						<p className="text-[11px] text-content-subtle">
							Cet organisateur n'existe pas ou a été supprimé.
						</p>
					</div>
				</div>
				<Link
					to="/admin/organizers"
					className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-divider bg-surface text-xs font-bold text-content hover:bg-surface-alt transition-colors"
				>
					<ArrowLeft className="w-3.5 h-3.5" />
					Retour aux organisateurs
				</Link>
			</div>
		);
	}

	const isSuspended = data.status === OrganizerStatusEnum.SUSPENDED;

	return (
		<div className="flex flex-col h-full">
			{/* Topbar */}
			<div className="shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-divider bg-surface">
				<div className="flex items-center gap-3">
					<Link
						to="/admin/organizers"
						className="flex items-center justify-center w-8 h-8 rounded-lg border border-divider hover:bg-surface-alt transition-colors"
					>
						<ArrowLeft className="w-4 h-4 text-content-secondary" />
					</Link>
					<div>
						<h1 className="text-sm md:text-base font-bold text-content">
							{data.name}
						</h1>
						<p className="text-[10px] md:text-[11px] text-content-subtle hidden sm:flex items-center gap-1">
							<Mail className="w-3 h-3" />
							{data.email}
						</p>
					</div>
				</div>

				<div className="flex items-center gap-2">
					<StatusBadge status={data.status} />

					<button
						type="button"
						onClick={() => setShowAddCredits((v) => !v)}
						className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-crownd-blue hover:bg-crownd-blue-light text-white text-[11px] font-bold transition-colors"
					>
						<Plus className="w-3.5 h-3.5" />
						<span className="hidden sm:inline">Crédits</span>
					</button>

					<button
						type="button"
						onClick={handleStatusToggle}
						disabled={isUpdatingStatus}
						className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-bold transition-colors disabled:opacity-60 ${
							isSuspended
								? "border-crownd-green/20 text-crownd-green hover:bg-crownd-green-dim"
								: "border-crownd-red/20 text-crownd-red hover:bg-crownd-red-dim"
						}`}
					>
						{isSuspended ? (
							<>
								<ShieldCheck className="w-3.5 h-3.5" />
								<span className="hidden sm:inline">Réactiver</span>
							</>
						) : (
							<>
								<ShieldOff className="w-3.5 h-3.5" />
								<span className="hidden sm:inline">Suspendre</span>
							</>
						)}
					</button>
				</div>
			</div>

			{/* Add Credits Panel */}
			{showAddCredits && (
				<div className="shrink-0 flex items-center gap-3 px-4 md:px-7 py-3 border-b border-crownd-blue-border bg-crownd-blue-dim">
					<CreditCard className="w-4 h-4 text-crownd-blue shrink-0" />
					<span className="text-xs font-bold text-crownd-blue hidden sm:inline">
						Attribution manuelle
					</span>
					<input
						type="number"
						min="1"
						placeholder="Nb crédits"
						value={creditAmount}
						onChange={(e) => setCreditAmount(e.target.value)}
						className="w-28 px-2.5 py-1.5 rounded border border-crownd-blue-border bg-surface text-xs text-content placeholder:text-content-subtle focus:outline-none focus:ring-1 focus:ring-crownd-blue"
					/>
					<input
						type="text"
						placeholder="Note (optionnel)"
						value={creditNote}
						onChange={(e) => setCreditNote(e.target.value)}
						className="flex-1 min-w-0 px-2.5 py-1.5 rounded border border-crownd-blue-border bg-surface text-xs text-content placeholder:text-content-subtle focus:outline-none focus:ring-1 focus:ring-crownd-blue"
					/>
					<button
						type="button"
						onClick={handleAddCredits}
						disabled={!creditAmount || isAddingCredits}
						className="px-3 py-1.5 rounded bg-crownd-blue hover:bg-crownd-blue-light text-white text-[11px] font-bold transition-colors disabled:opacity-50"
					>
						{isAddingCredits ? "..." : "Attribuer"}
					</button>
					<button
						type="button"
						onClick={() => setShowAddCredits(false)}
						className="text-xs text-content-subtle hover:text-content transition-colors"
					>
						Annuler
					</button>
				</div>
			)}

			{/* Content */}
			<div className="flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7 space-y-6">

				{/* Stats Grid */}
				<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
					<StatCard
						icon={<Calendar className="w-4 h-4" />}
						label="Événements"
						value={data.stats.totalEvents}
						color="text-crownd-blue"
					/>
					<StatCard
						icon={<CheckCircle className="w-4 h-4" />}
						label="Actifs"
						value={data.stats.activeEvents}
						color="text-crownd-green"
					/>
					<StatCard
						icon={<BarChart3 className="w-4 h-4" />}
						label="Votes totaux"
						value={data.stats.totalVotes.toLocaleString("fr-FR")}
						color="text-crownd-purple"
					/>
					<StatCard
						icon={<Coins className="w-4 h-4" />}
						label="Solde crédits"
						value={data.creditBalance}
						color={
							data.creditBalance > 20
								? "text-crownd-green"
								: data.creditBalance > 0
									? "text-crownd-amber"
									: "text-crownd-red"
						}
					/>
					<StatCard
						icon={<TrendingUp className="w-4 h-4" />}
						label="Crédits achetés"
						value={data.stats.totalCreditsPurchased}
						color="text-crownd-blue"
					/>
					<StatCard
						icon={<Users className="w-4 h-4" />}
						label="Crédits dépensés"
						value={data.stats.totalCreditsSpent}
						color="text-content"
					/>
				</div>

				{/* Profile Card */}
				<div className="rounded-[10px] border border-divider bg-surface shadow-sm">
					<div className="px-5 py-4 border-b border-divider">
						<span className="text-[13px] font-bold text-content">Profil</span>
					</div>
					<div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
						<div>
							<p className="text-[10px] text-content-subtle mb-1">Nom</p>
							<p className="text-[13px] font-bold text-content">{data.name}</p>
						</div>
						<div>
							<p className="text-[10px] text-content-subtle mb-1">Email</p>
							<p className="text-[13px] font-bold text-content break-all">{data.email}</p>
						</div>
						<div>
							<p className="text-[10px] text-content-subtle mb-1">Inscrit le</p>
							<p className="text-[13px] font-bold text-content">{data.registeredAt}</p>
						</div>
						<div>
							<p className="text-[10px] text-content-subtle mb-1">Email vérifié</p>
							<p className={`text-[13px] font-bold ${data.emailVerified ? "text-crownd-green" : "text-crownd-amber"}`}>
								{data.emailVerified ? "Oui" : "Non"}
							</p>
						</div>
						{data.banned && (
							<div className="col-span-2 md:col-span-4">
								<p className="text-[10px] text-crownd-red mb-1">Raison de suspension</p>
								<p className="text-[13px] text-crownd-red">{data.banReason || "—"}</p>
							</div>
						)}
					</div>
				</div>

				{/* Tabs */}
				<div className="rounded-[10px] border border-divider bg-surface shadow-sm overflow-hidden">
					{/* Tab Header */}
					<div className="flex border-b border-divider">
						<button
							type="button"
							onClick={() => setActiveTab("events")}
							className={`px-5 py-3.5 text-xs font-bold transition-colors ${
								activeTab === "events"
									? "text-crownd-blue border-b-2 border-crownd-blue -mb-px"
									: "text-content-subtle hover:text-content"
							}`}
						>
							Événements ({data.stats.totalEvents})
						</button>
						<button
							type="button"
							onClick={() => setActiveTab("credits")}
							className={`px-5 py-3.5 text-xs font-bold transition-colors ${
								activeTab === "credits"
									? "text-crownd-blue border-b-2 border-crownd-blue -mb-px"
									: "text-content-subtle hover:text-content"
							}`}
						>
							Transactions crédits ({data.creditTransactions.length})
						</button>
					</div>

					{/* Events Tab */}
					{activeTab === "events" && (
						<div>
							{data.events.length === 0 ? (
								<div className="flex items-center justify-center py-12">
									<p className="text-sm text-content-subtle">Aucun événement créé</p>
								</div>
							) : (
								<>
									{/* Desktop Table */}
									<div className="hidden md:block overflow-x-auto">
										<table className="w-full">
											<thead>
												<tr className="border-b border-divider">
													<th className="px-5 py-3 text-left text-[10px] font-bold text-content-subtle uppercase tracking-wide">
														Événement
													</th>
													<th className="px-5 py-3 text-left text-[10px] font-bold text-content-subtle uppercase tracking-wide">
														Statut
													</th>
													<th className="px-5 py-3 text-left text-[10px] font-bold text-content-subtle uppercase tracking-wide">
														Ouverture
													</th>
													<th className="px-5 py-3 text-left text-[10px] font-bold text-content-subtle uppercase tracking-wide">
														Clôture
													</th>
													<th className="px-5 py-3 text-center text-[10px] font-bold text-content-subtle uppercase tracking-wide">
														Coût
													</th>
													<th className="px-5 py-3 text-center text-[10px] font-bold text-content-subtle uppercase tracking-wide">
														Lien
													</th>
												</tr>
											</thead>
											<tbody className="divide-y divide-divider">
												{data.events.map((event) => (
													<tr key={event.id} className="hover:bg-surface-alt transition-colors">
														<td className="px-5 py-3.5">
															<div className="text-[13px] font-bold text-content">
																{event.name}
															</div>
															<div className="text-[10px] text-content-subtle mt-0.5">
																/{event.slug}
															</div>
														</td>
														<td className="px-5 py-3.5">
															<EventStatusBadge status={event.status} />
														</td>
														<td className="px-5 py-3.5 text-[11px] text-content">
															{event.votingOpenAt}
														</td>
														<td className="px-5 py-3.5 text-[11px] text-content">
															{event.votingCloseAt}
														</td>
														<td className="px-5 py-3.5 text-center">
															<span className="text-[13px] font-bold text-crownd-blue">
																{event.creditsCost}
															</span>
															<span className="text-[10px] text-content-subtle ml-1">cr.</span>
														</td>
														<td className="px-5 py-3.5 text-center">
															<a
																href={`/${event.slug}`}
																target="_blank"
																rel="noopener noreferrer"
																className="inline-flex items-center justify-center w-7 h-7 rounded border border-divider hover:border-crownd-blue hover:bg-crownd-blue-dim transition-colors"
															>
																<ExternalLink className="w-3 h-3 text-content-subtle hover:text-crownd-blue" />
															</a>
														</td>
													</tr>
												))}
											</tbody>
										</table>
									</div>

									{/* Mobile Cards */}
									<div className="md:hidden p-4 space-y-3">
										{data.events.map((event) => (
											<div
												key={event.id}
												className="rounded-lg border border-divider p-3.5 space-y-2"
											>
												<div className="flex items-start justify-between">
													<div>
														<p className="text-[13px] font-bold text-content">{event.name}</p>
														<p className="text-[10px] text-content-subtle">/{event.slug}</p>
													</div>
													<EventStatusBadge status={event.status} />
												</div>
												<div className="flex items-center gap-4 text-[11px]">
													<span className="text-content-subtle">
														{event.votingOpenAt} → {event.votingCloseAt}
													</span>
													<span className="ml-auto font-bold text-crownd-blue">
														{event.creditsCost} cr.
													</span>
												</div>
											</div>
										))}
									</div>
								</>
							)}
						</div>
					)}

					{/* Credits Tab */}
					{activeTab === "credits" && (
						<div>
							{data.creditTransactions.length === 0 ? (
								<div className="flex items-center justify-center py-12">
									<p className="text-sm text-content-subtle">Aucune transaction</p>
								</div>
							) : (
								<>
									{/* Desktop Table */}
									<div className="hidden md:block overflow-x-auto">
										<table className="w-full">
											<thead>
												<tr className="border-b border-divider">
													<th className="px-5 py-3 text-left text-[10px] font-bold text-content-subtle uppercase tracking-wide">
														Type
													</th>
													<th className="px-5 py-3 text-left text-[10px] font-bold text-content-subtle uppercase tracking-wide">
														Crédits
													</th>
													<th className="px-5 py-3 text-left text-[10px] font-bold text-content-subtle uppercase tracking-wide">
														Montant
													</th>
													<th className="px-5 py-3 text-left text-[10px] font-bold text-content-subtle uppercase tracking-wide">
														Description
													</th>
													<th className="px-5 py-3 text-left text-[10px] font-bold text-content-subtle uppercase tracking-wide">
														Date
													</th>
												</tr>
											</thead>
											<tbody className="divide-y divide-divider">
												{data.creditTransactions.map((tx) => {
													const isDeduction = tx.type === CreditTransactionTypeEnum.DEDUCTION;
													return (
														<tr key={tx.id} className="hover:bg-surface-alt transition-colors">
															<td className="px-5 py-3.5">
																<CreditTypeBadge type={tx.type} />
															</td>
															<td className="px-5 py-3.5">
																<span
																	className={`text-[13px] font-bold ${isDeduction ? "text-crownd-red" : "text-crownd-green"}`}
																>
																	{isDeduction ? "-" : "+"}{Math.abs(tx.creditCount)}
																</span>
															</td>
															<td className="px-5 py-3.5 text-[13px] text-content">
																{tx.amount > 0
																	? `${tx.amount.toLocaleString("fr-FR")} FCFA`
																	: "—"}
															</td>
															<td className="px-5 py-3.5 text-[11px] text-content-secondary max-w-[200px] truncate">
																{tx.description || "—"}
															</td>
															<td className="px-5 py-3.5 text-[11px] text-content">
																{tx.createdAt}
															</td>
														</tr>
													);
												})}
											</tbody>
										</table>
									</div>

									{/* Mobile Cards */}
									<div className="md:hidden p-4 space-y-3">
										{data.creditTransactions.map((tx) => {
											const isDeduction = tx.type === CreditTransactionTypeEnum.DEDUCTION;
											return (
												<div
													key={tx.id}
													className="rounded-lg border border-divider p-3.5 flex items-start justify-between gap-3"
												>
													<div className="space-y-1 min-w-0">
														<CreditTypeBadge type={tx.type} />
														<p className="text-[11px] text-content-subtle truncate">
															{tx.description || tx.createdAt}
														</p>
													</div>
													<div className="text-right shrink-0">
														<p className={`text-[15px] font-extrabold ${isDeduction ? "text-crownd-red" : "text-crownd-green"}`}>
															{isDeduction ? "-" : "+"}{Math.abs(tx.creditCount)}
														</p>
														<p className="text-[10px] text-content-subtle">{tx.createdAt}</p>
													</div>
												</div>
											);
										})}
									</div>
								</>
							)}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
