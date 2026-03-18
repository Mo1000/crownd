import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";
import { getOrganizerCreditsPage } from "#/services/api/organizer/credits.organizer.api";
import { getOrganizerRevenue } from "#/services/api/organizer/revenue.organizer.api";
import { getOrganizerProfile, updateOrganizerProfile } from "#/services/api/organizer/settings.organizer.api";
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
	updateEvent,
	updateEventFull,
	publishEvent,
	unpublishEvent,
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

export const useOrganizerProfile = () => {
	return useQuery({
		queryKey: queryKeys.organizer.profile(),
		queryFn: () => getOrganizerProfile(),
		staleTime: 60_000,
	});
};

export const useUpdateOrganizerProfile = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: { name: string }) => updateOrganizerProfile({ data }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.profile() });
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.dashboard() });
		},
	});
};

export const useOrganizerRevenue = () => {
	return useQuery({
		queryKey: queryKeys.organizer.revenue(),
		queryFn: () => getOrganizerRevenue(),
		staleTime: 30_000,
	});
};

export const useOrganizerCredits = () => {
	return useQuery({
		queryKey: queryKeys.organizer.credits(),
		queryFn: () => getOrganizerCreditsPage(),
		staleTime: 0,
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
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.credits() });
		},
	});
};

export const useUpdateEvent = (eventId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: Parameters<typeof updateEvent>[0]["data"]) =>
			updateEvent({ data }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.eventDetail(eventId) });
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.events() });
		},
	});
};

export const useUnpublishEvent = (eventId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: () => unpublishEvent({ data: { eventId } }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.eventDetail(eventId) });
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.events() });
		},
	});
};

export const usePublishEvent = (eventId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: () => publishEvent({ data: { eventId } }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.eventDetail(eventId) });
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.events() });
		},
	});
};

export const useUpdateEventFull = (eventId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: Parameters<typeof updateEventFull>[0]["data"]) =>
			updateEventFull({ data }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.eventDetail(eventId) });
			queryClient.invalidateQueries({ queryKey: queryKeys.organizer.events() });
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
