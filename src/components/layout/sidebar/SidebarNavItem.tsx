import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";

export interface NavItem {
	label: string;
	icon: LucideIcon;
	to?: string;
	badge?: string | number;
	children?: {
		label: string;
		to: string;
		icon?: LucideIcon;
	}[];
}

interface SidebarNavItemProps {
	item: NavItem;
	isActive: (path: string) => boolean;
	expandedItems: string[];
	onToggleExpand: (label: string) => void;
}

export function SidebarNavItem({
	item,
	isActive,
	expandedItems,
	onToggleExpand,
}: SidebarNavItemProps) {
	const hasChildren = item.children && item.children.length > 0;
	const isExpanded = expandedItems.includes(item.label);
	const active = item.to
		? isActive(item.to)
		: item.children?.some((child) => isActive(child.to)) || false;

	if (hasChildren) {
		return (
			<div>
				<button
					type="button"
					onClick={() => onToggleExpand(item.label)}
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
}

interface SidebarNavProps {
	items: NavItem[];
	className?: string;
}

export function SidebarNav({ items, className }: SidebarNavProps) {
	const router = useRouterState();
	const [expandedItems, setExpandedItems] = useState<string[]>(["Événements"]);

	const isActive = (path: string) => {
		return router.location.pathname === path;
	};

	const toggleExpanded = (label: string) => {
		setExpandedItems((prev) =>
			prev.includes(label)
				? prev.filter((item) => item !== label)
				: [...prev, label],
		);
	};

	return (
		<nav className={className}>
			<div className="space-y-1">
				{items.map((item) => (
					<SidebarNavItem
						key={item.label}
						item={item}
						isActive={isActive}
						expandedItems={expandedItems}
						onToggleExpand={toggleExpanded}
					/>
				))}
			</div>
		</nav>
	);
}
