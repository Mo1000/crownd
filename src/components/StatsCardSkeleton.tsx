/**
 * Skeleton placeholder for StatsCard while data is loading.
 * Matches StatsCard dimensions exactly so the layout doesn't shift.
 */
export function StatsCardSkeleton() {
	return (
		<div className="rounded-[10px] border border-divider bg-surface p-4 shadow-sm animate-pulse">
			{/* Title + icon row */}
			<div className="flex items-start justify-between mb-3">
				<div className="h-2.5 w-20 rounded bg-surface-alt" />
				<div className="w-4 h-4 rounded bg-surface-alt" />
			</div>
			{/* Value */}
			<div className="h-7 w-14 rounded bg-surface-alt" />
		</div>
	);
}

/** Renders N skeleton cards in a responsive grid matching the stats cards grid. */
export function StatsCardsSkeletonGrid({ count = 4 }: { count?: number }) {
	return (
		<div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
			{Array.from({ length: count }).map((_, i) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
				<StatsCardSkeleton key={i} />
			))}
		</div>
	);
}
