import { ExternalLink, Settings } from "lucide-react";
import { Button } from "#/ui/inputs/Button";

type EventStatus = "draft" | "active" | "closed";

interface EventTableItem {
	eventId: number;
	name: string;
	slug: string;
	status: EventStatus;
	votingOpenAt: Date;
	votingCloseAt: Date;
	totalVotes: number;
}

interface EventsTableProps {
	events: EventTableItem[];
	onViewEvent: (eventId: number) => void;
	onEditEvent: (eventId: number) => void;
}

const statusConfig = {
	active: {
		label: "Live",
		className: "bg-crownd-green-dim text-crownd-green border border-[#22C55E]/20",
	},
	draft: {
		label: "Brouillon",
		className: "bg-surface-elevated text-content-subtle",
	},
	closed: {
		label: "Clôturé",
		className: "bg-crownd-amber-dim text-crownd-amber border border-[#F59E0B]/20",
	},
};

function StatusBadge({ status }: { status: EventStatus }) {
	const cfg = statusConfig[status];
	return (
		<span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full ${cfg.className}`}>
			● {cfg.label}
		</span>
	);
}

function formatDateRange(openAt: Date, closeAt: Date) {
	const now = new Date();
	const closeDate = new Date(closeAt);

	if (now > closeDate) {
		return `Clôturé le ${closeDate.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`;
	}

	const daysRemaining = Math.ceil(
		(closeDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
	);

	if (daysRemaining === 0) return "Se termine aujourd'hui";
	if (daysRemaining === 1) return "Se termine demain";
	if (daysRemaining <= 7) return `${daysRemaining} jours restants`;

	return `${new Date(openAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} — ${closeDate.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`;
}

export function EventsTable({ events, onViewEvent, onEditEvent }: EventsTableProps) {
	return (
		<div className="rounded-lg border border-divider bg-surface overflow-hidden">
			{/* Header */}
			<div className="px-4 md:px-5 py-4 border-b border-divider">
				<h3 className="text-sm font-bold text-content">Mes événements</h3>
			</div>

			{/* Mobile: card list */}
			<div className="md:hidden divide-y divide-divider">
				{events.map((event) => (
					<div key={event.eventId} className="p-4 space-y-3">
						<div className="flex items-start justify-between gap-3">
							<div className="min-w-0">
								<p className="font-semibold text-sm text-content truncate">{event.name}</p>
								<p className="text-[11px] text-content-subtle">crownd.io/{event.slug}</p>
							</div>
							<StatusBadge status={event.status} />
						</div>
						<div className="flex items-center justify-between">
							<div className="space-y-0.5">
								<p className="text-[11px] text-content-secondary">{formatDateRange(event.votingOpenAt, event.votingCloseAt)}</p>
								<p className="text-sm font-bold text-crownd-blue">{event.totalVotes.toLocaleString("fr-FR")} votes</p>
							</div>
							<div className="flex items-center gap-2">
								<button
									type="button"
									onClick={() => onViewEvent(event.eventId)}
									className="p-2 rounded-lg border border-divider text-content-secondary hover:bg-surface-alt transition-colors"
								>
									<ExternalLink className="w-3.5 h-3.5" />
								</button>
								<button
									type="button"
									onClick={() => onEditEvent(event.eventId)}
									className="p-2 rounded-lg border border-divider text-content-secondary hover:bg-surface-alt transition-colors"
								>
									<Settings className="w-3.5 h-3.5" />
								</button>
							</div>
						</div>
					</div>
				))}
			</div>

			{/* Desktop: table */}
			<div className="hidden md:block overflow-x-auto">
				<table className="w-full">
					<thead className="border-b border-divider">
						<tr>
							<th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-content-subtle">
								Événement
							</th>
							<th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-content-subtle">
								Statut
							</th>
							<th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-content-subtle">
								Période
							</th>
							<th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-content-subtle">
								Votes
							</th>
							<th className="px-5 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-content-subtle">
								Actions
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-divider">
						{events.map((event) => (
							<tr key={event.eventId} className="hover:bg-hover transition-colors">
								<td className="px-5 py-4">
									<div className="font-semibold text-sm text-content">{event.name}</div>
									<div className="text-[10px] text-content-subtle">crownd.io/{event.slug}</div>
								</td>
								<td className="px-5 py-4">
									<StatusBadge status={event.status} />
								</td>
								<td className="px-5 py-4">
									<div className="text-xs text-content-secondary">
										{formatDateRange(event.votingOpenAt, event.votingCloseAt)}
									</div>
								</td>
								<td className="px-5 py-4">
									<div className="text-sm font-bold text-crownd-blue">
										{event.totalVotes.toLocaleString("fr-FR")}
									</div>
								</td>
								<td className="px-5 py-4">
									<div className="flex items-center justify-end gap-2">
										<Button
											type="button"
											variant="outlined"
											onClick={() => onViewEvent(event.eventId)}
											className="px-3 py-1.5 text-xs"
										>
											<ExternalLink className="w-3.5 h-3.5" />
											Voir
										</Button>
										<Button
											type="button"
											variant="outlined"
											onClick={() => onEditEvent(event.eventId)}
											className="px-3 py-1.5 text-xs"
										>
											<Settings className="w-3.5 h-3.5" />
											Gérer
										</Button>
									</div>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}
