import { TrendingUp, DollarSign, Grid3x3, Clock } from "lucide-react";

interface EventKpiStripProps {
	votes: {
		total: number;
		todayIncrease: number;
	};
	revenue: {
		net: number;
		trend: "up" | "down" | "neutral";
	};
	categoriesActive: number;
	categoriesTotal: number;
	daysRemaining: number;
	closingDate: string;
}

const formatNumber = (num: number): string => {
	return new Intl.NumberFormat("fr-FR").format(num);
};

export function EventKpiStrip({
	votes,
	revenue,
	categoriesActive,
	categoriesTotal,
	daysRemaining,
	closingDate,
}: EventKpiStripProps) {
	return (
		<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
			{/* Votes totaux */}
			<div className="rounded-[9px] border border-(--border-primary) bg-(--bg-primary) p-4 shadow-sm">
				<div className="flex items-center justify-between mb-2.5">
					<span className="text-[11px] font-medium text-(--text-secondary)">
						Votes totaux
					</span>
					<div className="w-[27px] h-[27px] rounded-lg bg-(--crownd-blue-dim) flex items-center justify-center">
						<TrendingUp className="w-3 h-3 text-crownd-blue" />
					</div>
				</div>
				<div className="text-2xl font-extrabold leading-none mb-1 text-crownd-blue">
					{formatNumber(votes.total)}
				</div>
				<div className="text-[11px] font-semibold text-crownd-green">
					↑ +{votes.todayIncrease} aujourd'hui
				</div>
			</div>

			{/* Revenus nets */}
			<div className="rounded-[9px] border border-(--border-primary) bg-(--bg-primary) p-4 shadow-sm">
				<div className="flex items-center justify-between mb-2.5">
					<span className="text-[11px] font-medium text-(--text-secondary)">
						Revenus nets
					</span>
					<div className="w-[27px] h-[27px] rounded-lg bg-(--crownd-green-dim) flex items-center justify-center">
						<DollarSign className="w-3 h-3 text-crownd-green" />
					</div>
				</div>
				<div className="text-2xl font-extrabold leading-none mb-1 text-crownd-green">
					{formatNumber(revenue.net)}
				</div>
				<div className="text-[11px] font-semibold text-crownd-green">
					FCFA nets
				</div>
			</div>

			{/* Catégories actives */}
			<div className="rounded-[9px] border border-(--border-primary) bg-(--bg-primary) p-4 shadow-sm">
				<div className="flex items-center justify-between mb-2.5">
					<span className="text-[11px] font-medium text-(--text-secondary)">
						Catégories actives
					</span>
					<div className="w-[27px] h-[27px] rounded-lg bg-(--crownd-amber-dim) flex items-center justify-center">
						<Grid3x3 className="w-3 h-3 text-crownd-amber" />
					</div>
				</div>
				<div className="text-2xl font-extrabold leading-none mb-1 text-crownd-amber">
					{categoriesActive}
				</div>
				<div className="text-[11px] font-semibold text-(--text-tertiary)">
					sur {categoriesTotal} configurées
				</div>
			</div>

			{/* Jours restants */}
			<div className="rounded-[9px] border border-(--border-primary) bg-(--bg-primary) p-4 shadow-sm">
				<div className="flex items-center justify-between mb-2.5">
					<span className="text-[11px] font-medium text-(--text-secondary)">
						Jours restants
					</span>
					<div className="w-[27px] h-[27px] rounded-lg bg-white/5 flex items-center justify-center">
						<Clock className="w-3 h-3 text-(--text-secondary)" />
					</div>
				</div>
				<div className="text-2xl font-extrabold leading-none mb-1 text-(--text-primary)">
					{daysRemaining}
				</div>
				<div className="text-[11px] font-semibold text-(--text-tertiary)">
					Clôture {closingDate}
				</div>
			</div>
		</div>
	);
}
