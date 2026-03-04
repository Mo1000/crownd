import { createFileRoute, Outlet } from "@tanstack/react-router";
import { OrganizerSidebar } from "#/components/layout/OrganizerSidebar";
import {
	SidebarProvider,
	SidebarInset,
	SidebarTrigger,
} from "#/components/ui/sidebar";

export const Route = createFileRoute("/_authed/organizer")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<SidebarProvider>
			<OrganizerSidebar />
			<SidebarInset>
				{/* Mobile menu trigger */}
				<header className="flex h-14 items-center gap-2 border-b border-(--border-primary) px-4 md:hidden">
					<SidebarTrigger />
					<span className="font-display text-lg font-light">
						Crow<span className="font-semibold text-crownd-blue">nd</span>
					</span>
				</header>

				{/* Main content area */}
				<main className="flex-1 overflow-y-auto">
					<Outlet />
				</main>
			</SidebarInset>
		</SidebarProvider>
	);
}
