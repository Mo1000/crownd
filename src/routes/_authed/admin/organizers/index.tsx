import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { parseAsInteger, useQueryState } from "nuqs";
import { useAdminOrganizers } from "#/services/hook/queries/admin.service";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table";
import {
  ChevronLeft,
  ChevronRight,
  Users,
  UserCheck,
  UserPlus,
  UserX,
  Search,
} from "lucide-react";

export const Route = createFileRoute("/_authed/admin/organizers/")({
  component: OrganizersPage,
});

type OrganizerStatus = "all" | "active" | "new" | "suspended";

function OrganizersPage() {
  // URL-synced state with nuqs
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [search, setSearch] = useQueryState("search", { defaultValue: "" });

  // Local state for status filter (not in URL for simplicity)
  const [selectedStatus, setSelectedStatus] = useState<OrganizerStatus>("all");

  // Fetch organizers with server-side pagination
  const { data, isLoading, error } = useAdminOrganizers({
    page,
    limit: 10,
    search,
  });

  // Filter by status (client-side for now, can be moved to server if needed)
  const filteredData = data?.data.filter((org) => {
    if (selectedStatus === "all") return true;
    return org.status === selectedStatus;
  });

  const stats = data?.stats || { total: 0, active: 0, new: 0, suspended: 0 };
  const pagination = data?.pagination || {
    page: 1,
    limit: 10,
    totalCount: 0,
    totalPages: 0,
  };

  // Handle status filter
  const handleStatusFilter = (status: OrganizerStatus) => {
    setSelectedStatus(status);
    setPage(1); // Reset to first page on filter
  };

  return (
    <div className='flex flex-col h-full'>
      {/* Topbar */}
      <div className='flex-shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-(--border-primary) bg-(--bg-primary)'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='text-sm md:text-base font-bold text-(--text-primary)'>
            Organisateurs
          </h1>
          <p className='text-[10px] md:text-[11px] text-(--text-tertiary) hidden sm:block'>
            Gérez tous les organisateurs inscrits sur la plateforme
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <button
            type='button'
            className='px-3 md:px-4 py-2 rounded-lg bg-crownd-blue hover:bg-crownd-blue-light text-white text-[10px] md:text-xs font-bold transition-colors'
          >
            Exporter
          </button>
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 overflow-y-auto p-4 md:p-7 bg-(--bg-app) pb-20 md:pb-7'>
        {/* Stats Cards */}
        <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-6'>
          {/* Total */}
          <button
            type='button'
            onClick={() => handleStatusFilter("all")}
            className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
              selectedStatus === "all"
                ? "border-crownd-purple shadow-lg"
                : "border-(--border-primary) shadow-sm hover:border-crownd-purple/30"
            }`}
          >
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-(--text-secondary)'>
                Total
              </span>
              <Users className='w-4 h-4 text-crownd-purple' />
            </div>
            <div className='text-2xl font-extrabold text-crownd-purple'>
              {stats.total}
            </div>
          </button>

          {/* Active */}
          <button
            type='button'
            onClick={() => handleStatusFilter("active")}
            className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
              selectedStatus === "active"
                ? "border-crownd-green shadow-lg"
                : "border-(--border-primary) shadow-sm hover:border-crownd-green/30"
            }`}
          >
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-(--text-secondary)'>
                Actifs
              </span>
              <UserCheck className='w-4 h-4 text-crownd-green' />
            </div>
            <div className='text-2xl font-extrabold text-crownd-green'>
              {stats.active}
            </div>
          </button>

          {/* New */}
          <button
            type='button'
            onClick={() => handleStatusFilter("new")}
            className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
              selectedStatus === "new"
                ? "border-crownd-amber shadow-lg"
                : "border-(--border-primary) shadow-sm hover:border-crownd-amber/30"
            }`}
          >
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-(--text-secondary)'>
                Nouveaux
              </span>
              <UserPlus className='w-4 h-4 text-crownd-amber' />
            </div>
            <div className='text-2xl font-extrabold text-crownd-amber'>
              {stats.new}
            </div>
          </button>

          {/* Suspended */}
          <button
            type='button'
            onClick={() => handleStatusFilter("suspended")}
            className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
              selectedStatus === "suspended"
                ? "border-crownd-red shadow-lg"
                : "border-(--border-primary) shadow-sm hover:border-crownd-red/30"
            }`}
          >
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-(--text-secondary)'>
                Suspendus
              </span>
              <UserX className='w-4 h-4 text-crownd-red' />
            </div>
            <div className='text-2xl font-extrabold text-crownd-red'>
              {stats.suspended}
            </div>
          </button>
        </div>

        {/* Search Bar */}
        <div className='mb-4'>
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-(--text-tertiary)' />
            <input
              type='text'
              placeholder='Rechercher un organisateur par nom ou email...'
              value={search || ""}
              onChange={(e) => {
                setSearch(e.target.value || null);
                setPage(1);
              }}
              className='w-full pl-10 pr-4 py-2.5 rounded-lg border border-(--border-primary) bg-(--bg-primary) text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-crownd-blue focus:outline-none focus:ring-1 focus:ring-crownd-blue'
            />
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className='flex items-center justify-center py-12'>
            <div className='text-sm text-(--text-secondary)'>
              Chargement des organisateurs...
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className='flex items-center justify-center py-12'>
            <div className='text-sm text-[var(--crownd-red)]'>
              Erreur lors du chargement des organisateurs
            </div>
          </div>
        )}

        {/* Organizers List */}
        {!isLoading && !error && (
          <>
            {filteredData && filteredData.length === 0 ? (
              <div className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-12 text-center'>
                <p className='text-sm text-(--text-tertiary)'>
                  Aucun organisateur trouvé
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className='hidden md:block rounded-[10px] border border-(--border-primary) bg-(--bg-primary) overflow-hidden shadow-sm'>
                  <Table>
                    <TableHeader>
                      <TableRow className='bg-(--bg-tertiary) hover:bg-(--bg-tertiary)'>
                        <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary) w-[35%]'>
                          Organisateur
                        </TableHead>
                        <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary)'>
                          Statut
                        </TableHead>
                        <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary)'>
                          Crédits
                        </TableHead>
                        <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary)'>
                          Événements
                        </TableHead>
                        <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary)'>
                          Inscrit le
                        </TableHead>
                        <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary) text-center'>
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredData?.map((org) => (
                        <TableRow key={org.id} className='cursor-pointer'>
                          <TableCell>
                            <div className='text-[13px] font-bold text-(--text-primary)'>
                              {org.name}
                            </div>
                            <div className='text-[11px] text-(--text-tertiary) mt-0.5'>
                              {org.email}
                            </div>
                          </TableCell>
                          <TableCell>
                            {org.status === "active" && (
                              <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-green-dim text-crownd-green text-[10px] font-bold tracking-wide uppercase'>
                                <span className='w-1.5 h-1.5 rounded-full bg-crownd-green' />
                                Actif
                              </span>
                            )}
                            {org.status === "new" && (
                              <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-amber-dim text-crownd-amber text-[10px] font-bold tracking-wide uppercase'>
                                <span className='w-1.5 h-1.5 rounded-full bg-crownd-amber' />
                                Nouveau
                              </span>
                            )}
                            {org.status === "suspended" && (
                              <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-red-dim text-crownd-red text-[10px] font-bold tracking-wide uppercase'>
                                <span className='w-1.5 h-1.5 rounded-full bg-crownd-red' />
                                Suspendu
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className='text-[13px] font-bold text-crownd-blue'>
                              {org.credits}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className='text-[13px] font-bold text-(--text-primary)'>
                              {org.events}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className='text-[11px] font-medium text-(--text-primary)'>
                              {org.registeredDate}
                            </div>
                          </TableCell>
                          <TableCell className='text-center'>
                            <button
                              type='button'
                              className='px-2.5 py-1 rounded border border-crownd-blue-border text-crownd-blue text-[10px] font-bold hover:bg-crownd-blue-dim transition-colors'
                            >
                              Détails
                            </button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  {/* Pagination Controls */}
                  {pagination.totalPages > 1 && (
                    <div className='flex items-center justify-between px-5 py-3 border-t border-(--border-primary) bg-(--bg-secondary)'>
                      <div className='text-[11px] text-(--text-secondary)'>
                        Page {page} sur {pagination.totalPages} ·{" "}
                        {pagination.totalCount} organisateur
                        {pagination.totalCount > 1 ? "s" : ""}
                      </div>
                      <div className='flex items-center gap-2'>
                        <button
                          type='button'
                          onClick={() => setPage(Math.max(1, page - 1))}
                          disabled={page === 1}
                          className='p-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
                        >
                          <ChevronLeft className='w-4 h-4' />
                        </button>
                        <button
                          type='button'
                          onClick={() =>
                            setPage(Math.min(pagination.totalPages, page + 1))
                          }
                          disabled={page === pagination.totalPages}
                          className='p-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
                        >
                          <ChevronRight className='w-4 h-4' />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Mobile Card Layout */}
                <div className='md:hidden space-y-3'>
                  {filteredData?.map((org) => (
                    <div
                      key={org.id}
                      className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer p-4 space-y-3'
                    >
                      <div className='flex items-start justify-between'>
                        <div className='flex-1 min-w-0'>
                          <h3 className='text-[13px] font-bold text-(--text-primary) mb-0.5 truncate'>
                            {org.name}
                          </h3>
                          <p className='text-[11px] text-(--text-tertiary)'>
                            {org.email}
                          </p>
                        </div>
                        {org.status === "active" && (
                          <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-green-dim text-crownd-green text-[10px] font-bold tracking-wide uppercase'>
                            <span className='w-1.5 h-1.5 rounded-full bg-crownd-green' />
                            Actif
                          </span>
                        )}
                        {org.status === "new" && (
                          <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-amber-dim text-crownd-amber text-[10px] font-bold tracking-wide uppercase'>
                            <span className='w-1.5 h-1.5 rounded-full bg-crownd-amber' />
                            Nouveau
                          </span>
                        )}
                        {org.status === "suspended" && (
                          <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-red-dim text-crownd-red text-[10px] font-bold tracking-wide uppercase'>
                            <span className='w-1.5 h-1.5 rounded-full bg-crownd-red' />
                            Suspendu
                          </span>
                        )}
                      </div>

                      <div className='grid grid-cols-3 gap-3 text-xs'>
                        <div>
                          <span className='text-(--text-tertiary)'>
                            Crédits:{" "}
                          </span>
                          <span className='font-bold text-crownd-blue'>
                            {org.credits}
                          </span>
                        </div>
                        <div>
                          <span className='text-(--text-tertiary)'>
                            Événements:{" "}
                          </span>
                          <span className='font-bold text-(--text-primary)'>
                            {org.events}
                          </span>
                        </div>
                        <div>
                          <span className='text-(--text-tertiary)'>
                            Inscrit:{" "}
                          </span>
                          <span className='font-bold text-(--text-primary)'>
                            {org.registeredDate}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Mobile Pagination */}
                  {pagination.totalPages > 1 && (
                    <div className='flex items-center justify-between p-4 rounded-lg border border-(--border-primary) bg-(--bg-secondary)'>
                      <div className='text-[11px] text-(--text-secondary)'>
                        Page {page}/{pagination.totalPages}
                      </div>
                      <div className='flex items-center gap-2'>
                        <button
                          type='button'
                          onClick={() => setPage(Math.max(1, page - 1))}
                          disabled={page === 1}
                          className='p-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
                        >
                          <ChevronLeft className='w-4 h-4' />
                        </button>
                        <button
                          type='button'
                          onClick={() =>
                            setPage(Math.min(pagination.totalPages, page + 1))
                          }
                          disabled={page === pagination.totalPages}
                          className='p-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
                        >
                          <ChevronRight className='w-4 h-4' />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
