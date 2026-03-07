import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AdminSidebar } from "#/components/layout/sidebar/AdminSidebar";
import { UserRoleEnum } from "#/enums/user.enum";
import HeaderAdmin from "#/components/admin/HeaderAdmin";

export const Route = createFileRoute("/_authed/admin")({
  component: RouteComponent,
  beforeLoad: async ({ context }) => {
    const session = context?.session;

    if (session) {
      if (session.user.role !== UserRoleEnum.ADMIN) {
        throw redirect({ to: "/unauthorized" });
      }
    }
  },
  loader: async ({ context }) => {
    const session = context?.session;

    return { user: session.user };
  },
});

function RouteComponent() {
  return (
    <div className='flex h-full bg-(--bg-app)'>
      <AdminSidebar />

      <main className='flex-1 overflow-y-auto'>
        <div className='md:hidden'>
          <HeaderAdmin />
        </div>
        <Outlet />
      </main>
    </div>
  );
}
