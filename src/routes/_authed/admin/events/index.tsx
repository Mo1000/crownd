import { createFileRoute } from "@tanstack/react-router";
import {
	Calendar,
	Search,
	Filter,
	TrendingUp,
	Users,
	Vote,
	DollarSign,
} from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_authed/admin/events/")({
	component: RouteComponent,
});

// Mock data - will be replaced with real data from API
const mockEvents = [
	{
		id: 1,
		name: "Bénin Music Awards 2026",
		slug: "benin-music-awards-2026",
		organizer: "Bénin Music Awards",
		organizerId: 1,
		status: "active" as const,
		emoji: "🎵",
		categories: 12,
		nominees: 48,
		totalVotes: 12840,
		revenue: 840000,
		votingOpenAt: "2026-02-01",
		votingCloseAt: "2026-03-15",
		ceremonyAt: "2026-03-20",
		daysRemaining: 10,
	},
	{
		id: 2,
		name: "Festival Cotonou 2026",
		slug: "festival-cotonou-2026",
		organizer: "Festival Cotonou",
		organizerId: 2,
		status: "active" as const,
		emoji: "🎭",
		categories: 8,
		nominees: 32,
		totalVotes: 8420,
		revenue: 520000,
		votingOpenAt: "2026-02-10",
		votingCloseAt: "2026-03-25",
		ceremonyAt: "2026-03-30",
		daysRemaining: 20,
	},
	{
		id: 3,
		name: "Talent Awards Lomé",
		slug: "talent-awards-lome",
		organizer: "Talent Awards Lomé",
		organizerId: 3,
		status: "draft" as const,
		emoji: "🏆",
		categories: 6,
		nominees: 24,
		totalVotes: 0,
		revenue: 0,
		votingOpenAt: "2026-03-15",
		votingCloseAt: "2026-04-30",
		ceremonyAt: null,
		daysRemaining: null,
	},
	{
		id: 4,
		name: "Miss Abomey 2025",
		slug: "miss-abomey-2025",
		organizer: "Miss Abomey 2026",
		organizerId: 4,
		status: "closed" as const,
		emoji: "👗",
		categories: 5,
		nominees: 15,
		totalVotes: 24500,
		revenue: 1840000,
		votingOpenAt: "2026-01-10",
		votingCloseAt: "2026-02-14",
		ceremonyAt: "2026-02-20",
		daysRemaining: null,
	},
];

type EventStatus = "all" | "active" | "draft" | "closed";

function RouteComponent() {
	const [selectedStatus, setSelectedStatus] = useState<EventStatus>("all");
	const [searchQuery, setSearchQuery] = useState("");

	// Filter events based on status and search
	const filteredEvents = mockEvents.filter((event) => {
		const matchesStatus =
			selectedStatus === "all" || event.status === selectedStatus;
		const matchesSearch =
			event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			event.organizer.toLowerCase().includes(searchQuery.toLowerCase());
		return matchesStatus && matchesSearch;
	});

	// Calculate stats
	const stats = {
		total: mockEvents.length,
		active: mockEvents.filter((e) => e.status === "active").length,
		draft: mockEvents.filter((e) => e.status === "draft").length,
		closed: mockEvents.filter((e) => e.status === "closed").length,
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
				<div className="space-y-3">
					{filteredEvents.length === 0 ? (
						<div className="rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-12 text-center">
							<p className="text-sm text-(--text-tertiary)">
								Aucun événement trouvé
							</p>
						</div>
					) : (
						filteredEvents.map((event) => (
							<div
								key={event.id}
								className="rounded-[10px] border border-(--border-primary) bg-(--bg-primary) overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
							>
								{/* Mobile Layout */}
								<div className="md:hidden p-4 space-y-3">
									<div className="flex items-start justify-between">
										<div className="flex items-start gap-3 flex-1 min-w-0">
											<div className="w-10 h-10 rounded-lg bg-(--bg-tertiary) flex items-center justify-center text-xl flex-shrink-0">
												{event.emoji}
											</div>
											<div className="flex-1 min-w-0">
												<h3 className="text-[13px] font-bold text-(--text-primary) mb-0.5 truncate">
													{event.name}
												</h3>
												<p className="text-[11px] text-(--text-tertiary)">
													{event.organizer}
												</p>
											</div>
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

								{/* Desktop Layout */}
								<div className="hidden md:flex items-center gap-6 p-5">
									{/* Event Info */}
									<div className="flex items-center gap-3 flex-1 min-w-0">
										<div className="w-12 h-12 rounded-lg bg-(--bg-tertiary) flex items-center justify-center text-2xl flex-shrink-0">
											{event.emoji}
										</div>
										<div className="flex-1 min-w-0">
											<h3 className="text-[13px] font-bold text-(--text-primary) mb-0.5 truncate">
												{event.name}
											</h3>
											<p className="text-[11px] text-(--text-tertiary) flex items-center gap-1.5">
												<Users className="w-3 h-3" />
												{event.organizer}
											</p>
										</div>
									</div>

									{/* Stats */}
									<div className="flex items-center gap-6">
										<div className="text-center">
											<div className="text-[10px] text-(--text-tertiary) mb-1">
												Votes
											</div>
											<div className="text-sm font-bold text-crownd-blue flex items-center gap-1">
												<Vote className="w-3.5 h-3.5" />
												{formatNumber(event.totalVotes)}
											</div>
										</div>
										<div className="text-center">
											<div className="text-[10px] text-(--text-tertiary) mb-1">
												Revenus
											</div>
											<div className="text-sm font-bold text-crownd-green flex items-center gap-1">
												<DollarSign className="w-3.5 h-3.5" />
												{formatNumber(event.revenue / 1000)}K
											</div>
										</div>
										<div className="text-center min-w-[80px]">
											<div className="text-[10px] text-(--text-tertiary) mb-1">
												Clôture
											</div>
											<div className="text-[11px] font-medium text-(--text-primary)">
												{formatDate(event.votingCloseAt)}
											</div>
										</div>
									</div>

									{/* Status & Actions */}
									<div className="flex items-center gap-3">
										{getStatusBadge(event.status)}
										<button
											type="button"
											className="px-3 py-1.5 rounded border border-crownd-blue-border text-crownd-blue text-[10px] font-bold hover:bg-crownd-blue-dim transition-colors"
										>
											Voir détails
										</button>
									</div>
								</div>
							</div>
						))
					)}
				</div>
			</div>
		</div>
	);
}
