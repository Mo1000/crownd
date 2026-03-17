import { Plus } from "lucide-react";

interface Category {
	id: number;
	icon: string;
	name: string;
	nominees: number;
	type: "paid" | "free";
	votes: number;
	active: boolean;
}

interface CategoriesPanelProps {
	categories: Category[];
}

interface ToggleProps {
	enabled: boolean;
}

function Toggle({ enabled }: ToggleProps) {
	return (
		<div
			className={`w-[34px] h-[18px] rounded-full relative transition-colors ${
				enabled ? "bg-crownd-blue" : "bg-surface-elevated"
			}`}
		>
			<div
				className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-all ${
					enabled ? "left-[18px]" : "left-0.5"
				}`}
			/>
		</div>
	);
}

const formatNumber = (num: number): string => {
	return new Intl.NumberFormat("fr-FR").format(num);
};

export function CategoriesPanel({ categories }: CategoriesPanelProps) {
	return (
		<div className="rounded-[9px] border border-divider bg-surface overflow-hidden shadow-sm">
			{/* Header */}
			<div className="flex items-center justify-between px-4 py-3.5 border-b border-divider">
				<h3 className="text-sm font-bold text-content">Catégories</h3>
				<button
					type="button"
					className="text-[11px] font-semibold text-crownd-blue hover:underline flex items-center gap-1"
				>
					<Plus className="w-3 h-3" />
					Ajouter
				</button>
			</div>

			{/* List */}
			<div>
				{categories.map((category, index) => (
					<div
						key={category.id}
						className={`flex items-center gap-3 px-4 py-3 ${
							index < categories.length - 1 ? "border-b border-divider" : ""
						} hover:bg-hover transition-colors cursor-pointer`}
					>
						{/* Icon */}
						<div className="w-[30px] h-[30px] rounded-lg bg-surface-alt flex items-center justify-center text-sm flex-shrink-0">
							{category.icon}
						</div>

						{/* Info */}
						<div className="flex-1 min-w-0">
							<div className="text-sm font-semibold text-content mb-0.5 truncate">
								{category.name}
							</div>
							<div className="text-[11px] text-content-secondary">
								{category.nominees} nominés
							</div>
						</div>

						{/* Type badge */}
						<span
							className={`hidden sm:inline text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider flex-shrink-0 ${
								category.type === "paid"
									? "bg-crownd-blue-dim text-crownd-blue border-crownd-blue-border"
									: "bg-surface-elevated text-content-subtle border-transparent"
							}`}
						>
							{category.type === "paid" ? "Payant" : "Gratuit"}
						</span>

						{/* Votes */}
						<span
							className={`text-sm font-extrabold flex-shrink-0 min-w-[50px] text-right ${
								category.type === "paid"
									? "text-crownd-blue"
									: "text-content-subtle"
							}`}
						>
							{formatNumber(category.votes)}
						</span>

						{/* Toggle */}
						<Toggle enabled={category.active} />
					</div>
				))}
			</div>
		</div>
	);
}
