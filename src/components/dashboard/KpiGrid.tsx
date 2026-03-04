import { TrendingUp, DollarSign, Grid3x3, Calendar } from "lucide-react";
import { KpiCard } from "./KpiCard";

interface KpiGridProps {
	totalVotes: number;
	votesToday: number;
	revenueNet: number;
	activeCategories: number;
	totalCategories: number;
	daysRemaining: number;
	closingDate: string;
}

export function KpiGrid({
	totalVotes,
	votesToday,
	revenueNet,
	activeCategories,
	totalCategories,
	daysRemaining,
	closingDate,
}: KpiGridProps) {
	return (
		<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
			<KpiCard
				label="Votes totaux"
				value={totalVotes.toLocaleString("fr-FR")}
				trend={{
					label: `+${votesToday} aujourd'hui`,
					type: "up",
				}}
				icon={TrendingUp}
				valueColor="blue"
				iconBg="blue"
			/>
			<KpiCard
				label="Revenus nets"
				value={revenueNet.toLocaleString("fr-FR")}
				trend={{
					label: "FCFA nets",
					type: "up",
				}}
				icon={DollarSign}
				valueColor="green"
				iconBg="green"
			/>
			<KpiCard
				label="Catégories actives"
				value={activeCategories}
				trend={{
					label: `sur ${totalCategories} configurées`,
					type: "neutral",
				}}
				icon={Grid3x3}
				valueColor="amber"
				iconBg="amber"
			/>
			<KpiCard
				label="Jours restants"
				value={daysRemaining}
				trend={{
					label: `Clôture ${closingDate}`,
					type: "neutral",
				}}
				icon={Calendar}
				valueColor="default"
				iconBg="grey"
			/>
		</div>
	);
}
