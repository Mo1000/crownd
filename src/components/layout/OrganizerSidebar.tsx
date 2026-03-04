import { useRootStore } from "#/stores/root.store";
import { AppSidebar } from "./sidebar/AppSidebar";
import { getOrganizerNavItems } from "./sidebar/config/organizer-nav";

export function OrganizerSidebar() {
	const user = useRootStore.use.user();

	const navItems = getOrganizerNavItems(user?.creditBalance);

	return (
		<AppSidebar
			brandingTo="/organizer/dashboard"
			navItems={navItems}
			userName={user?.name}
			userEmail={user?.email}
			showThemeToggle={true}
		/>
	);
}
