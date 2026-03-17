import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { OrganizerSidebar } from "#/components/layout/OrganizerSidebar";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "#/components/ui/sidebar";
import { UserRoleEnum } from "#/enums/user.enum";
import Logo from "#/components/ui/Logo";

export const Route = createFileRoute("/_authed/organizer")({
  component: RouteComponent,
  beforeLoad: async ({ context }) => {
    const session = context?.session;

    if (session) {
      if (session.user.role !== UserRoleEnum.ORGANIZER) {
        throw redirect({ to: "/unauthorized" });
      }
    }
  },
});

function RouteComponent() {
  return (
    <SidebarProvider>
      <OrganizerSidebar />
      <SidebarInset>
        {/* Mobile menu trigger */}
        <header className='flex h-14 items-center gap-2 border-b border-divider px-4 md:hidden'>
          <SidebarTrigger />
          <Logo to="/organizer/dashboard" size="sm" showIcon={false} />
        </header>

        {/* Main content area */}
        <main className='flex-1 overflow-y-auto'>
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
