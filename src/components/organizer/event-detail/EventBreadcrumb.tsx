type EventStatus = "live" | "draft" | "closed";

interface EventBreadcrumbProps {
	eventName: string;
	status: EventStatus;
}

const statusConfig = {
	live: {
		label: "Live",
		className: "bg-crownd-green-dim text-crownd-green border-[#22C55E]/20",
	},
	draft: {
		label: "Brouillon",
		className: "bg-white/5 text-(--text-tertiary)",
	},
	closed: {
		label: "Clôturé",
		className: "bg-crownd-amber-dim text-crownd-amber border-[#F59E0B]/20",
	},
};

export function EventBreadcrumb({ eventName, status }: EventBreadcrumbProps) {
	const statusStyle = statusConfig[status];

	return (
		<div className="flex items-center gap-2 text-xs mb-5">
			<span className="text-(--text-tertiary)">Événements</span>
			<span className="text-(--text-tertiary) opacity-30">›</span>
			<span className="font-semibold text-(--text-primary)">{eventName}</span>
			<span
				className={`flex items-center gap-1.5 text-[9px] font-bold tracking-wider uppercase px-2 py-1 rounded-md border ${statusStyle.className} ml-1.5`}
			>
				<span className="w-1.5 h-1.5 rounded-full bg-current" />
				{statusStyle.label}
			</span>
		</div>
	);
}
