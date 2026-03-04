import { MessageCircle, Facebook, Link as LinkIcon } from "lucide-react";

interface SharePanelProps {
	slug: string;
}

export function SharePanel({ slug }: SharePanelProps) {
	const url = `crownd.io/${slug}`;

	return (
		<div className="rounded-[9px] border border-(--border-primary) bg-(--bg-primary) overflow-hidden shadow-sm">
			{/* Header */}
			<div className="px-4 py-3.5 border-b border-(--border-primary)">
				<h3 className="text-sm font-bold text-(--text-primary)">Partager</h3>
			</div>

			{/* Body */}
			<div className="p-4">
				{/* URL display */}
				<div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-(--border-primary) bg-(--bg-secondary) mb-3">
					<span className="flex-1 text-xs font-medium text-(--text-secondary) truncate">
						crownd.io/
						<em className="text-crownd-blue font-semibold not-italic">
							{slug}
						</em>
					</span>
					<button
						type="button"
						className="text-[10px] font-bold text-crownd-blue bg-(--crownd-blue-dim) border border-crownd-blue-border px-2.5 py-1 rounded transition-colors hover:bg-crownd-blue hover:text-white flex-shrink-0"
					>
						Copier
					</button>
				</div>

				{/* Share actions */}
				<div className="flex flex-col gap-1.5">
					<button
						type="button"
						className="flex items-center gap-2 px-3 py-2 rounded-lg border border-(--border-primary) bg-transparent text-xs font-semibold text-(--text-primary) hover:bg-(--bg-secondary) transition-all"
					>
						<MessageCircle className="w-3.5 h-3.5" />
						Partager sur WhatsApp
					</button>
					<button
						type="button"
						className="flex items-center gap-2 px-3 py-2 rounded-lg border border-(--border-primary) bg-transparent text-xs font-semibold text-(--text-primary) hover:bg-(--bg-secondary) transition-all"
					>
						<Facebook className="w-3.5 h-3.5" />
						Partager sur Facebook
					</button>
					<button
						type="button"
						className="flex items-center gap-2 px-3 py-2 rounded-lg border border-(--border-primary) bg-transparent text-xs font-semibold text-(--text-primary) hover:bg-(--bg-secondary) transition-all"
					>
						<LinkIcon className="w-3.5 h-3.5" />
						Copier le lien embed
					</button>
				</div>
			</div>
		</div>
	);
}
