import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";
import {
	getAdminKPIs,
	getAdminRevenue,
	getAdminOrganizers,
	getAdminEvents,
} from "#/services/api/admin.api";

/**
 * Hook to fetch admin dashboard KPIs
 */
export const useAdminKPIs = () => {
	return useQuery({
		queryKey: queryKeys.admin.kpis(),
		queryFn: () => getAdminKPIs(),
		staleTime: 1000 * 60 * 2, // 2 minutes
		refetchInterval: 1000 * 60 * 5, // Refetch every 5 minutes
	});
};

/**
 * Hook to fetch admin revenue breakdown
 */
export const useAdminRevenue = () => {
	return useQuery({
		queryKey: queryKeys.admin.revenue(),
		queryFn: () => getAdminRevenue(),
		staleTime: 1000 * 60 * 2, // 2 minutes
	});
};

/**
 * Hook to fetch organizers list with stats
 */
export const useAdminOrganizers = () => {
	return useQuery({
		queryKey: queryKeys.admin.organizersList(),
		queryFn: () => getAdminOrganizers(),
		staleTime: 1000 * 60, // 1 minute
	});
};

/**
 * Hook to fetch events list with stats
 */
export const useAdminEvents = () => {
	return useQuery({
		queryKey: queryKeys.admin.eventsList(),
		queryFn: () => getAdminEvents(),
		staleTime: 1000 * 60, // 1 minute
	});
};
