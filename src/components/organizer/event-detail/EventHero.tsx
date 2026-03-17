interface EventHeroProps {
	event: {
		emoji: string;
		name: string;
		slug: string;
		location: string;
		nominees: number;
		closingDate: string;
	};
}

export function EventHero({ event }: EventHeroProps) {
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
					<button
						type="button"
						className="px-3.5 py-1.5 rounded-md bg-crownd-blue text-white text-[11px] font-bold hover:bg-crownd-blue-light transition-all"
					>
						Modifier
					</button>
				</div>
			</div>

			{/* Tabs */}
			<div className="flex gap-0 border-b border-divider px-2 sm:px-5 bg-surface overflow-x-auto scrollbar-none">
				<button
					type="button"
					className="px-3 sm:px-4 py-3 text-xs font-semibold text-crownd-blue border-b-2 border-crownd-blue -mb-px whitespace-nowrap"
				>
					Vue d'ensemble
				</button>
				<button
					type="button"
					className="px-3 sm:px-4 py-3 text-xs font-semibold text-content-secondary hover:text-content border-b-2 border-transparent transition-colors whitespace-nowrap"
				>
					Catégories
				</button>
				<button
					type="button"
					className="px-3 sm:px-4 py-3 text-xs font-semibold text-content-secondary hover:text-content border-b-2 border-transparent transition-colors whitespace-nowrap"
				>
					Nominés
				</button>
				<button
					type="button"
					className="px-3 sm:px-4 py-3 text-xs font-semibold text-content-secondary hover:text-content border-b-2 border-transparent transition-colors whitespace-nowrap"
				>
					Votes
				</button>
				<button
					type="button"
					className="px-3 sm:px-4 py-3 text-xs font-semibold text-content-secondary hover:text-content border-b-2 border-transparent transition-colors whitespace-nowrap"
				>
					Paramètres
				</button>
			</div>
		</div>
	);
}
