import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";
import {
	getOrganizerDashboard,
	toggleOrganizerCategory,
} from "#/services/api/organizer/dashboard.organizer.api";
import {
	getOrganizerEvents,
	getOrganizerEventDetail,
	getOrganizerCreditBalance,
	getEventCosts,
	createEvent,
} from "#/services/api/organizer/events.organizer.api";

export const useOrganizerDashboard = () => {
	return useQuery({
		queryKey: queryKeys.organizer.dashboard(),
		queryFn: () => getOrganizerDashboard(),
		staleTime: 30_000, // 30s — votes update fairly often
	});
};

export const useOrganizerEvents = () => {
	return useQuery({
		queryKey: queryKeys.organizer.events(),
		queryFn: () => getOrganizerEvents(),
		staleTime: 30_000,
	});
};

export const useOrganizerEventDetail = (eventId: string) => {
	return useQuery({
		queryKey: queryKeys.organizer.eventDetail(eventId),
		queryFn: () => getOrganizerEventDetail({ data: { eventId } }),
		staleTime: 30_000,
		enabled: !!eventId,
	});
};

export const useEventCosts = () => {
	return useQuery({
		queryKey: queryKeys.organizer.eventCosts(),
		queryFn: () => getEventCosts(),
		staleTime: 5 * 60_000, // 5 min — costs change rarely
	});
};

export const useOrganizerCreditBalance = () => {
	return useQuery({
		queryKey: queryKeys.organizer.creditBalance(),
		queryFn: () => getOrganizerCreditBalance(),
		staleTime: 0, // always refetch — balance changes after admin updates or event creation
	});
};

export const useCreateEvent = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: Parameters<typeof createEvent>[0]["data"]) =>
			createEvent({ data }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.events() });
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.dashboard() });
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.creditBalance() });
		},
	});
};

export const useToggleOrganizerCategory = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: { categoryId: string; isActive: boolean }) =>
			toggleOrganizerCategory({ data }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.dashboard() });
		},
	});
};
