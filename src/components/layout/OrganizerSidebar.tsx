import { Link, useRouterState } from "@tanstack/react-router";
import {
	LayoutDashboard,
	Calendar,
	Wallet,
	TrendingUp,
	Settings,
	Plus,
	ChevronDown,
} from "lucide-react";
import { useRootStore } from "#/stores/root.store";
import { useState } from "react";
import ThemeToggle from "#/components/ThemeToggle";

interface NavItem {
	label: string;
	icon: React.ComponentType<{ className?: string }>;
	to?: string;
	badge?: string | number;
	children?: {
		label: string;
		to: string;
		icon?: React.ComponentType<{ className?: string }>;
	}[];
}

export function OrganizerSidebar() {
	const user = useRootStore.use.user();
	const router = useRouterState();
	const [expandedItems, setExpandedItems] = useState<string[]>(["events"]);

	const navItems: NavItem[] = [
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
			badge: user?.creditBalance,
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

	const toggleExpanded = (label: string) => {
		setExpandedItems((prev) =>
			prev.includes(label)
				? prev.filter((item) => item !== label)
				: [...prev, label],
		);
	};

	const isActive = (path: string) => {
		return router.location.pathname === path;
	};

	const isParentActive = (children?: NavItem["children"]) => {
		if (!children) return false;
		return children.some((child) => isActive(child.to));
	};

	return (
		<aside className="hidden md:flex md:flex-col md:w-60 lg:w-[220px] border-r border-(--border-primary) bg-(--bg-primary) flex-shrink-0">
			{/* Logo */}
			<div className="px-6 py-5 border-b border-(--border-primary)">
				<Link
					to="/organizer/dashboard"
					className="text-2xl font-light tracking-tight font-['Cormorant_Garamond'] text-(--text-primary)"
				>
					Crow
					<em className="not-italic font-semibold text-(--crownd-blue)">nd</em>
				</Link>
			</div>

			{/* Navigation */}
			<nav className="flex-1 px-3 py-4 overflow-y-auto">
				<div className="space-y-1">
					{navItems.map((item) => {
						const hasChildren = item.children && item.children.length > 0;
						const isExpanded = expandedItems.includes(item.label);
						const active = item.to
							? isActive(item.to)
							: isParentActive(item.children);

						if (hasChildren) {
							return (
								<div key={item.label}>
									<button
										type="button"
										onClick={() => toggleExpanded(item.label)}
										className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
											active
												? "bg-(--selected-bg) text-(--selected-text)"
												: "text-(--text-secondary) hover:bg-(--hover-bg)"
										}`}
									>
										<div className="flex items-center gap-3">
											<item.icon className="w-4 h-4" />
											<span>{item.label}</span>
										</div>
										<ChevronDown
											className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
										/>
									</button>

									{isExpanded && (
										<div className="ml-4 mt-1 space-y-1">
											{item.children?.map((child) => (
												<Link
													key={child.to}
													to={child.to}
													className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
														isActive(child.to)
															? "bg-(--selected-bg) text-(--selected-text) font-medium"
															: "text-(--text-tertiary) hover:bg-(--hover-bg) hover:text-(--text-primary)"
													}`}
												>
													{child.icon && <child.icon className="w-3.5 h-3.5" />}
													<span>{child.label}</span>
												</Link>
											))}
										</div>
									)}
								</div>
							);
						}

						return (
							<Link
								key={item.label}
								to={item.to || "#"}
								className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
									active
										? "bg-(--selected-bg) text-(--selected-text)"
										: "text-(--text-secondary) hover:bg-(--hover-bg)"
								}`}
							>
								<div className="flex items-center gap-3">
									<item.icon className="w-4 h-4" />
									<span>{item.label}</span>
								</div>
								{item.badge !== undefined && (
									<span className="px-2 py-0.5 text-xs font-semibold bg-(--crownd-blue) text-white rounded-full">
										{item.badge}
									</span>
								)}
							</Link>
						);
					})}
				</div>
			</nav>

			{/* User info + Theme Toggle */}
			<div className="px-3 py-4 border-t border-(--border-primary)">
				{/* Theme Toggle */}
				<div className="mb-3 flex justify-center">
					<ThemeToggle variant="circle-blur" start="top-right" />
				</div>

				{/* User Info */}
				<div className="px-3 py-2 rounded-lg bg-(--bg-tertiary)">
					<div className="flex items-center gap-3">
						<div className="w-8 h-8 rounded-full bg-(--crownd-blue) flex items-center justify-center text-white text-sm font-semibold">
							{user?.name?.charAt(0).toUpperCase()}
						</div>
						<div className="flex-1 min-w-0">
							<p className="text-sm font-medium text-(--text-primary) truncate">
								{user?.name}
							</p>
							<p className="text-xs text-(--text-muted) truncate">
								{user?.email}
							</p>
						</div>
					</div>
				</div>
			</div>
		</aside>
	);
}
