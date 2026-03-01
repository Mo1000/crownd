import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
	icon?: LucideIcon;
	title: string;
	description?: string;
	action?: {
		label: string;
		onClick?: () => void;
		href?: string;
		icon?: LucideIcon;
	};
	children?: ReactNode;
}

export function EmptyState({
	icon: Icon,
	title,
	description,
	action,
	children,
}: EmptyStateProps) {
	return (
		<div className="text-center py-16 px-6">
			{/* Icon */}
			{Icon && (
				<div className="mb-6">
					<div className="w-16 h-16 bg-[#1E1E1E] rounded-full flex items-center justify-center mx-auto">
						<Icon className="w-8 h-8 text-[#6B6B6B]" />
					</div>
				</div>
			)}

			{/* Title */}
			<h3 className="text-xl font-semibold text-[#FAFAFA] mb-2">{title}</h3>

			{/* Description */}
			{description && (
				<p className="text-[#A8A8A8] mb-6 max-w-md mx-auto">{description}</p>
			)}

			{/* Custom Children */}
			{children}

			{/* Action Button */}
			{action && (
				<div className="mt-6">
					{action.href ? (
						<Link
							to={action.href}
							className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5"
						>
							{action.icon && <action.icon className="w-4 h-4" />}
							{action.label}
						</Link>
					) : (
						<button
							type="button"
							onClick={action.onClick}
							className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5"
						>
							{action.icon && <action.icon className="w-4 h-4" />}
							{action.label}
						</button>
					)}
				</div>
			)}
		</div>
	);
}
