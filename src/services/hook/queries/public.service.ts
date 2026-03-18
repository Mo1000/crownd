import { useInfiniteQuery } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";
import { searchPublicEvents } from "#/services/public/event.public.api";

const LIMIT = 12;

export const usePublicEvents = (filters: { search?: string; status?: "active" | "closed" }) => {
	return useInfiniteQuery({
		queryKey: queryKeys.public.events(filters),
		queryFn: async ({ pageParam = 0 }) => {
			return searchPublicEvents({
				data: {
					search: filters.search || undefined,
					status: filters.status,
					cursor: pageParam as number,
					limit: LIMIT,
				},
			});
		},
		initialPageParam: 0,
		getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
	});
};
