import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/organizer/")({
	component: RouteComponent,
});

function RouteComponent() {
	return <Navigate to="/organizer/dashboard" />;
}
