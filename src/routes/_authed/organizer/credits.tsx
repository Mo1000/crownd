import { createFileRoute } from "@tanstack/react-router";
import { Wallet, ArrowDownLeft, ArrowUpRight, Gift, Package, ExternalLink } from "lucide-react";
import moment from "moment";
import { LoadingState, ErrorState } from "#/components/states";
import { useOrganizerCredits } from "#/services/hook/queries/organizer.service";
import { CreditTransactionTypeEnum } from "#/enums/credit.enum";

export const Route = createFileRoute("/_authed/organizer/credits")({
	component: CreditsPage,
});

const formatFCFA = (amount: number) =>
	new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";

function typeConfig(type: CreditTransactionTypeEnum) {
	switch (type) {
		case CreditTransactionTypeEnum.PURCHASE:
			return {
				label: "Achat de crédits",
				icon: ArrowDownLeft,
				color: "text-crownd-green",
				bg: "bg-crownd-green-dim",
				sign: "+",
			};
		case CreditTransactionTypeEnum.DEDUCTION:
			return {
				label: "Déduction événement",
				icon: ArrowUpRight,
				color: "text-crownd-red",
				bg: "bg-crownd-red-dim",
				sign: "-",
			};
		case CreditTransactionTypeEnum.MANUAL:
			return {
				label: "Ajout manuel",
				icon: Gift,
				color: "text-crownd-blue",
				bg: "bg-crownd-blue-dim",
				sign: "+",
			};
		default:
			return {
				label: type,
				icon: Wallet,
				color: "text-content-secondary",
				bg: "bg-surface-alt",
				sign: "",
			};
	}
}

function CreditsPage() {
	const { data, isLoading, isError, refetch } = useOrganizerCredits();

	if (isLoading) return <LoadingState />;
	if (isError) return <ErrorState onRetry={refetch} />;

	const { balance, transactions, packs } = data!;

	return (
		<div className="p-6 space-y-8 max-w-5xl mx-auto">
			{/* Header */}
			<div>
				<h1 className="text-2xl font-bold text-content font-sans">Crédits</h1>
				<p className="text-sm text-content-secondary mt-1">
					Gérez votre solde et consultez l'historique de vos transactions
				</p>
			</div>

			{/* Balance card */}
			<div className="rounded-xl border border-crownd-blue-border bg-crownd-blue-dim p-6 flex items-center justify-between">
				<div>
					<p className="text-sm font-medium text-crownd-blue mb-1">Solde actuel</p>
					<p className="text-5xl font-bold text-content">
						{balance}
						<span className="text-xl font-medium text-content-secondary ml-2">crédits</span>
					</p>
					{balance < 15 && (
						<p className="mt-2 text-sm text-crownd-amber font-medium">
							⚠️ Solde bas — rechargez pour continuer à créer des événements
						</p>
					)}
				</div>
				<div className="w-16 h-16 rounded-full bg-crownd-blue-dim border border-crownd-blue-border flex items-center justify-center shrink-0">
					<Wallet className="w-8 h-8 text-crownd-blue" />
				</div>
			</div>

			{/* Credit packs */}
			<section>
				<div className="flex items-center gap-2 mb-4">
					<Package className="w-5 h-5 text-content-subtle" />
					<h2 className="text-lg font-semibold text-content font-sans">Recharger</h2>
				</div>

				{packs.length === 0 ? (
					<p className="text-sm text-content-secondary">Aucun pack disponible pour le moment.</p>
				) : (
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
						{packs.map((pack) => (
							<div
								key={pack.id}
								className="rounded-xl border border-divider bg-surface p-5 flex flex-col gap-3 hover:border-crownd-blue-border transition-colors"
							>
								<div>
									<p className="font-bold text-content">{pack.name}</p>
									<p className="text-3xl font-bold text-crownd-blue mt-1">
										{pack.creditCount}
										<span className="text-sm font-medium text-content-secondary ml-1">crédits</span>
									</p>
								</div>
								<p className="text-sm text-content-secondary">{formatFCFA(pack.price)}</p>
								<button
									type="button"
									className="mt-auto w-full py-2 rounded-sm bg-crownd-blue text-white text-sm font-semibold hover:bg-crownd-blue-light transition-colors flex items-center justify-center gap-2"
									onClick={() => {
										// Payment integration (Fedapay/PayDunya) — coming soon
										alert("Intégration paiement Mobile Money à venir.");
									}}
								>
									Acheter
									<ExternalLink className="w-3.5 h-3.5" />
								</button>
							</div>
						))}
					</div>
				)}
			</section>

			{/* Transaction history */}
			<section>
				<div className="flex items-center gap-2 mb-4">
					<Wallet className="w-5 h-5 text-content-subtle" />
					<h2 className="text-lg font-semibold text-content font-sans">Historique</h2>
					<span className="ml-auto text-xs text-content-subtle">
						{transactions.length} transaction{transactions.length !== 1 ? "s" : ""}
					</span>
				</div>

				{transactions.length === 0 ? (
					<div className="rounded-xl border border-dashed border-divider p-10 text-center">
						<Wallet className="w-10 h-10 text-content-subtle mx-auto mb-3" />
						<p className="text-sm text-content-secondary">Aucune transaction pour le moment</p>
					</div>
				) : (
					<div className="rounded-xl border border-divider bg-surface overflow-hidden">
						{transactions.map((tx, i) => {
							const cfg = typeConfig(tx.type as CreditTransactionTypeEnum);
							const Icon = cfg.icon;
							const isLast = i === transactions.length - 1;
							return (
								<div
									key={tx.id}
									className={`flex items-center gap-4 px-5 py-4 hover:bg-hover transition-colors ${!isLast ? "border-b border-divider" : ""}`}
								>
									{/* Icon */}
									<div className={`w-9 h-9 rounded-full ${cfg.bg} flex items-center justify-center shrink-0`}>
										<Icon className={`w-4 h-4 ${cfg.color}`} />
									</div>

									{/* Description */}
									<div className="flex-1 min-w-0">
										<p className="text-sm font-medium text-content truncate">
											{tx.description ?? cfg.label}
										</p>
										<p className="text-xs text-content-subtle mt-0.5">
											{moment(tx.createdAt).fromNow()}
											{tx.paymentRef && (
												<span className="ml-2 font-mono opacity-60">{tx.paymentRef}</span>
											)}
										</p>
									</div>

									{/* Credits */}
									<div className="text-right shrink-0">
										<p className={`text-sm font-bold ${cfg.color}`}>
											{cfg.sign}{tx.creditCount} crédits
										</p>
										{tx.amount > 0 && (
											<p className="text-xs text-content-subtle mt-0.5">
												{formatFCFA(tx.amount)}
											</p>
										)}
									</div>
								</div>
							);
						})}
					</div>
				)}
			</section>
		</div>
	);
}
