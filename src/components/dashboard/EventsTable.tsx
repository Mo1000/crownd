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

export function EventsTable({
	events,
	onViewEvent,
	onEditEvent,
}: EventsTableProps) {
	const getStatusBadge = (status: EventStatus) => {
		switch (status) {
			case "active":
				return (
					<span className="inline-flex items-center gap-1 text-[10px] font-medium px-2.5 py-1 rounded-full bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20">
						● Live
					</span>
				);
			case "draft":
				return (
					<span className="inline-flex items-center gap-1 text-[10px] font-medium px-2.5 py-1 rounded-full bg-gray-200 dark:bg-white/5 text-gray-600 dark:text-[#6B6B6B]">
						● Brouillon
					</span>
				);
			case "closed":
				return (
					<span className="inline-flex items-center gap-1 text-[10px] font-medium px-2.5 py-1 rounded-full bg-gray-200 dark:bg-[#1E1E1E] text-gray-500 dark:text-[#6B6B6B]">
						● Clôturé
					</span>
				);
		}
	};

	const formatDateRange = (openAt: Date, closeAt: Date) => {
		const now = new Date();
		const closeDate = new Date(closeAt);

		if (now > closeDate) {
			return `Clôturé le ${closeDate.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`;
		}

		const daysRemaining = Math.ceil(
			(closeDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
		);

		if (daysRemaining === 0) {
			return "Se termine aujourd'hui";
		}
		if (daysRemaining === 1) {
			return "Se termine demain";
		}
		if (daysRemaining <= 7) {
			return `${daysRemaining} jours restants`;
		}

		return `${new Date(openAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} - ${closeDate.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`;
	};

	return (
		<div className="rounded-lg border border-gray-200 dark:border-[#1E1E1E] bg-white dark:bg-[#141414] overflow-hidden">
			<div className="px-5 py-4 border-b border-gray-200 dark:border-[#1E1E1E]">
				<h3 className="text-sm font-bold text-gray-900 dark:text-[#FAFAFA]">
					Mes événements
				</h3>
			</div>
			<div className="overflow-x-auto">
				<table className="w-full">
					<thead className="border-b border-gray-200 dark:border-[#1E1E1E]">
						<tr>
							<th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-[#6B6B6B]">
								Événement
							</th>
							<th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-[#6B6B6B]">
								Statut
							</th>
							<th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-[#6B6B6B]">
								Période
							</th>
							<th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-[#6B6B6B]">
								Votes
							</th>
							<th className="px-5 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-[#6B6B6B]">
								Actions
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-200 dark:divide-[#1E1E1E]">
						{events.map((event) => (
							<tr
								key={event.eventId}
								className="hover:bg-gray-50 dark:hover:bg-[#0A0A0A] transition-colors"
							>
								<td className="px-5 py-4">
									<div className="font-semibold text-sm text-gray-900 dark:text-[#FAFAFA]">
										{event.name}
									</div>
									<div className="text-[10px] text-gray-500 dark:text-[#6B6B6B]">
										crownd.io/{event.slug}
									</div>
								</td>
								<td className="px-5 py-4">{getStatusBadge(event.status)}</td>
								<td className="px-5 py-4">
									<div className="text-xs text-gray-600 dark:text-[#A8A8A8]">
										{formatDateRange(event.votingOpenAt, event.votingCloseAt)}
									</div>
								</td>
								<td className="px-5 py-4">
									<div className="text-sm font-bold text-[#1A6BFF]">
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
