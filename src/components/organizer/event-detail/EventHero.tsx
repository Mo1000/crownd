import { useNavigate } from "@tanstack/react-router";
import { usePublishEvent, useUnpublishEvent } from "#/services/hook/queries/organizer.service";
import { notify } from "#/utils/toast/toast";
import type { EventTab } from "#/routes/_authed/organizer/events/details/$eventId";

interface EventHeroProps {
	event: {
		id: string;
		status: "live" | "draft" | "closed";
		emoji: string;
		name: string;
		slug: string;
		location: string;
		nominees: number;
		closingDate: string;
	};
	activeTab: EventTab;
	onTabChange: (tab: EventTab) => void;
}

const tabs: { key: EventTab; label: string }[] = [
	{ key: "overview", label: "Vue d'ensemble" },
	{ key: "categories", label: "Catégories" },
	{ key: "nominees", label: "Nominés" },
	{ key: "votes", label: "Votes" },
	{ key: "settings", label: "Paramètres" },
];

export function EventHero({ event, activeTab, onTabChange }: EventHeroProps) {
	const navigate = useNavigate();
	const publish = usePublishEvent(event.id);
	const unpublish = useUnpublishEvent(event.id);

	const handlePublish = () => {
		publish.mutate(undefined, {
			onSuccess: () => notify("Événement publié ! Il est maintenant en ligne."),
			onError: (err: any) => notify(err?.message ?? "Une erreur est survenue.", { type: "error" }),
		});
	};

	const handleUnpublish = () => {
		if (!confirm("Repasser cet événement en brouillon ? Les votes en cours seront suspendus.")) return;
		unpublish.mutate(undefined, {
			onSuccess: () => notify("Événement repassé en brouillon."),
			onError: (err: any) => notify(err?.message ?? "Une erreur est survenue.", { type: "error" }),
		});
	};

	return (
		<div className="rounded-[10px] border border-divider overflow-hidden mb-4 shadow-sm">
			{/* Hero banner */}
			<div
				className="h-[120px] relative flex items-end p-4 gap-3.5"
				style={{
					background:
						"linear-gradient(135deg, #0D1117 0%, #1a2040 60%, #0d2040 100%)",
				}}
			>
				{/* Noise texture */}
				<div
					className="absolute inset-0 opacity-[0.05]"
					style={{
						backgroundImage:
							"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
					}}
				/>

				{/* Icon */}
				<div className="w-[52px] h-[52px] rounded-[10px] bg-white/8 border border-white/10 flex items-center justify-center text-[26px] relative z-10 flex-shrink-0">
					{event.emoji}
				</div>

				{/* Info */}
				<div className="relative z-10 flex-1 min-w-0">
					<h2 className="font-display text-[18px] md:text-[22px] font-semibold text-white tracking-tight mb-1 leading-tight truncate">
						{event.name}
					</h2>
					<p className="text-[11px] text-white/50 truncate">
						crownd.io/{event.slug} · {event.location} · {event.nominees}{" "}
						nominés · Clôture {event.closingDate}
					</p>
				</div>

				{/* Actions */}
				<div className="relative z-10 flex items-center gap-2 flex-shrink-0">
					<button
						type="button"
						className="hidden sm:block px-3.5 py-1.5 rounded-md bg-white/8 border border-white/10 text-white/70 text-[11px] font-bold hover:bg-white/14 transition-all"
					>
						Partager
					</button>
					{event.status === "draft" && (
						<button
							type="button"
							onClick={handlePublish}
							disabled={publish.isPending}
							className="px-3.5 py-1.5 rounded-md bg-crownd-green text-white text-[11px] font-bold hover:opacity-90 transition-all disabled:opacity-50"
						>
							{publish.isPending ? "..." : "Publier"}
						</button>
					)}
					{event.status === "live" && (
						<button
							type="button"
							onClick={handleUnpublish}
							disabled={unpublish.isPending}
							className="hidden sm:block px-3.5 py-1.5 rounded-md bg-white/8 border border-white/10 text-white/60 text-[11px] font-bold hover:bg-white/14 transition-all disabled:opacity-50"
						>
							{unpublish.isPending ? "..." : "Brouillon"}
						</button>
					)}
					<button
						type="button"
						onClick={() => navigate({ to: "/organizer/events/edit/$eventId", params: { eventId: event.id } })}
						className="px-3.5 py-1.5 rounded-md bg-crownd-blue text-white text-[11px] font-bold hover:bg-crownd-blue-light transition-all"
					>
						Modifier
					</button>
				</div>
			</div>

			{/* Tabs */}
			<div className="flex gap-0 border-b border-divider px-2 sm:px-5 bg-surface overflow-x-auto scrollbar-none">
				{tabs.map((tab) => (
					<button
						key={tab.key}
						type="button"
						onClick={() => onTabChange(tab.key)}
						className={`px-3 sm:px-4 py-3 text-xs font-semibold border-b-2 -mb-px whitespace-nowrap transition-colors ${
							activeTab === tab.key
								? "text-crownd-blue border-crownd-blue"
								: "text-content-secondary border-transparent hover:text-content"
						}`}
					>
						{tab.label}
					</button>
				))}
			</div>
		</div>
	);
}
