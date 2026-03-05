import { createFileRoute } from "@tanstack/react-router";
import {
	Calendar,
	Search,
	Filter,
	TrendingUp,
	Users,
	Vote,
	DollarSign,
	Loader2,
	ChevronLeft,
	ChevronRight,
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { useAdminEvents } from "#/services/hook/queries/admin.service";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";

export const Route = createFileRoute("/_authed/admin/events/")({
	component: RouteComponent,
});

type EventStatus = "all" | "active" | "draft" | "closed";

function RouteComponent() {
	const [selectedStatus, setSelectedStatus] = useState<EventStatus>("all");
	const [searchQuery, setSearchQuery] = useState("");
	const [currentPage, setCurrentPage] = useState(1);
	const itemsPerPage = 10;

	// Fetch real data from database
	const { data, isLoading, error } = useAdminEvents();

	// Filter events based on status and search
	const filteredEvents = useMemo(() => {
		if (!data?.data) return [];

		return data.data.filter((event) => {
			const matchesStatus =
				selectedStatus === "all" || event.status === selectedStatus;
			const matchesSearch =
				event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				event.organizer.toLowerCase().includes(searchQuery.toLowerCase());
			return matchesStatus && matchesSearch;
		});
	}, [data?.data, selectedStatus, searchQuery]);

	// Pagination logic
	const totalEvents = filteredEvents.length;
	const totalPages = Math.ceil(totalEvents / itemsPerPage);
	const startIndex = (currentPage - 1) * itemsPerPage;
	const endIndex = startIndex + itemsPerPage;
	const paginatedEvents = filteredEvents.slice(startIndex, endIndex);

	// Reset to page 1 when filters change
	useEffect(() => {
		setCurrentPage(1);
	}, [selectedStatus, searchQuery]);

	// Show loading state
	if (isLoading) {
		return (
			<div className="flex items-center justify-center h-full">
				<Loader2 className="w-8 h-8 text-crownd-blue animate-spin" />
			</div>
		);
	}

	// Show error state
	if (error) {
		return (
			<div className="flex items-center justify-center h-full">
				<div className="text-center">
					<p className="text-sm text-red-500 mb-2">
						Erreur de chargement des événements
					</p>
					<p className="text-xs text-(--text-tertiary)">
						{error instanceof Error ? error.message : "Une erreur est survenue"}
					</p>
				</div>
			</div>
		);
	}

	// Get stats from data
	const stats = data?.stats || {
		total: 0,
		active: 0,
		draft: 0,
		closed: 0,
	};

	const formatDate = (dateString: string | null) => {
		if (!dateString) return "Non définie";
		const date = new Date(dateString);
		return date.toLocaleDateString("fr-FR", {
			day: "numeric",
			month: "short",
			year: "numeric",
		});
	};

	const formatNumber = (num: number) => {
		return new Intl.NumberFormat("fr-FR").format(num);
	};

	const getStatusBadge = (status: "active" | "draft" | "closed") => {
		switch (status) {
			case "active":
				return (
					<span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-green-dim text-crownd-green text-[10px] font-bold tracking-wide uppercase">
						<span className="w-1.5 h-1.5 rounded-full bg-crownd-green" />
						Live
					</span>
				);
			case "draft":
				return (
					<span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-(--bg-tertiary) text-(--text-tertiary) text-[10px] font-bold tracking-wide uppercase">
						<span className="w-1.5 h-1.5 rounded-full bg-(--text-tertiary)" />
						Brouillon
					</span>
				);
			case "closed":
				return (
					<span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-(--bg-tertiary) text-(--text-secondary) text-[10px] font-bold tracking-wide uppercase">
						<span className="w-1.5 h-1.5 rounded-full bg-(--text-secondary)" />
						Terminé
					</span>
				);
		}
	};

	return (
		<div className="flex flex-col h-full">
			{/* Topbar */}
			<div className="flex-shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-(--border-primary) bg-(--bg-primary)">
				<div className="flex flex-col gap-0.5">
					<h1 className="text-sm md:text-base font-bold text-(--text-primary)">
						Événements
					</h1>
					<p className="text-[10px] md:text-[11px] text-(--text-tertiary) hidden sm:block">
						Vue globale de tous les événements créés sur Crownd
					</p>
				</div>
				<div className="flex items-center gap-2">
					<button
						type="button"
						className="px-3 md:px-4 py-2 rounded-lg bg-crownd-blue hover:bg-crownd-blue-light text-white text-[10px] md:text-xs font-bold transition-colors"
					>
						Exporter
					</button>
				</div>
			</div>

			{/* Content */}
			<div className="flex-1 overflow-y-auto p-4 md:p-7 bg-(--bg-app) pb-20 md:pb-7">
				{/* Stats Cards */}
				<div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
					<button
						type="button"
						onClick={() => setSelectedStatus("all")}
						className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
							selectedStatus === "all"
								? "border-crownd-purple shadow-lg"
								: "border-(--border-primary) shadow-sm hover:border-crownd-purple/30"
						}`}
					>
						<div className="flex items-start justify-between mb-2">
							<span className="text-[11px] font-medium text-(--text-secondary)">
								Total
							</span>
							<Calendar className="w-4 h-4 text-crownd-purple" />
						</div>
						<div className="text-2xl font-extrabold text-crownd-purple">
							{stats.total}
						</div>
					</button>

					<button
						type="button"
						onClick={() => setSelectedStatus("active")}
						className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
							selectedStatus === "active"
								? "border-crownd-green shadow-lg"
								: "border-(--border-primary) shadow-sm hover:border-crownd-green/30"
						}`}
					>
						<div className="flex items-start justify-between mb-2">
							<span className="text-[11px] font-medium text-(--text-secondary)">
								Live
							</span>
							<TrendingUp className="w-4 h-4 text-crownd-green" />
						</div>
						<div className="text-2xl font-extrabold text-crownd-green">
							{stats.active}
						</div>
					</button>

					<button
						type="button"
						onClick={() => setSelectedStatus("draft")}
						className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
							selectedStatus === "draft"
								? "border-crownd-amber shadow-lg"
								: "border-(--border-primary) shadow-sm hover:border-crownd-amber/30"
						}`}
					>
						<div className="flex items-start justify-between mb-2">
							<span className="text-[11px] font-medium text-(--text-secondary)">
								Brouillon
							</span>
							<Filter className="w-4 h-4 text-crownd-amber" />
						</div>
						<div className="text-2xl font-extrabold text-crownd-amber">
							{stats.draft}
						</div>
					</button>

					<button
						type="button"
						onClick={() => setSelectedStatus("closed")}
						className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
							selectedStatus === "closed"
								? "border-(--text-secondary) shadow-lg"
								: "border-(--border-primary) shadow-sm hover:border-(--text-secondary)"
						}`}
					>
						<div className="flex items-start justify-between mb-2">
							<span className="text-[11px] font-medium text-(--text-secondary)">
								Terminé
							</span>
							<Calendar className="w-4 h-4 text-(--text-secondary)" />
						</div>
						<div className="text-2xl font-extrabold text-(--text-primary)">
							{stats.closed}
						</div>
					</button>
				</div>

				{/* Search Bar */}
				<div className="mb-4">
					<div className="relative">
						<Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-(--text-tertiary)" />
						<input
							type="text"
							placeholder="Rechercher un événement ou organisateur..."
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-(--border-primary) bg-(--bg-primary) text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-crownd-blue focus:outline-none focus:ring-1 focus:ring-crownd-blue"
						/>
					</div>
				</div>

				{/* Events List */}
				{paginatedEvents.length === 0 ? (
					<div className="rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-12 text-center">
						<p className="text-sm text-(--text-tertiary)">
							Aucun événement trouvé
						</p>
					</div>
				) : (
					<>
						{/* Desktop Table */}
						<div className="hidden md:block rounded-[10px] border border-(--border-primary) bg-(--bg-primary) overflow-hidden shadow-sm">
							<Table>
								<TableHeader>
									<TableRow className="bg-(--bg-tertiary) hover:bg-(--bg-tertiary)">
										<TableHead className="text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary) w-[30%]">
											Événement
										</TableHead>
										<TableHead className="text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary)">
											Organisateur
										</TableHead>
										<TableHead className="text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary) text-center">
											Votes
										</TableHead>
										<TableHead className="text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary) text-center">
											Revenus
										</TableHead>
										<TableHead className="text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary) text-center">
											Clôture
										</TableHead>
										<TableHead className="text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary) text-center">
											Statut
										</TableHead>
										<TableHead className="text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary) text-center">
											Actions
										</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{paginatedEvents.map((event) => (
										<TableRow key={event.id} className="cursor-pointer">
											<TableCell>
												<div className="text-[13px] font-bold text-(--text-primary)">
													{event.name}
												</div>
												<div className="text-[11px] text-(--text-tertiary) mt-0.5">
													{event.categories} catégories · {event.nominees}{" "}
													nominés
												</div>
											</TableCell>
											<TableCell>
												<div className="text-[12px] text-(--text-secondary) flex items-center gap-1.5">
													<Users className="w-3 h-3" />
													{event.organizer}
												</div>
											</TableCell>
											<TableCell className="text-center">
												<div className="text-[13px] font-bold text-crownd-blue flex items-center justify-center gap-1">
													<Vote className="w-3.5 h-3.5" />
													{formatNumber(event.totalVotes)}
												</div>
											</TableCell>
											<TableCell className="text-center">
												<div className="text-[13px] font-bold text-crownd-green">
													{formatNumber(event.revenue / 1000)}K
												</div>
												<div className="text-[10px] text-(--text-tertiary)">
													FCFA
												</div>
											</TableCell>
											<TableCell className="text-center">
												<div className="text-[11px] font-medium text-(--text-primary)">
													{formatDate(event.votingCloseAt)}
												</div>
												{event.daysRemaining !== null &&
													event.status === "active" && (
														<div className="text-[10px] text-crownd-amber font-semibold mt-0.5">
															{event.daysRemaining}j restants
														</div>
													)}
											</TableCell>
											<TableCell className="text-center">
												{getStatusBadge(event.status)}
											</TableCell>
											<TableCell className="text-center">
												<button
													type="button"
													className="px-2.5 py-1 rounded border border-crownd-blue-border text-crownd-blue text-[10px] font-bold hover:bg-crownd-blue-dim transition-colors"
												>
													Détails
												</button>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>

							{/* Pagination Controls */}
							{totalPages > 1 && (
								<div className="flex items-center justify-between px-5 py-3 border-t border-(--border-primary) bg-(--bg-secondary)">
									<div className="text-[11px] text-(--text-secondary)">
										Page {currentPage} sur {totalPages} · {totalEvents}{" "}
										événement{totalEvents > 1 ? "s" : ""}
									</div>
									<div className="flex items-center gap-2">
										<button
											type="button"
											onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
											disabled={currentPage === 1}
											className="p-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
										>
											<ChevronLeft className="w-4 h-4" />
										</button>
										<button
											type="button"
											onClick={() =>
												setCurrentPage(Math.min(totalPages, currentPage + 1))
											}
											disabled={currentPage === totalPages}
											className="p-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
										>
											<ChevronRight className="w-4 h-4" />
										</button>
									</div>
								</div>
							)}
						</div>

						{/* Mobile Card Layout */}
						<div className="md:hidden space-y-3">
							{paginatedEvents.map((event) => (
								<div
									key={event.id}
									className="rounded-[10px] border border-(--border-primary) bg-(--bg-primary) overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer p-4 space-y-3"
								>
									<div className="flex items-start justify-between">
										<div className="flex-1 min-w-0">
											<h3 className="text-[13px] font-bold text-(--text-primary) mb-0.5 truncate">
												{event.name}
											</h3>
											<p className="text-[11px] text-(--text-tertiary)">
												{event.organizer}
											</p>
										</div>
										{getStatusBadge(event.status)}
									</div>

									<div className="grid grid-cols-2 gap-3 text-xs">
										<div>
											<span className="text-(--text-tertiary)">Votes: </span>
											<span className="font-bold text-crownd-blue">
												{formatNumber(event.totalVotes)}
											</span>
										</div>
										<div>
											<span className="text-(--text-tertiary)">Revenus: </span>
											<span className="font-bold text-crownd-green">
												{formatNumber(event.revenue)} FCFA
											</span>
										</div>
										<div>
											<span className="text-(--text-tertiary)">Catégories: </span>
											<span className="font-bold text-(--text-primary)">
												{event.categories}
											</span>
										</div>
										<div>
											<span className="text-(--text-tertiary)">Nominés: </span>
											<span className="font-bold text-(--text-primary)">
												{event.nominees}
											</span>
										</div>
									</div>

									{event.daysRemaining !== null && event.status === "active" && (
										<div className="pt-2 border-t border-(--border-primary)">
											<div className="text-[11px] text-crownd-amber font-semibold">
												⏰ Clôture dans {event.daysRemaining} jours
											</div>
										</div>
									)}
								</div>
							))}

							{/* Mobile Pagination */}
							{totalPages > 1 && (
								<div className="flex items-center justify-between p-4 rounded-lg border border-(--border-primary) bg-(--bg-secondary)">
									<div className="text-[11px] text-(--text-secondary)">
										Page {currentPage}/{totalPages}
									</div>
									<div className="flex items-center gap-2">
										<button
											type="button"
											onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
											disabled={currentPage === 1}
											className="p-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
										>
											<ChevronLeft className="w-4 h-4" />
										</button>
										<button
											type="button"
											onClick={() =>
												setCurrentPage(Math.min(totalPages, currentPage + 1))
											}
											disabled={currentPage === totalPages}
											className="p-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
										>
											<ChevronRight className="w-4 h-4" />
										</button>
									</div>
								</div>
							)}
						</div>
					</>
				)}
			</div>
		</div>
	);
}
