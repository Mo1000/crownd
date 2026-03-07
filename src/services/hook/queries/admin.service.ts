import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";
import {
  getAdminKPIs,
  getAdminRevenue,
  getAdminOrganizers,
  getAdminEvents,
  getAdminVotes,
  getAdminCredits,
  getAdminCommissions,
  getAdminReports,
  getAdminAuditLogs,
} from "#/services/api/admin.api";
import type { OrganizerStatusEnum, VoteTypeEnum } from "#/enums/user.enum";
import type { EventStatusEnum } from "#/enums/event.enum";
import type { CreditTransactionTypeEnum } from "#/enums/credit.enum";
import type { AuditActionEnum, AuditEntityEnum } from "#/enums/audit.enum";
import useDebounce from "#/hooks/use-debounce.ts";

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
 * Accepts pagination, search, and status filter parameters
 */
export const useAdminOrganizers = (
  params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: OrganizerStatusEnum;
  } = {}
) => {

  const debouncedSearch=useDebounce(params.search, 500);
  return useQuery({
    queryKey: queryKeys.admin.organizersList({...params,search:debouncedSearch}),
    queryFn: () => getAdminOrganizers({ data: params }),
    staleTime: 1000 * 60, // 1 minute
  });
};

/**
 * Hook to fetch events list with stats
 * Accepts pagination, search, and filter parameters
 */
export const useAdminEvents = (
  params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: EventStatusEnum;
  } = {}
) => {
  const debouncedSearch=useDebounce(params.search, 500);
  return useQuery({
    queryKey: queryKeys.admin.eventsList({...params,search:debouncedSearch}),
    queryFn: () => getAdminEvents({ data: params }),
    staleTime: 1000 * 60, // 1 minute
  });
};

/**
 * Hook to fetch credits list with stats
 * Accepts pagination, search, and type filter parameters
 */
export const useAdminCredits = (
  params: {
    page?: number;
    limit?: number;
    search?: string;
    type?: CreditTransactionTypeEnum;
  } = {}
) => {
  const debouncedSearch=useDebounce(params.search, 500);
  return useQuery({
    queryKey: queryKeys.admin.creditsList({...params,search:debouncedSearch}),
    queryFn: () => getAdminCredits({ data: params }),
    staleTime: 1000 * 60, // 1 minute
  });
};

/**
 * Hook to fetch commissions list with stats
 * Shows vote transactions with commission breakdown
 */
export const useAdminCommissions = (
  params: {
    page?: number;
    limit?: number;
    search?: string;
  } = {}
) => {
  const debouncedSearch=useDebounce(params.search, 500);
  return useQuery({
    queryKey: queryKeys.admin.commissionsList({...params,search:debouncedSearch}),
    queryFn: () => getAdminCommissions({ data: params }),
    staleTime: 1000 * 60, // 1 minute
  });
};

/**
 * Hook to fetch admin reports data
 * Aggregates platform analytics including revenue, users, events, and votes trends
 */
export const useAdminReports = () => {
  return useQuery({
    queryKey: queryKeys.admin.reports(),
    queryFn: () => getAdminReports(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Hook to fetch admin audit logs list
 * Shows system activity with pagination, search, and filters
 */
export const useAdminAuditLogs = (
  params: {
    page?: number;
    limit?: number;
    search?: string;
    action?: AuditActionEnum;
    entityType?: AuditEntityEnum;
  } = {}
) => {
  const debouncedSearch=useDebounce(params.search, 500);
  return useQuery({
    queryKey: queryKeys.admin.auditLogsList({...params,search:debouncedSearch}),
    queryFn: () => getAdminAuditLogs({ data: params }),
    staleTime: 1000 * 60, // 1 minute
  });
};

/**
 * Hook to fetch votes list with stats
 * Accepts pagination, search, and type filter parameters
 */
export const useAdminVotes = (
  params: {
    page?: number;
    limit?: number;
    search?: string;
    type?: VoteTypeEnum;
  } = {}
) => {
  const debouncedSearch=useDebounce(params.search, 500);
  return useQuery({
    queryKey: queryKeys.admin.votesList({...params,search:debouncedSearch}),
    queryFn: () => getAdminVotes({ data: params }),
    staleTime: 1000 * 60, // 1 minute
  });
};
