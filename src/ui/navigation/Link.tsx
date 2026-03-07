import { Link as RouterLink, type LinkProps } from "@tanstack/react-router";
import { forwardRef } from "react";

type LinkVariant =
	| "primary"
	| "secondary"
	| "muted"
	| "accent"
	| "destructive"
	| "ghost"
	| "nav";

interface CustomLinkProps extends LinkProps {
	variant?: LinkVariant;
	isActive?: boolean;
	className?: string;
}

const variantStyles: Record<LinkVariant, string> = {
	primary:
		"text-(--crownd-blue) hover:text-(--crownd-blue-light) transition-colors",
	secondary:
		"text-(--text-secondary) hover:text-(--text-primary) transition-colors",
	muted: "text-(--text-muted) hover:text-(--text-secondary) transition-colors",
	accent:
		"text-(--crownd-blue) hover:text-(--crownd-blue-light) font-medium transition-colors",
	destructive:
		"text-(--crownd-red) hover:text-red-600 transition-colors font-medium",
	ghost:
		"text-(--text-tertiary) hover:text-(--text-primary) hover:bg-(--hover-bg) px-2 py-1 rounded-md transition-all",
	nav: "text-(--text-secondary) hover:text-(--text-primary) hover:underline decoration-(--crownd-blue) decoration-2 underline-offset-4 transition-all",
};

const activeStyles: Record<LinkVariant, string> = {
	primary: "text-(--crownd-blue-dark) font-semibold",
	secondary: "text-(--text-primary) font-medium",
	muted: "text-(--text-primary) font-medium",
	accent: "text-(--crownd-blue-dark) font-bold",
	destructive: "text-(--crownd-red) font-bold",
	ghost: "bg-(--active-bg) text-(--text-primary) font-medium",
	nav: "text-(--crownd-blue) font-semibold underline decoration-(--crownd-blue) decoration-2 underline-offset-4",
};

export const Link = forwardRef<HTMLAnchorElement, CustomLinkProps>(
	({ variant = "primary", isActive = false, className = "", ...props }, ref) => {
		const variantClass = variantStyles[variant];
		const activeClass = isActive ? activeStyles[variant] : "";

		return (
			<RouterLink
				ref={ref}
				className={`${variantClass} ${activeClass} ${className}`.trim()}
				{...props}
			/>
		);
	},
);

Link.displayName = "Link";
