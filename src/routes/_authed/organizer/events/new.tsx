import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/organizer/events/new")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="p-6">
			<h1 className="text-2xl font-bold mb-4">Créer un événement</h1>
			<p className="text-(--text-secondary)">
				This will be the wizard for creating a new event (5 steps).
			</p>
		</div>
	)
}
