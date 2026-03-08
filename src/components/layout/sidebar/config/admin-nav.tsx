import {
	LayoutDashboard,
	Users,
	Calendar,
	CreditCard,
	Settings,
	BarChart3,
	ShieldCheck,
} from "lucide-react";
import type { NavItem } from "../SidebarNavItem";

export const getAdminNavItems = (): NavItem[] => [
	{
		label: "Dashboard",
		icon: LayoutDashboard,
		to: "/admin/dashboard",
	},
	{
		label: "Organisateurs",
		icon: Users,
		to: "/admin/organizers",
	},
	{
		label: "Événements",
		icon: Calendar,
		to: "/admin/events",
	},
	{
		label: "Crédits",
		icon: CreditCard,
		to: "/admin/credits",
	},
	{
		label: "Rapports",
		icon: BarChart3,
		to: "/admin/reports",
	},
	{
		label: "Admins",
		icon: ShieldCheck,
		to: "/admin/admins",
	},
	{
		label: "Paramètres",
		icon: Settings,
		to: "/admin/settings",
	},
];
