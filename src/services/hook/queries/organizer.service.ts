import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";
import {
	getOrganizerDashboard,
	toggleOrganizerCategory,
} from "#/services/api/organizer/dashboard.organizer.api";

export const useOrganizerDashboard = () => {
	return useQuery({
		queryKey: queryKeys.organizer.dashboard(),
		queryFn: () => getOrganizerDashboard(),
		staleTime: 30_000, // 30s — votes update fairly often
	});
};

export const useToggleOrganizerCategory = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: { categoryId: number; isActive: boolean }) =>
			toggleOrganizerCategory({ data }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.dashboard() });
		},
	});
};
