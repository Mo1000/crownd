import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { EventBreadcrumb } from "#/components/organizer/event-detail/EventBreadcrumb";
import { EventHero } from "#/components/organizer/event-detail/EventHero";
import { EventKpiStrip } from "#/components/organizer/event-detail/EventKpiStrip";
import { LeaderboardPanel } from "#/components/organizer/event-detail/LeaderboardPanel";
import { SharePanel } from "#/components/organizer/event-detail/SharePanel";
import { SettingsSummaryPanel } from "#/components/organizer/event-detail/SettingsSummaryPanel";
import { CategoriesPanel } from "#/components/organizer/event-detail/CategoriesPanel";
import { EditEventSheet } from "#/components/organizer/event-detail/EditEventSheet";
import { useOrganizerEventDetail } from "#/services/hook/queries/organizer.service";
import { LoadingState, ErrorState } from "#/components/states";

export const Route = createFileRoute("/_authed/organizer/events/details/$eventId")({
	component: RouteComponent,
});

export type EventTab = "overview" | "categories" | "nominees" | "votes" | "settings";

function RouteComponent() {
	const { eventId } = Route.useParams();
	const { data, isLoading, error } = useOrganizerEventDetail(eventId);
	const [activeTab, setActiveTab] = useState<EventTab>("overview");
	const [editOpen, setEditOpen] = useState(false);

	if (isLoading) return <LoadingState />;
	if (error || !data) return <ErrorState />;

	const { event, categories, leaderboard } = data;

	return (
		<div className="h-full flex flex-col">
			{/* Topbar */}
			<div className="flex items-center justify-between px-4 md:px-6 py-3.5 border-b border-divider bg-surface shrink-0 gap-3">
				<div className="flex flex-col gap-0.5 min-w-0">
					<h1 className="text-[15px] font-bold text-content truncate">{event.name}</h1>
					<p className="text-[11px] text-content-secondary">
						{event.status === "live" ? "Live" : event.status === "draft" ? "Brouillon" : "Clôturé"}
						{event.status === "live" && ` · ${event.daysRemaining} jours restants`}
					</p>
				</div>
				<div className="flex items-center gap-2 shrink-0">
					<Link
						to="/organizer/events/"
						className="px-3 py-2 rounded border border-divider text-content text-xs font-semibold hover:bg-surface-alt transition-colors"
					>
						← <span className="hidden sm:inline">Retour</span>
					</Link>
					<a
						href={`//${event.slug}.crownd.io`}
						target="_blank"
						rel="noopener noreferrer"
						className="px-3 md:px-4 py-2 rounded bg-crownd-blue text-white text-xs font-bold tracking-wide hover:bg-crownd-blue-light transition-colors"
					>
						<span className="hidden sm:inline">Voir la page publique </span>→
					</a>
				</div>
			</div>

			{/* Content */}
			<div className="flex-1 overflow-y-auto px-4 md:px-6 py-5 bg-app">
				<EventBreadcrumb eventName={event.name} status={event.status} />
				<EventHero
					event={event}
					activeTab={activeTab}
					onTabChange={setActiveTab}
					onEdit={() => setEditOpen(true)}
				/>
				<EventKpiStrip
					votes={event.votes}
					revenue={event.revenue}
					categoriesActive={event.categoriesActive}
					categoriesTotal={event.categoriesTotal}
					daysRemaining={event.daysRemaining}
					closingDate={event.closingDate}
				/>

				{activeTab === "overview" && (
					<>
						<div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 mb-3.5">
							<div className="lg:col-span-2">
								<LeaderboardPanel leaderboard={leaderboard} />
							</div>
							<div className="flex flex-col gap-3.5">
								<SharePanel slug={event.slug} />
								<SettingsSummaryPanel settings={event.settings} />
							</div>
						</div>
						<CategoriesPanel categories={categories} />
					</>
				)}

				{activeTab === "categories" && (
					<CategoriesPanel categories={categories} />
				)}

				{activeTab === "nominees" && (
					<div className="rounded-[9px] border border-divider bg-surface p-10 text-center shadow-sm">
						<p className="text-sm text-content-secondary">
							Gestion des nominés à venir.
						</p>
					</div>
				)}

				{activeTab === "votes" && (
					<LeaderboardPanel leaderboard={leaderboard} />
				)}

				{activeTab === "settings" && (
					<div className="max-w-md">
						<SettingsSummaryPanel settings={event.settings} />
					</div>
				)}
			</div>

			{/* Edit sheet */}
			<EditEventSheet
				open={editOpen}
				onClose={() => setEditOpen(false)}
				event={{
					id: event.id,
					name: event.name,
					slug: event.slug,
					allowPublicResults: event.settings.publicResults,
				}}
			/>
		</div>
	);
}
