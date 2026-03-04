import { useRootStore } from "#/stores/root.store";
import { AppSidebar } from "./sidebar/AppSidebar";
import { getAdminNavItems } from "./sidebar/config/admin-nav";

export function AdminSidebar() {
	const user = useRootStore.use.user();

	const navItems = getAdminNavItems();

	return (
		<AppSidebar
			brandingTo="/admin/dashboard"
			navItems={navItems}
			userName={user?.name}
			userEmail={user?.email}
			showThemeToggle={true}
		/>
	);
}
