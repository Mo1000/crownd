import { createFileRoute } from "@tanstack/react-router";
import { TrendingUp, Coins, Percent, TicketCheck, ArrowUpRight } from "lucide-react";
import moment from "moment";
import { LoadingState, ErrorState } from "#/components/states";
import { useOrganizerRevenue } from "#/services/hook/queries/organizer.service";
import { PaymentMethod } from "#/enums/vote.enum";

export const Route = createFileRoute("/_authed/organizer/revenue")({
	component: RevenuePage,
});

const formatFCFA = (amount: number) =>
	new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";

function RevenuePage() {
	const { data, isLoading, isError, refetch } = useOrganizerRevenue();

	if (isLoading) return <LoadingState />;
	if (isError) return <ErrorState onRetry={refetch} />;

	const { kpis, byEvent, transactions } = data!;

	return (
		<div className="p-6 space-y-8 max-w-5xl mx-auto">
			{/* Header */}
			<div>
				<h1 className="text-2xl font-bold text-content font-sans">Revenus</h1>
				<p className="text-sm text-content-secondary mt-1">
					Suivi des revenus générés par vos votes payants
				</p>
			</div>

			{/* KPI cards */}
			<div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
				<KpiCard
					label="Revenus nets"
					value={formatFCFA(kpis.totalRevenue)}
					icon={TrendingUp}
					accent="text-crownd-green"
					bg="bg-crownd-green-dim"
				/>
				<KpiCard
					label="Votes vendus"
					value={kpis.totalVotesSold.toLocaleString("fr-FR")}
					icon={TicketCheck}
					accent="text-crownd-blue"
					bg="bg-crownd-blue-dim"
				/>
				<KpiCard
					label="Transactions"
					value={kpis.totalTransactions.toLocaleString("fr-FR")}
					icon={Coins}
					accent="text-crownd-amber"
					bg="bg-crownd-amber-dim"
				/>
				<KpiCard
					label="Commission Crownd"
					value={formatFCFA(kpis.totalCommission)}
					icon={Percent}
					accent="text-crownd-purple"
					bg="bg-crownd-purple-dim"
				/>
			</div>

			{/* Per-event breakdown */}
			{byEvent.length > 0 && (
				<section>
					<h2 className="text-lg font-semibold text-content font-sans mb-4">Par événement</h2>
					<div className="rounded-xl border border-divider bg-surface overflow-hidden">
						<div className="grid grid-cols-4 px-5 py-3 border-b border-divider bg-surface-alt">
							<span className="text-xs font-semibold text-content-subtle uppercase tracking-wide col-span-2">Événement</span>
							<span className="text-xs font-semibold text-content-subtle uppercase tracking-wide text-right">Votes</span>
							<span className="text-xs font-semibold text-content-subtle uppercase tracking-wide text-right">Revenus nets</span>
						</div>
						{byEvent.map((e, i) => (
							<div
								key={e.slug}
								className={`grid grid-cols-4 px-5 py-4 hover:bg-hover transition-colors ${i < byEvent.length - 1 ? "border-b border-divider" : ""}`}
							>
								<div className="col-span-2 min-w-0">
									<p className="text-sm font-medium text-content truncate">{e.name}</p>
									<p className="text-xs text-content-subtle mt-0.5">{e.count} transaction{e.count !== 1 ? "s" : ""}</p>
								</div>
								<p className="text-sm font-medium text-content text-right self-center">
									{e.votes.toLocaleString("fr-FR")}
								</p>
								<div className="text-right self-center">
									<p className="text-sm font-bold text-crownd-green">{formatFCFA(e.revenue)}</p>
									<p className="text-xs text-content-subtle mt-0.5">-{formatFCFA(e.commission)} comm.</p>
								</div>
							</div>
						))}
					</div>
				</section>
			)}

			{/* Recent transactions */}
			<section>
				<div className="flex items-center gap-2 mb-4">
					<h2 className="text-lg font-semibold text-content font-sans">Transactions récentes</h2>
					<span className="ml-auto text-xs text-content-subtle">
						{transactions.length} sur {kpis.totalTransactions}
					</span>
				</div>

				{transactions.length === 0 ? (
					<div className="rounded-xl border border-dashed border-divider p-10 text-center">
						<TrendingUp className="w-10 h-10 text-content-subtle mx-auto mb-3" />
						<p className="text-sm text-content-secondary">Aucune transaction confirmée pour le moment</p>
						<p className="text-xs text-content-subtle mt-1">
							Les revenus apparaîtront ici une fois les paiements votants confirmés
						</p>
					</div>
				) : (
					<div className="rounded-xl border border-divider bg-surface overflow-hidden">
						{transactions.map((tx, i) => (
							<div
								key={tx.id}
								className={`flex items-center gap-4 px-5 py-4 hover:bg-hover transition-colors ${i < transactions.length - 1 ? "border-b border-divider" : ""}`}
							>
								{/* Method badge */}
								<div className={`px-2 py-1 rounded text-xs font-bold shrink-0 ${
									tx.paymentMethod === PaymentMethod.MTN
										? "bg-crownd-amber-dim text-crownd-amber"
										: "bg-crownd-blue-dim text-crownd-blue"
								}`}>
									{tx.paymentMethod === PaymentMethod.MTN ? "MTN" : "MOOV"}
								</div>

								{/* Info */}
								<div className="flex-1 min-w-0">
									<p className="text-sm font-medium text-content truncate">
										{tx.nomineeName}
										<span className="text-content-subtle font-normal"> · {tx.eventName}</span>
									</p>
									<p className="text-xs text-content-subtle mt-0.5">
										{tx.voterEmail} · {moment(tx.createdAt).fromNow()}
									</p>
								</div>

								{/* Votes + amount */}
								<div className="text-right shrink-0">
									<p className="text-sm font-bold text-crownd-green">{formatFCFA(tx.netAmount)}</p>
									<p className="text-xs text-content-subtle mt-0.5">
										{tx.voteCount} vote{tx.voteCount !== 1 ? "s" : ""}
										<span className="ml-1 flex items-center inline-flex gap-0.5">
											<ArrowUpRight className="w-3 h-3 text-crownd-red inline" />
											{formatFCFA(tx.crowndCommission)}
										</span>
									</p>
								</div>
							</div>
						))}
					</div>
				)}
			</section>
		</div>
	);
}

function KpiCard({
	label,
	value,
	icon: Icon,
	accent,
	bg,
}: {
	label: string;
	value: string;
	icon: React.ElementType;
	accent: string;
	bg: string;
}) {
	return (
		<div className="rounded-xl border border-divider bg-surface p-5">
			<div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}>
				<Icon className={`w-4 h-4 ${accent}`} />
			</div>
			<p className="text-xs font-medium text-content-subtle mb-1">{label}</p>
			<p className="text-xl font-bold text-content">{value}</p>
		</div>
	);
}
