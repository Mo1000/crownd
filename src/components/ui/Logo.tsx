import { Link } from "@tanstack/react-router";
import { Crown } from "lucide-react";
import { cn } from "#/lib/utils";

interface LogoProps {
	to?: string;
	size?: "sm" | "md" | "lg";
	showIcon?: boolean;
	className?: string;
}

const sizeConfig = {
	sm: {
		text: "text-lg",
		icon: "w-4 h-4",
	},
	md: {
		text: "text-2xl",
		icon: "w-5 h-5",
	},
	lg: {
		text: "text-2xl md:text-3xl",
		icon: "w-6 h-6 md:w-8 md:h-8",
	},
};

const Logo = ({ to = "/", size = "lg", showIcon = true, className }: LogoProps) => {
	const cfg = sizeConfig[size];

	return (
		<Link
			to={to}
			className={cn("flex items-center gap-2 hover:opacity-80 transition-opacity", className)}
		>
			{showIcon && <Crown className={cn(cfg.icon, "text-crownd-blue shrink-0")} />}
			<span
				className={cn(
					"font-light tracking-tight font-['Cormorant_Garamond'] text-content",
					cfg.text,
				)}
			>
				Crow<em className="not-italic font-semibold text-crownd-blue">nd</em>
			</span>
		</Link>
	);
};

export default Logo;
