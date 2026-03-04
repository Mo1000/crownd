import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";

interface StepVoteSettingsProps {
	data: {
		voteType: "free" | "paid";
		pricePerVote: number;
		requireAccount: boolean;
		identificationMethod: "email" | "phone" | "both";
		juryEnabled: boolean;
		juryWeight: number;
		publicResults: boolean;
	};
	onUpdate: (data: Partial<StepVoteSettingsProps["data"]>) => void;
	onNext: () => void;
	onBack: () => void;
	isFirstStep: boolean;
	isLastStep: boolean;
}

interface ToggleProps {
	enabled: boolean;
	onChange: (enabled: boolean) => void;
}

function Toggle({ enabled, onChange }: ToggleProps) {
	return (
		<button
			type="button"
			onClick={() => onChange(!enabled)}
			className={`w-[42px] h-[24px] rounded-full relative transition-colors ${
				enabled ? "bg-crownd-blue" : "bg-(--bg-tertiary)"
			}`}
		>
			<div
				className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all shadow-sm ${
					enabled ? "left-[22px]" : "left-0.5"
				}`}
			/>
		</button>
	);
}

export function StepVoteSettings({
	data,
	onUpdate,
	onNext,
	onBack,
}: StepVoteSettingsProps) {
	return (
		<div className="space-y-6">
			{/* Title */}
			<div>
				<h2 className="text-xl font-bold text-(--text-primary) mb-1">
					Paramètres de vote
				</h2>
				<p className="text-sm text-(--text-secondary)">
					Configurez les règles et options de vote
				</p>
			</div>

			{/* Card */}
			<div className="rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-6 space-y-6 shadow-sm">
				{/* Vote type */}
				<div>
					<Label className="text-sm font-semibold mb-3 block">
						Type de vote
					</Label>
					<div className="grid grid-cols-2 gap-3">
						<button
							type="button"
							onClick={() => onUpdate({ voteType: "free" })}
							className={`p-4 rounded-lg border-2 text-left transition-all ${
								data.voteType === "free"
									? "border-crownd-blue bg-crownd-blue-dim"
									: "border-(--border-primary) hover:border-(--border-secondary)"
							}`}
						>
							<div className="font-semibold text-sm mb-1">Votes gratuits</div>
							<div className="text-xs text-(--text-tertiary)">
								Pas de paiement requis
							</div>
						</button>
						<button
							type="button"
							onClick={() => onUpdate({ voteType: "paid" })}
							className={`p-4 rounded-lg border-2 text-left transition-all ${
								data.voteType === "paid"
									? "border-crownd-blue bg-crownd-blue-dim"
									: "border-(--border-primary) hover:border-(--border-secondary)"
							}`}
						>
							<div className="font-semibold text-sm mb-1">Votes payants</div>
							<div className="text-xs text-(--text-tertiary)">
								Les votants achètent des packs
							</div>
						</button>
					</div>
				</div>

				{/* Price per vote (if paid) */}
				{data.voteType === "paid" && (
					<div className="space-y-2">
						<Label htmlFor="pricePerVote" className="text-sm font-semibold">
							Prix par vote (FCFA)
						</Label>
						<Input
							id="pricePerVote"
							type="number"
							min="50"
							step="50"
							value={data.pricePerVote}
							onChange={(e) =>
								onUpdate({ pricePerVote: Number(e.target.value) })
							}
						/>
						<p className="text-xs text-(--text-tertiary)">
							Minimum: 50 FCFA par vote
						</p>
					</div>
				)}

				{/* Require account */}
				<div className="flex items-center justify-between py-3 border-t border-(--border-primary)">
					<div>
						<div className="text-sm font-semibold mb-0.5">Compte requis</div>
						<div className="text-xs text-(--text-tertiary)">
							Les votants doivent créer un compte
						</div>
					</div>
					<Toggle
						enabled={data.requireAccount}
						onChange={(enabled) => onUpdate({ requireAccount: enabled })}
					/>
				</div>

				{/* Identification method */}
				<div>
					<Label className="text-sm font-semibold mb-3 block">
						Identification du votant
					</Label>
					<div className="grid grid-cols-3 gap-3">
						{["email", "phone", "both"].map((method) => (
							<button
								key={method}
								type="button"
								onClick={() =>
									onUpdate({
										identificationMethod: method as typeof data.identificationMethod,
									})
								}
								className={`px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all ${
									data.identificationMethod === method
										? "border-crownd-blue bg-crownd-blue-dim text-crownd-blue"
										: "border-(--border-primary) text-(--text-secondary) hover:border-(--border-secondary)"
								}`}
							>
								{method === "email"
									? "Email"
									: method === "phone"
										? "Téléphone"
										: "Les deux"}
							</button>
						))}
					</div>
				</div>

				{/* Jury system */}
				<div className="space-y-4 pt-3 border-t border-(--border-primary)">
					<div className="flex items-center justify-between">
						<div>
							<div className="text-sm font-semibold mb-0.5">Système jury</div>
							<div className="text-xs text-(--text-tertiary)">
								Combiner votes publics et jury professionnel
							</div>
						</div>
						<Toggle
							enabled={data.juryEnabled}
							onChange={(enabled) => onUpdate({ juryEnabled: enabled })}
						/>
					</div>

					{data.juryEnabled && (
						<div className="space-y-2 pl-4 border-l-2 border-crownd-blue-border">
							<Label htmlFor="juryWeight" className="text-sm font-semibold">
								Pondération du jury (%)
							</Label>
							<div className="flex items-center gap-3">
								<input
									id="juryWeight"
									type="range"
									min="0"
									max="100"
									step="10"
									value={data.juryWeight}
									onChange={(e) =>
										onUpdate({ juryWeight: Number(e.target.value) })
									}
									className="flex-1"
								/>
								<div className="w-12 text-right font-bold text-crownd-blue">
									{data.juryWeight}%
								</div>
							</div>
							<p className="text-xs text-(--text-tertiary)">
								Public: {100 - data.juryWeight}% · Jury: {data.juryWeight}%
							</p>
						</div>
					)}
				</div>

				{/* Public results */}
				<div className="flex items-center justify-between py-3 border-t border-(--border-primary)">
					<div>
						<div className="text-sm font-semibold mb-0.5">
							Résultats publics
						</div>
						<div className="text-xs text-(--text-tertiary)">
							Afficher le classement en temps réel
						</div>
					</div>
					<Toggle
						enabled={data.publicResults}
						onChange={(enabled) => onUpdate({ publicResults: enabled })}
					/>
				</div>
			</div>

			{/* Actions */}
			<div className="flex items-center justify-between pt-4">
				<Button
					type="button"
					onClick={onBack}
					variant="outline"
					className="font-semibold"
				>
					← Retour
				</Button>
				<Button
					type="button"
					onClick={onNext}
					className="bg-crownd-blue hover:bg-crownd-blue-light text-white font-semibold px-6"
				>
					Suivant →
				</Button>
			</div>
		</div>
	);
}
