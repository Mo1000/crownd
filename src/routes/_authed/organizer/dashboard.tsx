import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "#/ui/inputs/Button";
import { KpiGrid } from "#/components/dashboard/KpiGrid";
import { VotesChart } from "#/components/dashboard/VotesChart";
import { RevenuePanel } from "#/components/dashboard/RevenuePanel";
import { Leaderboard } from "#/components/dashboard/Leaderboard";
import { CategoriesConfig } from "#/components/dashboard/CategoriesConfig";
import { EventsTable } from "#/components/dashboard/EventsTable";
import { useOrganizerDashboard, useToggleOrganizerCategory } from "#/services/hook/queries/organizer.service";
import { LoadingState, ErrorState } from "#/components/states";

export const Route = createFileRoute("/_authed/organizer/dashboard")({
	loader: async ({ context }) => {
		const session = context?.session;
		return { user: session.user };
	},
	component: OrganizerDashboard,
});

function OrganizerDashboard() {
	const { user } = Route.useLoaderData();
	const navigate = useNavigate();

	const { data, isLoading, error } = useOrganizerDashboard();
	const toggleCategory = useToggleOrganizerCategory();

	const handleToggleCategory = (categoryId: number, isActive: boolean) => {
		toggleCategory.mutate({ categoryId, isActive });
	};

	const handleViewEvent = (eventId: number) => {
		navigate({ to: "/organizer/events/details/$eventId", params: { eventId: String(eventId) } });
	};

	const handleEditEvent = (eventId: number) => {
		navigate({ to: "/organizer/events/details/$eventId", params: { eventId: String(eventId) } });
	};

	if (isLoading) return <LoadingState />;
	if (error) return <ErrorState />;

	const { kpis, revenue, categoryVotes, leaderboard, categoriesConfig, eventsTable } = data!;

	// Highlight the top category in the chart
	const maxVotes = Math.max(...categoryVotes.map((c) => c.votes), 0);
	const chartCategories = categoryVotes.map((c) => ({
		...c,
		isHighlighted: c.votes === maxVotes && maxVotes > 0,
	}));

	return (
		<div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
			{/* Credit balance banner */}
			<div className="mb-6 md:mb-8 p-4 md:p-6 bg-surface-alt border border-divider rounded-lg">
				<div className="flex items-center justify-between gap-4">
					<div>
						<p className="text-sm text-content-secondary mb-1">Solde de crédits</p>
						<p className="text-3xl font-semibold text-content">
							{user.creditBalance ?? 0}
						</p>
					</div>
					<Button type="button" variant="filled" className="px-6 py-2.5">
						Recharger
					</Button>
				</div>
				{(user?.creditBalance ?? 0) < 15 && (
					<div className="mt-4 p-3 bg-crownd-amber-dim border border-crownd-amber/20 rounded text-sm text-crownd-amber">
						⚠️ Votre solde est faible. Rechargez pour créer de nouveaux événements.
					</div>
				)}
			</div>

			{/* Welcome */}
			<div className="mb-6">
				<h2 className="text-2xl font-semibold text-content mb-2">
					Bienvenue, {user.name}
				</h2>
				<p className="text-content-secondary">
					Gérez vos événements de vote et suivez les résultats en temps réel.
				</p>
			</div>

			{/* KPI Grid */}
			<div className="mb-6">
				<KpiGrid {...kpis} />
			</div>

			{/* Two-column layout */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
				{/* Left column (2/3) */}
				<div className="lg:col-span-2 space-y-6">
					{chartCategories.length > 0 ? (
						<VotesChart categories={chartCategories} />
					) : (
						<div className="rounded-lg border border-gray-200 dark:border-[#1E1E1E] bg-white dark:bg-[#141414] p-10 text-center text-sm text-content-secondary">
							Aucune donnée de vote disponible pour le moment.
						</div>
					)}
					{leaderboard.length > 0 ? (
						<Leaderboard items={leaderboard} maxRank={5} />
					) : (
						<div className="rounded-lg border border-gray-200 dark:border-[#1E1E1E] bg-white dark:bg-[#141414] p-10 text-center text-sm text-content-secondary">
							Aucun vote enregistré pour le moment.
						</div>
					)}
				</div>

				{/* Right column (1/3) */}
				<div className="space-y-6">
					<RevenuePanel {...revenue} />
					{categoriesConfig.length > 0 && (
						<CategoriesConfig
							categories={categoriesConfig}
							onToggleCategory={handleToggleCategory}
						/>
					)}
				</div>
			</div>

			{/* Events Table */}
			{eventsTable.length > 0 && (
				<div className="mb-6">
					<EventsTable
						events={eventsTable}
						onViewEvent={handleViewEvent}
						onEditEvent={handleEditEvent}
					/>
				</div>
			)}

			{eventsTable.length === 0 && (
				<div className="rounded-lg border border-dashed border-divider p-12 text-center">
					<p className="text-content-secondary mb-4">Vous n'avez pas encore créé d'événement.</p>
					<Button
						type="button"
						variant="filled"
						onClick={() => navigate({ to: "/organizer/events/new" })}
					>
						Créer mon premier événement
					</Button>
				</div>
			)}
		</div>
	);
}
