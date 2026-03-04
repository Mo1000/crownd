import { Link } from "@tanstack/react-router";

interface SidebarBrandingProps {
	to: string;
	className?: string;
}

export function SidebarBranding({ to, className }: SidebarBrandingProps) {
	return (
		<div className={className}>
			<Link
				to={to}
				className="text-2xl font-light tracking-tight font-['Cormorant_Garamond'] text-(--text-primary) hover:opacity-80 transition-opacity"
			>
				Crow
				<em className="not-italic font-semibold text-(--crownd-blue)">nd</em>
			</Link>
		</div>
	);
}
