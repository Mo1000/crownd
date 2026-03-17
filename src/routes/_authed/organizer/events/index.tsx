import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search, Plus } from "lucide-react";
import { EventCard } from "#/components/organizer/EventCard";
import { NewEventCard } from "#/components/organizer/NewEventCard";
import { useState } from "react";
import { useOrganizerEvents } from "#/services/hook/queries/organizer.service";
import { LoadingState, ErrorState } from "#/components/states";

export const Route = createFileRoute("/_authed/organizer/events/")({
	component: RouteComponent,
});

enum FilterTabEnum {
	All = "all",
	Live = "live",
	Draft = "draft",
	Closed = "closed",
}

function RouteComponent() {
	const navigate = useNavigate();
	const [activeFilter, setActiveFilter] = useState<FilterTabEnum>(FilterTabEnum.All);
	const [searchQuery, setSearchQuery] = useState("");

	const { data, isLoading, error } = useOrganizerEvents();

	const events = data?.events ?? [];
	const total = data?.total ?? 0;
	const liveCount = data?.liveCount ?? 0;

	const filteredEvents = events.filter((event) => {
		if (activeFilter !== "all" && event.status !== activeFilter) return false;
		if (searchQuery && !event.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
		return true;
	});

	const filterTabs: { key: FilterTabEnum; label: string }[] = [
		{ key: FilterTabEnum.All, label: "Tous" },
		{ key: FilterTabEnum.Live, label: "Live" },
		{ key: FilterTabEnum.Draft, label: "Brouillon" },
		{ key: FilterTabEnum.Closed, label: "Clôturés" },
	];

	return (
		<div className="h-full flex flex-col">
			{/* Topbar */}
			<div className="flex items-center justify-between px-4 md:px-6 py-3.5 border-b border-divider bg-surface flex-shrink-0 gap-3">
				<div className="flex flex-col gap-0.5 min-w-0">
					<h1 className="text-[15px] font-bold text-content">Mes événements</h1>
					<p className="text-[11px] text-content-secondary">
						{total} événements · {liveCount} live
					</p>
				</div>
				<button
					type="button"
					className="shrink-0 px-3 md:px-4 py-2 rounded bg-crownd-blue text-white text-xs font-bold tracking-wide hover:bg-crownd-blue-light transition-colors flex items-center gap-1.5"
					onClick={() => navigate({ to: "/organizer/events/new" })}
				>
					<Plus className="w-3.5 h-3.5" />
					<span className="hidden sm:inline">Nouvel événement</span>
				</button>
			</div>

			{/* Content */}
			<div className="flex-1 overflow-y-auto px-4 md:px-6 py-5 bg-app">
				{/* Filter bar */}
				<div className="flex flex-col sm:flex-row gap-2.5 mb-5">
					{/* Search */}
					<div className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-divider bg-surface sm:flex-1">
						<Search className="w-3.5 h-3.5 text-content-subtle shrink-0" />
						<input
							type="text"
							placeholder="Rechercher un événement..."
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-content placeholder:text-content-subtle min-w-0"
						/>
					</div>

					{/* Filter tabs */}
					<div className="flex gap-0.5 overflow-x-auto shrink-0">
						{filterTabs.map((tab) => (
							<button
								key={tab.key}
								type="button"
								onClick={() => setActiveFilter(tab.key)}
								className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all border whitespace-nowrap ${
									activeFilter === tab.key
										? "bg-crownd-blue-dim text-crownd-blue border-crownd-blue-border"
										: "border-transparent text-content-secondary hover:bg-surface-alt hover:text-content"
								}`}
							>
								{tab.label}
							</button>
						))}
					</div>
				</div>

				{isLoading && <LoadingState />}
				{error && <ErrorState />}

				{!isLoading && !error && (
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
						{filteredEvents.map((event) => (
							<EventCard key={event.id} event={event as any} />
						))}
						<NewEventCard />
					</div>
				)}

				{!isLoading && !error && filteredEvents.length === 0 && events.length > 0 && (
					<div className="flex items-center justify-center py-16 text-content-subtle text-sm">
						Aucun événement ne correspond aux filtres.
					</div>
				)}
			</div>
		</div>
	);
}
