interface RevenuePanelProps {
	totalGross: number;
	commissionRate: number;
	commissionAmount: number;
	netAmount: number;
	paidVotes: number;
	averagePackPrice: number;
}

export function RevenuePanel({
	totalGross,
	commissionRate,
	commissionAmount,
	netAmount,
	paidVotes,
	averagePackPrice,
}: RevenuePanelProps) {
	return (
		<div className="rounded-lg border border-gray-200 dark:border-[#1E1E1E] bg-white dark:bg-[#141414] overflow-hidden">
			<div className="px-5 py-4 border-b border-gray-200 dark:border-[#1E1E1E]">
				<h3 className="text-sm font-bold text-gray-900 dark:text-[#FAFAFA]">
					Revenus
				</h3>
			</div>
			<div className="p-5">
				{/* Total */}
				<div className="mb-5 pb-4 border-b border-gray-200 dark:border-[#1E1E1E]">
					<div className="text-[10px] uppercase tracking-widest font-semibold text-gray-500 dark:text-[#6B6B6B] mb-1">
						Total brut
					</div>
					<div className="text-[32px] font-extrabold text-[#22C55E] leading-none">
						{totalGross.toLocaleString("fr-FR")}
					</div>
					<div className="text-xs text-gray-500 dark:text-[#6B6B6B] mt-1">
						FCFA collectés
					</div>
				</div>

				{/* Breakdown */}
				<div className="space-y-2.5">
					<div className="flex justify-between items-center text-xs">
						<span className="text-gray-600 dark:text-[#6B6B6B]">
							Commission Crownd ({commissionRate}%)
						</span>
						<span className="font-bold text-[#EF4444]">
							- {commissionAmount.toLocaleString("fr-FR")}
						</span>
					</div>
					<div className="flex justify-between items-center text-xs">
						<span className="text-gray-600 dark:text-[#6B6B6B]">
							Reversement net
						</span>
						<span className="font-bold text-[#22C55E]">
							{netAmount.toLocaleString("fr-FR")}
						</span>
					</div>
					<div className="flex justify-between items-center text-xs">
						<span className="text-gray-600 dark:text-[#6B6B6B]">
							Votes payants
						</span>
						<span className="font-bold text-[#1A6BFF]">
							{paidVotes.toLocaleString("fr-FR")} votes
						</span>
					</div>
					<div className="flex justify-between items-center text-xs">
						<span className="text-gray-600 dark:text-[#6B6B6B]">
							Prix moyen / pack
						</span>
						<span className="font-bold text-gray-900 dark:text-[#FAFAFA]">
							{averagePackPrice.toLocaleString("fr-FR")} FCFA
						</span>
					</div>
				</div>
			</div>
		</div>
	);
}
