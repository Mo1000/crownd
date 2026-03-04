import {
	LayoutDashboard,
	Calendar,
	Wallet,
	TrendingUp,
	Settings,
	Plus,
} from "lucide-react";
import type { NavItem } from "../SidebarNavItem";

export const getOrganizerNavItems = (creditBalance?: number): NavItem[] => [
	{
		label: "Dashboard",
		icon: LayoutDashboard,
		to: "/organizer/dashboard",
	},
	{
		label: "Événements",
		icon: Calendar,
		children: [
			{
				label: "Tous les événements",
				to: "/organizer/events",
			},
			{
				label: "Créer un événement",
				to: "/organizer/events/new",
				icon: Plus,
			},
		],
	},
	{
		label: "Crédits",
		icon: Wallet,
		to: "/organizer/credits",
		badge: creditBalance,
	},
	{
		label: "Revenus",
		icon: TrendingUp,
		to: "/organizer/revenue",
	},
	{
		label: "Paramètres",
		icon: Settings,
		to: "/organizer/settings",
	},
];
