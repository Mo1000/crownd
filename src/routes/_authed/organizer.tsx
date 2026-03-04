import { createFileRoute, Outlet } from "@tanstack/react-router";
import { OrganizerSidebar } from "#/components/layout/OrganizerSidebar";

export const Route = createFileRoute("/_authed/organizer")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="flex h-screen overflow-hidden bg-white dark:bg-[#0A0A0A]">
			{/* Sidebar */}
			<OrganizerSidebar />

			{/* Main content area */}
			<main className="flex-1 overflow-y-auto">
				<Outlet />
			</main>
		</div>
	);
}
