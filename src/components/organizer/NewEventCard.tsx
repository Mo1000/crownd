import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

export function NewEventCard() {
	return (
		<Link
			to="/organizer/events/new"
			className="rounded-[10px] border border-dashed border-(--border-secondary) overflow-hidden cursor-pointer transition-all hover:border-crownd-blue-border hover:bg-(--crownd-blue-dim) flex flex-col items-center justify-center min-h-[240px] gap-2.5"
		>
			{/* Icon */}
			<div className="w-10 h-10 rounded-[10px] bg-(--crownd-blue-dim) border border-crownd-blue-border flex items-center justify-center text-crownd-blue text-lg">
				<Plus className="w-5 h-5" />
			</div>

			{/* Label */}
			<span className="text-sm font-semibold text-(--text-tertiary) hover:text-crownd-blue transition-colors">
				Créer un événement
			</span>
		</Link>
	);
}
