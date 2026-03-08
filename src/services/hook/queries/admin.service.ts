import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "#/lib/query-keys";
import type { OrganizerStatusEnum, VoteTypeEnum } from "#/enums/user.enum";
import type { EventStatusEnum } from "#/enums/event.enum";
import type { CreditTransactionTypeEnum } from "#/enums/credit.enum";
import type { AuditActionEnum, AuditEntityEnum } from "#/enums/audit.enum";
import type {
  ComplaintStatusEnum,
  ComplaintTypeEnum,
} from "#/enums/complaint.enum";
import useDebounce from "#/hooks/use-debounce.ts";
import {PlatformSettingsEnum} from "#/enums/settings.enum.ts";
import {
  createAdminAccount,
  getAdminAdmins, getAdminKPIs,
  getAdminOrganizers,
  getAdminRevenue
} from "#/services/api/admin/admin.admin.api.ts";
import {
  addCreditsToOrganizer,
  createCreditPack,
  deleteCreditPack, getAdminCredits,
  getCreditPacks,
  updateCreditPack
} from "#/services/api/admin/credit.admin.api.ts";
import {getPlatformSettings, updatePlatformSetting} from "#/services/api/admin/setting.admin.api.ts";
import {getAdminComplaints, updateComplaintStatus} from "#/services/api/admin/complaint.admin.api.ts";
import {getAdminAuditLogs} from "#/services/api/admin/log.admin.api.ts";
import {getAdminReports} from "#/services/api/admin/report.admin.api.ts";
import {getAdminCommissions} from "#/services/api/admin/commission.admin.api.ts";
import {getAdminVotes} from "#/services/api/admin/vote.admin.api.ts";
import {getAdminEvents} from "#/services/api/admin/event.admin.api.ts";
import {getAdminOrganizerDetail, updateOrganizerStatus} from "#/services/api/admin/organizer.admin.api.ts";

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
 * Hook to fetch a single organizer's full details
 */
export const useAdminOrganizerDetail = (id: string) => {
  return useQuery({
    queryKey: queryKeys.admin.organizerDetail(id),
    queryFn: () => getAdminOrganizerDetail({ data: { id } }),
    staleTime: 1000 * 60,
    enabled: !!id,
  });
};

/**
 * Hook to update an organizer's status
 */
export const useUpdateOrganizerStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; status: "active" | "suspended" }) =>
      updateOrganizerStatus({ data: data as any }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.organizers() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.organizerDetail(variables.id),
      });
    },
  });
};

/**
 * Hook to manually add credits to an organizer
 */
export const useAddCreditsToOrganizer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; creditCount: number; description?: string }) =>
      addCreditsToOrganizer({ data }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.organizers() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.organizerDetail(variables.id),
      });
    },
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
 * Hook to fetch complaints list with stats
 * Accepts pagination, search, status, and type filter parameters
 */
export const useAdminComplaints = (
  params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: ComplaintStatusEnum;
    type?: ComplaintTypeEnum;
  } = {}
) => {
  const debouncedSearch = useDebounce(params.search, 500);
  return useQuery({
    queryKey: queryKeys.admin.complaintsList({ ...params, search: debouncedSearch }),
    queryFn: () => getAdminComplaints({ data: params }),
    staleTime: 1000 * 60,
  });
};

/**
 * Hook to update complaint status
 */
export const useUpdateComplaintStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      id: string;
      status: ComplaintStatusEnum;
      adminNote?: string;
    }) => updateComplaintStatus({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.complaints() });
    },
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

/**
 * Hook to fetch platform settings
 */
export const usePlatformSettings = () => {
  return useQuery({
    queryKey: queryKeys.admin.settings(),
    queryFn: () => getPlatformSettings(),
    staleTime: 1000 * 60 * 5,
  });
};

/**
 * Hook to update a platform setting
 */
export const useUpdatePlatformSetting = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { key: PlatformSettingsEnum; value: string }) =>
      updatePlatformSetting({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.settings() });
    },
  });
};

/**
 * Hook to fetch credit packs
 */
export const useCreditPacks = () => {
  return useQuery({
    queryKey: queryKeys.admin.creditPacks(),
    queryFn: () => getCreditPacks(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateCreditPack = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      name: string;
      creditCount: number;
      price: number;
      isActive?: boolean;
    }) => createCreditPack({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.creditPacks() });
    },
  });
};

export const useUpdateCreditPack = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      id: string;
      name?: string;
      creditCount?: number;
      price?: number;
      isActive?: boolean;
    }) => updateCreditPack({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.creditPacks() });
    },
  });
};

export const useDeleteCreditPack = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteCreditPack({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.creditPacks() });
    },
  });
};

export const useAdminAdmins = () => {
  return useQuery({
    queryKey: queryKeys.admin.admins(),
    queryFn: () => getAdminAdmins(),
    staleTime: 60_000,
  });
};

export const useCreateAdminAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; email: string; tempPassword: string }) =>
      createAdminAccount({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.admins() });
    },
  });
};
