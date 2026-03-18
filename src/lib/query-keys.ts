/**
 * Centralized Query Keys for React Query
 *
 * Structure:
 * - Each domain has its own key factory
 * - Keys are hierarchical: [domain, ...params]
 * - Use this for both queries and mutations invalidation
 *
 * Example:
 * queryKeys.auth.session() => ['auth', 'session']
 * queryKeys.events.list({ status: 'active' }) => ['events', 'list', { status: 'active' }]
 */

export const queryKeys = {
  // Auth domain
  auth: {
    all: ["auth"] as const,
    session: () => [...queryKeys.auth.all, "session"] as const,
    user: () => [...queryKeys.auth.all, "user"] as const,
  },

  // Users domain
  users: {
    all: ["users"] as const,
    lists: () => [...queryKeys.users.all, "list"] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.users.lists(), filters] as const,
    details: () => [...queryKeys.users.all, "detail"] as const,
    detail: (id: number | string) =>
      [...queryKeys.users.details(), id] as const,
  },

  // Events domain
  events: {
    all: ["events"] as const,
    lists: () => [...queryKeys.events.all, "list"] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.events.lists(), filters] as const,
    details: () => [...queryKeys.events.all, "detail"] as const,
    detail: (id: number | string) =>
      [...queryKeys.events.details(), id] as const,
    bySlug: (slug: string) => [...queryKeys.events.all, "slug", slug] as const,
    stats: (id: number | string) =>
      [...queryKeys.events.detail(id), "stats"] as const,
  },

  // Categories domain
  categories: {
    all: ["categories"] as const,
    lists: () => [...queryKeys.categories.all, "list"] as const,
    list: (eventId: number | string) =>
      [...queryKeys.categories.lists(), eventId] as const,
    details: () => [...queryKeys.categories.all, "detail"] as const,
    detail: (id: number | string) =>
      [...queryKeys.categories.details(), id] as const,
  },

  // Nominees domain
  nominees: {
    all: ["nominees"] as const,
    lists: () => [...queryKeys.nominees.all, "list"] as const,
    list: (filters?: { eventId?: number; categoryId?: number }) =>
      [...queryKeys.nominees.lists(), filters] as const,
    details: () => [...queryKeys.nominees.all, "detail"] as const,
    detail: (id: number | string) =>
      [...queryKeys.nominees.details(), id] as const,
  },

  // Votes domain
  votes: {
    all: ["votes"] as const,
    lists: () => [...queryKeys.votes.all, "list"] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.votes.lists(), filters] as const,
    stats: (eventId: number | string) =>
      [...queryKeys.votes.all, "stats", eventId] as const,
    results: (eventId: number | string) =>
      [...queryKeys.votes.all, "results", eventId] as const,
  },

  // Credits domain
  credits: {
    all: ["credits"] as const,
    balance: () => [...queryKeys.credits.all, "balance"] as const,
    transactions: () => [...queryKeys.credits.all, "transactions"] as const,
    transaction: (id: number | string) =>
      [...queryKeys.credits.transactions(), id] as const,
  },

  // Jury domain
  jury: {
    all: ["jury"] as const,
    lists: () => [...queryKeys.jury.all, "list"] as const,
    list: (eventId: number | string) =>
      [...queryKeys.jury.lists(), eventId] as const,
  },

  // Organizer domain
  organizer: {
    all: ["organizer"] as const,
    dashboard: () => [...queryKeys.organizer.all, "dashboard"] as const,
    events: () => [...queryKeys.organizer.all, "events"] as const,
    eventDetail: (id: string) => [...queryKeys.organizer.all, "event", id] as const,
    creditBalance: () => [...queryKeys.organizer.all, "credit-balance"] as const,
    eventCosts: () => [...queryKeys.organizer.all, "event-costs"] as const,
    credits: () => [...queryKeys.organizer.all, "credits"] as const,
    revenue: () => [...queryKeys.organizer.all, "revenue"] as const,
    profile: () => [...queryKeys.organizer.all, "profile"] as const,
  },

  // Public domain
  public: {
    all: ["public"] as const,
    events: (filters?: { search?: string; status?: string }) =>
      [...queryKeys.public.all, "events", filters] as const,
    eventBySlug: (slug: string) =>
      [...queryKeys.public.all, "event", slug] as const,
  },

  // Admin domain
  admin: {
    all: ["admin"] as const,
    dashboard: () => [...queryKeys.admin.all, "dashboard"] as const,
    kpis: () => [...queryKeys.admin.dashboard(), "kpis"] as const,
    revenue: () => [...queryKeys.admin.dashboard(), "revenue"] as const,
    organizers: () => [...queryKeys.admin.all, "organizers"] as const,
    organizersList: (filters?: Record<string, unknown>) =>
      [...queryKeys.admin.organizers(), filters] as const,
    organizerDetail: (id: string) =>
      [...queryKeys.admin.organizers(), "detail", id] as const,
    events: () => [...queryKeys.admin.all, "events"] as const,
    eventsList: (filters?: Record<string, unknown>) =>
      [...queryKeys.admin.events(), filters] as const,
    votes: () => [...queryKeys.admin.all, "votes"] as const,
    votesList: (filters?: Record<string, unknown>) =>
      [...queryKeys.admin.votes(), filters] as const,
    credits: () => [...queryKeys.admin.all, "credits"] as const,
    creditsList: (filters?: Record<string, unknown>) =>
      [...queryKeys.admin.credits(), filters] as const,
    commissions: () => [...queryKeys.admin.all, "commissions"] as const,
    commissionsList: (filters?: Record<string, unknown>) =>
      [...queryKeys.admin.commissions(), filters] as const,
    reports: () => [...queryKeys.admin.all, "reports"] as const,
    auditLogs: () => [...queryKeys.admin.all, "audit-logs"] as const,
    auditLogsList: (filters?: Record<string, unknown>) =>
      [...queryKeys.admin.auditLogs(), filters] as const,
    complaints: () => [...queryKeys.admin.all, "complaints"] as const,
    complaintsList: (filters?: Record<string, unknown>) =>
      [...queryKeys.admin.complaints(), filters] as const,
    settings: () => [...queryKeys.admin.all, "settings"] as const,
    creditPacks: () => [...queryKeys.admin.all, "credit-packs"] as const,
    admins: () => [...queryKeys.admin.all, "admins"] as const,
  },
} as const;

/**
 * Type-safe query key inference
 * Use this type to ensure query keys match the factory
 */
export type QueryKeys = typeof queryKeys;

/**
 * Helper to invalidate related queries
 *
 * Example:
 * queryClient.invalidateQueries({ queryKey: queryKeys.events.all })
 * This will invalidate all event-related queries
 */
