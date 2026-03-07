import { type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "#/lib/utils.ts";

interface StatsCardProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	stats: { value: number | string; title: string; subtitle?: ReactNode };
	condition: boolean;
	color: string;
}

const StatsCard = (props: StatsCardProps) => {
	const { stats, condition, color, children, ...rest } = props;
	return (
		<button
			{...rest}
			type="button"
			className={cn(
				"rounded-[10px] border bg-surface p-4 text-left transition-all",
				condition
					? `border-${color} shadow-lg`
					: `border-divider shadow-sm hover:border-${color}/30`,
			)}
		>
			<div className="flex items-start justify-between mb-2">
				<span className="text-[11px] font-medium text-content-secondary">
					{stats.title}
				</span>
				{children}
			</div>
			<div className={`text-xl md:text-2xl font-extrabold text-${color}`}>
				{stats.value}
			</div>
			{stats.subtitle && (
				<div className="text-[10px] text-content-subtle mt-1">
					{stats.subtitle}
				</div>
			)}
		</button>
	);
};

export default StatsCard;
