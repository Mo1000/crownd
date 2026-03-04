interface LeaderboardItem {
	rank: number;
	nomineeId: number;
	nomineeName: string;
	nomineeEmoji?: string;
	categoryName: string;
	votes: number;
	percentage: number;
}

interface LeaderboardProps {
	items: LeaderboardItem[];
	maxRank?: number;
}

export function Leaderboard({ items, maxRank = 10 }: LeaderboardProps) {
	const displayItems = items.slice(0, maxRank);

	const getRankBadgeStyles = (rank: number) => {
		switch (rank) {
			case 1:
				return "bg-[#FFD700]/10 text-[#FFD700] border-[#FFD700]/30 font-extrabold";
			case 2:
				return "bg-[#C0C0C0]/10 text-[#C0C0C0] border-[#C0C0C0]/30 font-bold";
			case 3:
				return "bg-[#CD7F32]/10 text-[#CD7F32] border-[#CD7F32]/30 font-bold";
			default:
				return "bg-gray-100 dark:bg-[#1E1E1E] text-gray-600 dark:text-[#6B6B6B] border-gray-200 dark:border-[#2E2E2E] font-semibold";
		}
	};

	return (
		<div className="rounded-lg border border-gray-200 dark:border-[#1E1E1E] bg-white dark:bg-[#141414] overflow-hidden">
			<div className="px-5 py-4 border-b border-gray-200 dark:border-[#1E1E1E]">
				<h3 className="text-sm font-bold text-gray-900 dark:text-[#FAFAFA]">
					Classement temps réel
				</h3>
			</div>
			<div className="p-5">
				<div className="space-y-3">
					{displayItems.map((item) => (
						<div
							key={item.nomineeId}
							className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-[#0A0A0A] border border-gray-100 dark:border-[#1E1E1E] hover:border-[#1A6BFF]/30 dark:hover:border-[#1A6BFF]/30 transition-colors"
						>
							{/* Rank Badge */}
							<div
								className={`flex-shrink-0 w-8 h-8 rounded-full border flex items-center justify-center text-xs ${getRankBadgeStyles(item.rank)}`}
							>
								#{item.rank}
							</div>

							{/* Nominee Info */}
							<div className="flex-1 min-w-0">
								<div className="flex items-center gap-2 mb-1">
									{item.nomineeEmoji && (
										<span className="text-base">{item.nomineeEmoji}</span>
									)}
									<span className="font-semibold text-sm text-gray-900 dark:text-[#FAFAFA] truncate">
										{item.nomineeName}
									</span>
								</div>
								<div className="text-[10px] text-gray-500 dark:text-[#6B6B6B] mb-1.5">
									{item.categoryName}
								</div>

								{/* Progress Bar */}
								<div className="relative h-1.5 bg-gray-200 dark:bg-[#1E1E1E] rounded-full overflow-hidden">
									<div
										className="absolute top-0 left-0 h-full bg-[#1A6BFF] rounded-full transition-all"
										style={{ width: `${item.percentage}%` }}
									/>
								</div>
							</div>

							{/* Vote Count & Percentage */}
							<div className="flex-shrink-0 text-right">
								<div className="text-sm font-bold text-[#1A6BFF]">
									{item.votes.toLocaleString("fr-FR")}
								</div>
								<div className="text-[10px] text-gray-500 dark:text-[#6B6B6B]">
									{item.percentage.toFixed(1)}%
								</div>
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
