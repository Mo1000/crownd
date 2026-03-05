import { Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import {
	TrendingUp,
	Users,
	Calendar,
	Vote,
	DollarSign,
	CreditCard,
	Percent,
	Flag,
	FileText,
	Settings,
	Receipt,
	Zap,
} from "lucide-react";
import { cn } from "#/lib/utils";

interface NavSection {
	label: string;
	items: NavItem[];
}

interface NavItem {
	icon: React.ElementType;
	label: string;
	href: string;
	badge?: {
		value: number;
		variant?: "blue" | "purple" | "amber";
	};
}

const navSections: NavSection[] = [
	{
		label: "Plateforme",
		items: [
			{
				icon: TrendingUp,
				label: "Vue Globale",
				href: "/admin",
			},
			{
				icon: Users,
				label: "Organisateurs",
				href: "/admin/organizers",
				badge: { value: 24, variant: "blue" },
			},
			{
				icon: Calendar,
				label: "Événements",
				href: "/admin/events",
				badge: { value: 18, variant: "blue" },
			},
			{
				icon: Vote,
				label: "Votes",
				href: "/admin/votes",
			},
		],
	},
	{
		label: "Finances",
		items: [
			{
				icon: DollarSign,
				label: "Revenus Crownd",
				href: "/admin/revenue",
			},
			{
				icon: CreditCard,
				label: "Crédits",
				href: "/admin/credits",
				badge: { value: 3, variant: "amber" },
			},
			{
				icon: Percent,
				label: "Commissions",
				href: "/admin/commissions",
			},
		],
	},
	{
		label: "Modération",
		items: [
			{
				icon: Flag,
				label: "Signalements",
				href: "/admin/reports",
				badge: { value: 2, variant: "purple" },
			},
			{
				icon: FileText,
				label: "Logs d'audit",
				href: "/admin/audit-logs",
			},
		],
	},
	{
		label: "Système",
		items: [
			{
				icon: Settings,
				label: "Configuration",
				href: "/admin/settings",
			},
			{
				icon: Receipt,
				label: "Taux & Tarifs",
				href: "/admin/pricing",
			},
		],
	},
];

export function AdminSidebar() {
	const location = useLocation();
	const [expandedSections] = useState<string[]>([
		"Plateforme",
		"Finances",
		"Modération",
		"Système",
	]);

	const isActive = (href: string) => {
		if (href === "/admin") {
			return location.pathname === "/admin";
		}
		return location.pathname.startsWith(href);
	};

	const getBadgeClasses = (variant?: "blue" | "purple" | "amber") => {
		switch (variant) {
			case "purple":
				return "bg-crownd-purple text-white";
			case "amber":
				return "bg-crownd-amber text-white";
			default:
				return "bg-crownd-blue text-white";
		}
	};

	return (
		<aside className="w-[230px] flex-shrink-0 flex flex-col bg-(--bg-secondary) border-r border-(--border-primary)">
			{/* Logo */}
			<div className="px-5 py-6 border-b border-(--border-primary)">
				<Link to="/admin" className="block">
					<div className="font-display text-[20px] font-light tracking-tight text-(--text-primary)">
						Crow
						<em className="not-italic font-semibold text-crownd-blue">nd</em>
					</div>
					<div className="inline-flex items-center gap-1.5 mt-1 px-[7px] py-[2px] bg-crownd-purple-dim border border-crownd-purple/25 rounded text-[8px] font-bold tracking-[2px] uppercase text-crownd-purple">
						Super Admin
					</div>
				</Link>
			</div>

			{/* Navigation sections */}
			<nav className="flex-1 overflow-y-auto py-4 px-3">
				{navSections.map((section) => {
					const isExpanded = expandedSections.includes(section.label);

					return (
						<div key={section.label} className="mb-5">
							{/* Section label */}
							<div className="px-2 mb-1">
								<div className="text-[9px] font-semibold tracking-[3px] uppercase text-(--text-tertiary)">
									{section.label}
								</div>
							</div>

							{/* Section items */}
							{isExpanded && (
								<div className="space-y-0.5">
									{section.items.map((item) => {
										const Icon = item.icon;
										const active = isActive(item.href);

										return (
											<Link
												key={item.href}
												to={item.href}
												className={cn(
													"flex items-center gap-2.5 px-2.5 py-[9px] rounded-lg text-[13px] font-medium transition-colors",
													active
														? "bg-crownd-blue-dim text-crownd-blue border border-crownd-blue-border"
														: "text-(--text-secondary) hover:bg-(--bg-tertiary) hover:text-(--text-primary)",
												)}
											>
												<Icon className="w-[18px] h-[18px] flex-shrink-0" />
												<span className="flex-1">{item.label}</span>
												{item.badge && (
													<span
														className={cn(
															"px-1.5 py-0.5 rounded-lg text-[10px] font-bold",
															getBadgeClasses(item.badge.variant),
														)}
													>
														{item.badge.value}
													</span>
												)}
											</Link>
										);
									})}
								</div>
							)}
						</div>
					);
				})}
			</nav>

			{/* User identity */}
			<div className="p-3 border-t border-(--border-primary)">
				<div className="flex items-center gap-2.5 p-3 rounded-[10px] bg-(--bg-tertiary)">
					<div className="w-8 h-8 rounded-lg bg-crownd-purple-dim border border-crownd-purple/25 flex items-center justify-center text-base flex-shrink-0">
						<Zap className="w-4 h-4 text-crownd-purple" />
					</div>
					<div className="flex-1 min-w-0">
						<div className="text-xs font-semibold text-(--text-primary) truncate">
							Amos Ahounou
						</div>
						<div className="text-[10px] text-crownd-purple">Smarttco · CEO</div>
					</div>
				</div>
			</div>
		</aside>
	);
}
