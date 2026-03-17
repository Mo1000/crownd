import Logo from "#/components/ui/Logo";

interface SidebarBrandingProps {
	to: string;
	className?: string;
}

export function SidebarBranding({ to, className }: SidebarBrandingProps) {
	return (
		<Logo to={to} size="md" showIcon={false} className={className} />
	);
}
