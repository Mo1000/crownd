import type { LucideIcon } from "lucide-react";

interface KpiCardProps {
	label: string;
	value: string | number;
	trend?: {
		label: string;
		type: "up" | "neutral";
	};
	icon: LucideIcon;
	valueColor?: "blue" | "green" | "amber" | "default";
	iconBg?: "blue" | "green" | "amber" | "grey";
}

export function KpiCard({
	label,
	value,
	trend,
	icon: Icon,
	valueColor = "default",
	iconBg = "grey",
}: KpiCardProps) {
	const valueColors = {
		blue: "text-[#1A6BFF]",
		green: "text-[#22C55E]",
		amber: "text-[#F59E0B]",
		default: "text-gray-900 dark:text-[#FAFAFA]",
	};

	const iconBgColors = {
		blue: "bg-[#1A6BFF]/10",
		green: "bg-[#22C55E]/10",
		amber: "bg-[#F59E0B]/10",
		grey: "bg-black/5 dark:bg-white/5",
	};

	return (
		<div className="rounded-lg border border-gray-200 dark:border-[#1E1E1E] bg-white dark:bg-[#141414] p-5 shadow-sm">
			<div className="flex justify-between items-start mb-3">
				<span className="text-xs font-medium text-gray-500 dark:text-[#6B6B6B] tracking-wide">
					{label}
				</span>
				<div
					className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconBgColors[iconBg]}`}
				>
					<Icon className="w-4 h-4 text-current" />
				</div>
			</div>
			<div className={`text-3xl font-extrabold mb-1 ${valueColors[valueColor]}`}>
				{value}
			</div>
			{trend && (
				<div
					className={`text-xs font-semibold flex items-center gap-1 ${
						trend.type === "up" ? "text-[#22C55E]" : "text-gray-500 dark:text-[#6B6B6B]"
					}`}
				>
					{trend.type === "up" && "↑"} {trend.label}
				</div>
			)}
		</div>
	);
}
