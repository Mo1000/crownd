import { createFileRoute } from "@tanstack/react-router";
import {
	Search,
	ChevronLeft,
	ChevronRight,
	Flag,
	AlertTriangle,
	ShieldAlert,
	Wrench,
	HelpCircle,
	CheckCircle2,
	XCircle,
	Clock,
	Eye,
	Calendar,
} from "lucide-react";
import {
	debounce,
	parseAsInteger,
	parseAsStringEnum,
	useQueryState,
} from "nuqs";
import {
	useAdminComplaints,
	useUpdateComplaintStatus,
} from "#/services/hook/queries/admin.service";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { ErrorState, LoadingState } from "#/components/states";
import { cn } from "#/lib/utils";
import { convertEnumToStringList } from "#/utils";
import {
	ComplaintEntityTypeEnum,
	ComplaintStatusEnum,
	ComplaintTypeEnum,
} from "#/enums/complaint.enum";

export const Route = createFileRoute("/_authed/admin/complaints")({
	component: ComplaintsPage,
});

const getTypeIcon = (type: string) => {
	switch (type) {
		case ComplaintTypeEnum.FRAUD:
			return <ShieldAlert className="w-4 h-4 text-crownd-red" />;
		case ComplaintTypeEnum.INAPPROPRIATE:
			return <AlertTriangle className="w-4 h-4 text-crownd-amber" />;
		case ComplaintTypeEnum.TECHNICAL:
			return <Wrench className="w-4 h-4 text-crownd-blue" />;
		default:
			return <HelpCircle className="w-4 h-4 text-content-secondary" />;
	}
};

const getTypeLabel = (type: string) => {
	switch (type) {
		case ComplaintTypeEnum.FRAUD:
			return "Fraude";
		case ComplaintTypeEnum.INAPPROPRIATE:
			return "Inapproprié";
		case ComplaintTypeEnum.TECHNICAL:
			return "Technique";
		default:
			return "Autre";
	}
};

const getTypeColor = (type: string) => {
	switch (type) {
		case ComplaintTypeEnum.FRAUD:
			return "bg-crownd-red-dim text-crownd-red";
		case ComplaintTypeEnum.INAPPROPRIATE:
			return "bg-crownd-amber-dim text-crownd-amber";
		case ComplaintTypeEnum.TECHNICAL:
			return "bg-crownd-blue-dim text-crownd-blue";
		default:
			return "bg-surface-alt text-content-secondary";
	}
};

const getStatusIcon = (status: string) => {
	switch (status) {
		case ComplaintStatusEnum.RESOLVED:
			return <CheckCircle2 className="w-3.5 h-3.5" />;
		case ComplaintStatusEnum.DISMISSED:
			return <XCircle className="w-3.5 h-3.5" />;
		case ComplaintStatusEnum.REVIEWED:
			return <Eye className="w-3.5 h-3.5" />;
		default:
			return <Clock className="w-3.5 h-3.5" />;
	}
};

const getStatusLabel = (status: string) => {
	switch (status) {
		case ComplaintStatusEnum.PENDING:
			return "En attente";
		case ComplaintStatusEnum.REVIEWED:
			return "En cours";
		case ComplaintStatusEnum.RESOLVED:
			return "Résolu";
		case ComplaintStatusEnum.DISMISSED:
			return "Rejeté";
		default:
			return status;
	}
};

const getStatusColor = (status: string) => {
	switch (status) {
		case ComplaintStatusEnum.PENDING:
			return "bg-crownd-amber-dim text-crownd-amber border-crownd-amber/20";
		case ComplaintStatusEnum.REVIEWED:
			return "bg-crownd-blue-dim text-crownd-blue border-crownd-blue/20";
		case ComplaintStatusEnum.RESOLVED:
			return "bg-crownd-green-dim text-crownd-green border-crownd-green/20";
		case ComplaintStatusEnum.DISMISSED:
			return "bg-surface-alt text-content-secondary border-divider";
		default:
			return "bg-surface-alt text-content-secondary border-divider";
	}
};

const getEntityTypeLabel = (entityType: string) => {
	switch (entityType) {
		case ComplaintEntityTypeEnum.EVENT:
			return "Événement";
		case ComplaintEntityTypeEnum.NOMINEE:
			return "Nommé";
		case ComplaintEntityTypeEnum.VOTE:
			return "Vote";
		default:
			return "Autre";
	}
};

function ComplaintsPage() {
	const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
	const [search, setSearch] = useQueryState("search", {
		defaultValue: "",
		limitUrlUpdates: debounce(500),
	});
	const [status, setStatus] = useQueryState<ComplaintStatusEnum | null>(
		"status",
		parseAsStringEnum(convertEnumToStringList(ComplaintStatusEnum))
	);
	const [type, setType] = useQueryState<ComplaintTypeEnum | null>(
		"type",
		parseAsStringEnum(convertEnumToStringList(ComplaintTypeEnum))
	);

	const { data, isLoading, error } = useAdminComplaints({
		page,
		limit: 10,
		search,
		status: status || undefined,
		type: type || undefined,
	});

	const updateStatus = useUpdateComplaintStatus();

	const complaints = data?.data || [];
	const pagination = data?.pagination;
	const totalPages = pagination?.totalPages || 0;
	const totalCount = pagination?.totalCount || 0;
	const stats = data?.stats || {
		total: 0,
		pending: 0,
		resolved: 0,
		dismissed: 0,
		fraud: 0,
	};

	const canGoPrevious = page > 1;
	const canGoNext = page < totalPages;
	const hasFilters = search || status || type;

	if (isLoading) return <LoadingState />;
	if (error) return <ErrorState />;

	const handleStatusUpdate = (
		id: string,
		newStatus: ComplaintStatusEnum
	) => {
		updateStatus.mutate({ id, status: newStatus });
	};

	const clearFilters = () => {
		setSearch("");
		setStatus(null);
		setType(null);
		setPage(1);
	};

	return (
		<div className="flex flex-col h-full">
			{/* Topbar */}
			<div className="shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-divider bg-surface">
				<div className="flex flex-col gap-0.5">
					<h1 className="text-sm md:text-base font-bold text-content">
						Signalements
					</h1>
					<p className="text-[10px] md:text-[11px] text-content-subtle hidden sm:block">
						Gestion des signalements et plaintes des utilisateurs
					</p>
				</div>
				{stats.pending > 0 && (
					<div className="flex items-center gap-2 px-3 py-1.5 bg-crownd-amber-dim border border-crownd-amber/20 rounded-lg">
						<Flag className="w-3.5 h-3.5 text-crownd-amber" />
						<span className="text-xs font-semibold text-crownd-amber">
							{stats.pending} en attente
						</span>
					</div>
				)}
			</div>

			{/* Content */}
			<div className="flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7">
				{/* Stats Cards */}
				<div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
					<div className="rounded-[10px] border border-divider bg-surface p-4 shadow-sm">
						<div className="flex items-start justify-between mb-2">
							<span className="text-[11px] font-medium text-content-secondary">
								Total
							</span>
							<Flag className="w-4 h-4 text-crownd-blue" />
						</div>
						<div className="text-xl md:text-2xl font-extrabold text-content">
							{stats.total}
						</div>
						<div className="text-[10px] text-content-subtle mt-1">
							Tous les signalements
						</div>
					</div>

					<div className="rounded-[10px] border border-divider bg-surface p-4 shadow-sm">
						<div className="flex items-start justify-between mb-2">
							<span className="text-[11px] font-medium text-content-secondary">
								En attente
							</span>
							<Clock className="w-4 h-4 text-crownd-amber" />
						</div>
						<div className="text-xl md:text-2xl font-extrabold text-crownd-amber">
							{stats.pending}
						</div>
						<div className="text-[10px] text-content-subtle mt-1">
							À traiter
						</div>
					</div>

					<div className="rounded-[10px] border border-divider bg-surface p-4 shadow-sm">
						<div className="flex items-start justify-between mb-2">
							<span className="text-[11px] font-medium text-content-secondary">
								Résolus
							</span>
							<CheckCircle2 className="w-4 h-4 text-crownd-green" />
						</div>
						<div className="text-xl md:text-2xl font-extrabold text-crownd-green">
							{stats.resolved}
						</div>
						<div className="text-[10px] text-content-subtle mt-1">
							Traités avec succès
						</div>
					</div>

					<div className="rounded-[10px] border border-divider bg-surface p-4 shadow-sm">
						<div className="flex items-start justify-between mb-2">
							<span className="text-[11px] font-medium text-content-secondary">
								Fraudes
							</span>
							<ShieldAlert className="w-4 h-4 text-crownd-red" />
						</div>
						<div className="text-xl md:text-2xl font-extrabold text-crownd-red">
							{stats.fraud}
						</div>
						<div className="text-[10px] text-content-subtle mt-1">
							Signalements de fraude
						</div>
					</div>
				</div>

				{/* Filters */}
				<div className="flex flex-col sm:flex-row gap-3 mb-4">
					<div className="relative flex-1">
						<Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-subtle" />
						<input
							type="text"
							placeholder="Rechercher par email, nom, description..."
							value={search}
							onChange={(e) => {
								setSearch(e.target.value);
								setPage(1);
							}}
							className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-divider bg-surface text-content text-xs placeholder:text-content-subtle focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors"
						/>
					</div>

					<select
						value={status || ""}
						onChange={(e) => {
							setStatus((e.target.value as ComplaintStatusEnum) || null);
							setPage(1);
						}}
						className="px-3 py-2.5 rounded-lg border border-divider bg-surface text-content text-xs focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors"
					>
						<option value="">Tous les statuts</option>
						{Object.values(ComplaintStatusEnum).map((s) => (
							<option key={s} value={s}>
								{getStatusLabel(s)}
							</option>
						))}
					</select>

					<select
						value={type || ""}
						onChange={(e) => {
							setType((e.target.value as ComplaintTypeEnum) || null);
							setPage(1);
						}}
						className="px-3 py-2.5 rounded-lg border border-divider bg-surface text-content text-xs focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors"
					>
						<option value="">Tous les types</option>
						{Object.values(ComplaintTypeEnum).map((t) => (
							<option key={t} value={t}>
								{getTypeLabel(t)}
							</option>
						))}
					</select>

					{hasFilters && (
						<button
							type="button"
							onClick={clearFilters}
							className="px-4 py-2.5 rounded-lg border border-divider bg-surface text-content text-xs font-medium hover:bg-surface-alt transition-colors"
						>
							Réinitialiser
						</button>
					)}
				</div>

				{/* Desktop Table */}
				<div className="hidden md:block rounded-[10px] border border-divider bg-surface shadow-sm overflow-hidden mb-4">
					<Table>
						<TableHeader>
							<TableRow className="border-b border-divider hover:bg-transparent">
								<TableHead className="text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4">
									Signalement
								</TableHead>
								<TableHead className="text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4">
									Type
								</TableHead>
								<TableHead className="text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4">
									Concerné
								</TableHead>
								<TableHead className="text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4">
									Description
								</TableHead>
								<TableHead className="text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4">
									Statut
								</TableHead>
								<TableHead className="text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4">
									Date
								</TableHead>
								<TableHead className="text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4">
									Actions
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{complaints.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={7}
										className="text-center py-12 text-content-secondary text-sm"
									>
										<div className="flex flex-col items-center gap-2">
											<Flag className="w-8 h-8 text-content-subtle" />
											<span>Aucun signalement trouvé</span>
										</div>
									</TableCell>
								</TableRow>
							) : (
								complaints.map((complaint) => (
									<TableRow
										key={complaint.id}
										className="border-b border-divider last:border-0 hover:bg-surface-alt transition-colors"
									>
										<TableCell className="py-3 px-4">
											<div className="flex flex-col gap-0.5">
												<span className="text-sm font-medium text-content">
													{complaint.reporterName || "Anonyme"}
												</span>
												<span className="text-[11px] text-content-secondary">
													{complaint.reporterEmail}
												</span>
											</div>
										</TableCell>

										<TableCell className="py-3 px-4">
											<div
												className={cn(
													"inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium",
													getTypeColor(complaint.type)
												)}
											>
												{getTypeIcon(complaint.type)}
												{getTypeLabel(complaint.type)}
											</div>
										</TableCell>

										<TableCell className="py-3 px-4">
											<div className="flex flex-col gap-0.5">
												<span className="text-xs text-content-secondary bg-surface-alt px-2 py-0.5 rounded w-fit">
													{getEntityTypeLabel(complaint.entityType)}
												</span>
												{complaint.event && (
													<span className="text-[11px] text-content-secondary truncate max-w-[120px]">
														{complaint.event}
													</span>
												)}
											</div>
										</TableCell>

										<TableCell className="py-3 px-4 max-w-[200px]">
											<p className="text-xs text-content line-clamp-2">
												{complaint.description}
											</p>
										</TableCell>

										<TableCell className="py-3 px-4">
											<div
												className={cn(
													"inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium border",
													getStatusColor(complaint.status)
												)}
											>
												{getStatusIcon(complaint.status)}
												{getStatusLabel(complaint.status)}
											</div>
										</TableCell>

										<TableCell className="py-3 px-4">
											<div className="flex items-center gap-1.5 text-content-secondary">
												<Calendar className="w-3.5 h-3.5 shrink-0" />
												<span className="text-xs">{complaint.createdAt}</span>
											</div>
										</TableCell>

										<TableCell className="py-3 px-4">
											{complaint.status === ComplaintStatusEnum.PENDING ||
											complaint.status === ComplaintStatusEnum.REVIEWED ? (
												<div className="flex items-center gap-1.5">
													{complaint.status === ComplaintStatusEnum.PENDING && (
														<button
															type="button"
															onClick={() =>
																handleStatusUpdate(
																	complaint.id,
																	ComplaintStatusEnum.REVIEWED
																)
															}
															disabled={updateStatus.isPending}
															className="px-2.5 py-1.5 rounded-md bg-crownd-blue-dim border border-crownd-blue/20 text-crownd-blue text-[11px] font-medium hover:bg-crownd-blue/15 transition-colors disabled:opacity-50"
														>
															Traiter
														</button>
													)}
													<button
														type="button"
														onClick={() =>
															handleStatusUpdate(
																complaint.id,
																ComplaintStatusEnum.RESOLVED
															)
														}
														disabled={updateStatus.isPending}
														className="px-2.5 py-1.5 rounded-md bg-crownd-green-dim border border-crownd-green/20 text-crownd-green text-[11px] font-medium hover:bg-crownd-green/15 transition-colors disabled:opacity-50"
													>
														Résoudre
													</button>
													<button
														type="button"
														onClick={() =>
															handleStatusUpdate(
																complaint.id,
																ComplaintStatusEnum.DISMISSED
															)
														}
														disabled={updateStatus.isPending}
														className="px-2.5 py-1.5 rounded-md bg-surface-alt border border-divider text-content-secondary text-[11px] font-medium hover:bg-surface-elevated transition-colors disabled:opacity-50"
													>
														Rejeter
													</button>
												</div>
											) : (
												<span className="text-[11px] text-content-subtle">
													{complaint.resolvedAt || "—"}
												</span>
											)}
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</div>

				{/* Mobile Cards */}
				<div className="md:hidden space-y-3 mb-4">
					{complaints.length === 0 ? (
						<div className="flex flex-col items-center gap-2 py-12 text-content-secondary text-sm">
							<Flag className="w-8 h-8 text-content-subtle" />
							<span>Aucun signalement trouvé</span>
						</div>
					) : (
						complaints.map((complaint) => (
							<div
								key={complaint.id}
								className="rounded-[10px] border border-divider bg-surface p-4 shadow-sm"
							>
								<div className="flex items-start justify-between mb-3">
									<div className="flex items-center gap-2">
										<div
											className={cn(
												"p-2 rounded-lg",
												getTypeColor(complaint.type)
											)}
										>
											{getTypeIcon(complaint.type)}
										</div>
										<div>
											<div className="text-sm font-medium text-content">
												{getTypeLabel(complaint.type)}
											</div>
											<div className="text-[10px] text-content-secondary">
												{complaint.createdAt}
											</div>
										</div>
									</div>
									<div
										className={cn(
											"inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium border",
											getStatusColor(complaint.status)
										)}
									>
										{getStatusIcon(complaint.status)}
										{getStatusLabel(complaint.status)}
									</div>
								</div>

								<div className="space-y-2 text-xs">
									<div className="py-2 border-b border-divider">
										<span className="text-[11px] text-content-secondary block mb-1">
											Signalé par
										</span>
										<span className="text-content font-medium">
											{complaint.reporterName || "Anonyme"}
										</span>
										<span className="text-content-secondary ml-2">
											{complaint.reporterEmail}
										</span>
									</div>
									<div className="py-2 border-b border-divider">
										<span className="text-[11px] text-content-secondary block mb-1">
											Description
										</span>
										<p className="text-content line-clamp-3">
											{complaint.description}
										</p>
									</div>
									{complaint.event && (
										<div className="flex items-center justify-between py-2 border-b border-divider">
											<span className="text-[11px] text-content-secondary">
												Événement
											</span>
											<span className="text-content font-medium text-right max-w-[150px] truncate">
												{complaint.event}
											</span>
										</div>
									)}
									{(complaint.status === ComplaintStatusEnum.PENDING ||
										complaint.status === ComplaintStatusEnum.REVIEWED) && (
										<div className="flex items-center gap-2 pt-2">
											{complaint.status === ComplaintStatusEnum.PENDING && (
												<button
													type="button"
													onClick={() =>
														handleStatusUpdate(
															complaint.id,
															ComplaintStatusEnum.REVIEWED
														)
													}
													disabled={updateStatus.isPending}
													className="flex-1 py-2 rounded-lg bg-crownd-blue-dim border border-crownd-blue/20 text-crownd-blue text-xs font-medium disabled:opacity-50"
												>
													Traiter
												</button>
											)}
											<button
												type="button"
												onClick={() =>
													handleStatusUpdate(
														complaint.id,
														ComplaintStatusEnum.RESOLVED
													)
												}
												disabled={updateStatus.isPending}
												className="flex-1 py-2 rounded-lg bg-crownd-green-dim border border-crownd-green/20 text-crownd-green text-xs font-medium disabled:opacity-50"
											>
												Résoudre
											</button>
											<button
												type="button"
												onClick={() =>
													handleStatusUpdate(
														complaint.id,
														ComplaintStatusEnum.DISMISSED
													)
												}
												disabled={updateStatus.isPending}
												className="flex-1 py-2 rounded-lg bg-surface-alt border border-divider text-content-secondary text-xs font-medium disabled:opacity-50"
											>
												Rejeter
											</button>
										</div>
									)}
								</div>
							</div>
						))
					)}
				</div>

				{/* Pagination */}
				{totalPages > 0 && (
					<div className="flex items-center justify-between px-1">
						<div className="text-[11px] text-content-secondary">
							<span className="font-medium text-content">{totalCount}</span>{" "}
							signalement{totalCount > 1 ? "s" : ""} au total
						</div>
						<div className="flex items-center gap-2">
							<button
								type="button"
								onClick={() => setPage(page - 1)}
								disabled={!canGoPrevious}
								className="p-2 rounded-lg border border-divider bg-surface text-content hover:bg-surface-alt disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
							>
								<ChevronLeft className="w-4 h-4" />
							</button>
							<span className="text-xs font-medium text-content px-2">
								Page {page} / {totalPages}
							</span>
							<button
								type="button"
								onClick={() => setPage(page + 1)}
								disabled={!canGoNext}
								className="p-2 rounded-lg border border-divider bg-surface text-content hover:bg-surface-alt disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
							>
								<ChevronRight className="w-4 h-4" />
							</button>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
