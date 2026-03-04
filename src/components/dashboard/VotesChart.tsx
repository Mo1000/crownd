interface CategoryVote {
	name: string;
	votes: number;
	isHighlighted?: boolean;
}

interface VotesChartProps {
	categories: CategoryVote[];
	onViewDetails?: () => void;
}

export function VotesChart({ categories, onViewDetails }: VotesChartProps) {
	const maxVotes = Math.max(...categories.map((c) => c.votes));

	return (
		<div className="rounded-lg border border-gray-200 dark:border-[#1E1E1E] bg-white dark:bg-[#141414] overflow-hidden">
			<div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-[#1E1E1E]">
				<h3 className="text-sm font-bold text-gray-900 dark:text-[#FAFAFA]">
					Votes par catégorie
				</h3>
				{onViewDetails && (
					<button
						type="button"
						onClick={onViewDetails}
						className="text-xs font-semibold text-[#1A6BFF] hover:text-[#4D8FFF] transition-colors"
					>
						Voir détails →
					</button>
				)}
			</div>
			<div className="p-5">
				<div className="flex items-end gap-2 h-32">
					{categories.map((category, index) => {
						const heightPercent = (category.votes / maxVotes) * 100;
						return (
							<div
								key={category.name}
								className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
							>
								<div className="relative w-full flex items-end justify-center h-28">
									<span className="absolute -top-4 text-[10px] font-bold text-[#1A6BFF]">
										{category.votes.toLocaleString("fr-FR")}
									</span>
									<div
										className={`w-full rounded-t ${
											category.isHighlighted
												? "bg-[#1A6BFF]"
												: "bg-gray-300 dark:bg-[#2E2E2E]"
										} transition-all duration-300`}
										style={{ height: `${heightPercent}%` }}
									/>
								</div>
								<div className="text-[9px] text-center text-gray-500 dark:text-[#6B6B6B] uppercase tracking-wider whitespace-nowrap overflow-hidden text-ellipsis max-w-full">
									{category.name}
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
}
