import { ArrowRight } from "lucide-react";

interface SettingsSummaryPanelProps {
	settings: {
		paidVotes: boolean;
		pricePerVote?: number;
		publicResults: boolean;
		jury: boolean;
	};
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

export function SettingsSummaryPanel({ settings }: SettingsSummaryPanelProps) {
	return (
		<div className="rounded-[9px] border border-divider bg-surface overflow-hidden shadow-sm">
			{/* Header */}
			<div className="flex items-center justify-between px-4 py-3.5 border-b border-divider">
				<h3 className="text-sm font-bold text-content">Paramètres</h3>
				<button
					type="button"
					className="text-[11px] font-semibold text-crownd-blue hover:underline flex items-center gap-1"
				>
					Modifier
					<ArrowRight className="w-3 h-3" />
				</button>
			</div>

			{/* Settings list */}
			<div>
				{/* Paid votes */}
				<div className="flex items-center justify-between px-4 py-2.5 border-b border-divider">
					<div>
						<div className="text-sm font-semibold text-content mb-0.5">
							Votes payants
						</div>
						<div className="text-[11px] text-content-secondary">
							{settings.pricePerVote
								? `${settings.pricePerVote} FCFA / vote`
								: "Non configuré"}
						</div>
					</div>
					<Toggle enabled={settings.paidVotes} />
				</div>

				{/* Public results */}
				<div className="flex items-center justify-between px-4 py-2.5 border-b border-divider">
					<div>
						<div className="text-sm font-semibold text-content mb-0.5">
							Résultats publics
						</div>
						<div className="text-[11px] text-content-secondary">
							{settings.publicResults
								? "Visibles en temps réel"
								: "Masqués jusqu'à la fin"}
						</div>
					</div>
					<Toggle enabled={settings.publicResults} />
				</div>

				{/* Jury system */}
				<div className="flex items-center justify-between px-4 py-2.5">
					<div>
						<div className="text-sm font-semibold text-content mb-0.5">
							Système jury
						</div>
						<div className="text-[11px] text-content-secondary">
							{settings.jury ? "Activé" : "Non activé"}
						</div>
					</div>
					<Toggle enabled={settings.jury} />
				</div>
			</div>
		</div>
	);
}
