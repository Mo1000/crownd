import { ArrowRight } from "lucide-react";

interface LeaderboardItem {
	rank: number;
	emoji: string;
	name: string;
	category: string;
	votes: number;
	percentage: number;
}

interface LeaderboardPanelProps {
	leaderboard: LeaderboardItem[];
}

const formatNumber = (num: number): string => {
	return new Intl.NumberFormat("fr-FR").format(num);
};

export function LeaderboardPanel({ leaderboard }: LeaderboardPanelProps) {
	return (
		<div className="rounded-[9px] border border-(--border-primary) bg-(--bg-primary) overflow-hidden shadow-sm">
			{/* Header */}
			<div className="flex items-center justify-between px-4 py-3.5 border-b border-(--border-primary)">
				<h3 className="text-sm font-bold text-(--text-primary)">
					Classement en direct
				</h3>
				<button
					type="button"
					className="text-[11px] font-semibold text-crownd-blue hover:underline flex items-center gap-1"
				>
					Tout voir
					<ArrowRight className="w-3 h-3" />
				</button>
			</div>

			{/* List */}
			<div>
				{leaderboard.map((item, index) => (
					<div
						key={index}
						className="flex items-center gap-2.5 px-4 py-3 border-b border-(--border-primary) last:border-0 hover:bg-(--hover-bg) transition-colors cursor-pointer"
					>
						{/* Rank */}
						<div
							className={`w-[22px] h-[22px] rounded-md flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
								item.rank === 1
									? "bg-(--crownd-blue-dim) text-crownd-blue border border-crownd-blue-border"
									: "bg-white/5 text-(--text-tertiary)"
							}`}
						>
							#{item.rank}
						</div>

						{/* Emoji */}
						<div className="text-base flex-shrink-0">{item.emoji}</div>

						{/* Info */}
						<div className="flex-1 min-w-0">
							<div className="text-sm font-semibold text-(--text-primary) truncate mb-0.5">
								{item.name}
							</div>
							<div className="text-[10px] text-(--text-secondary)">
								{item.category}
							</div>
						</div>

						{/* Progress bar */}
						<div className="w-14 h-1 rounded-sm overflow-hidden bg-(--bg-tertiary) flex-shrink-0">
							<div
								className="h-full bg-crownd-blue rounded-sm"
								style={{ width: `${item.percentage}%` }}
							/>
						</div>

						{/* Stats */}
						<div className="text-right flex-shrink-0">
							<div className="text-sm font-extrabold text-crownd-blue">
								{formatNumber(item.votes)}
							</div>
							<div className="text-[10px] text-(--text-secondary)">
								{item.percentage}%
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
