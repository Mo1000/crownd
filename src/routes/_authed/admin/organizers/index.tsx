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
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  Users,
  UserCheck,
  UserPlus,
  UserX,
  Search,
} from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";
import { Input } from "#/components/ui/input";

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

  // Handle page change
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPage(newPage);
    }
  };

  // Handle search
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value || null);
    setPage(1); // Reset to first page on search
  };

  // Handle status filter
  const handleStatusFilter = (status: OrganizerStatus) => {
    setSelectedStatus(status);
    setPage(1); // Reset to first page on filter
  };

  return (
    <div className='flex flex-col gap-6 p-6'>
      {/* Header */}
      <div className='flex flex-col gap-2'>
        <h1 className='text-2xl font-bold text-(--text-primary)'>
          Organisateurs
        </h1>
        <p className='text-sm text-(--text-secondary)'>
          Gérez tous les organisateurs inscrits sur la plateforme
        </p>
      </div>

      {/* Stats Cards */}
      <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
        {/* Total */}
        <button
          type='button'
          onClick={() => handleStatusFilter("all")}
          className={`flex flex-col gap-3 rounded-lg border p-5 transition-all ${
            selectedStatus === "all"
              ? "border-[var(--crownd-blue)] bg-[var(--crownd-blue-dim)]"
              : "border-(--border-primary) bg-(--bg-primary) hover:bg-(--bg-secondary)"
          }`}
        >
          <div className='flex items-center gap-2'>
            <div className='rounded-md bg-[var(--crownd-blue-dim)] p-2'>
              <Users className='h-4 w-4 text-[var(--crownd-blue)]' />
            </div>
            <span className='text-sm font-medium text-(--text-secondary)'>
              Total
            </span>
          </div>
          <div className='text-2xl font-bold text-(--text-primary)'>
            {stats.total}
          </div>
        </button>

        {/* Active */}
        <button
          type='button'
          onClick={() => handleStatusFilter("active")}
          className={`flex flex-col gap-3 rounded-lg border p-5 transition-all ${
            selectedStatus === "active"
              ? "border-[var(--crownd-green)] bg-[var(--crownd-green-dim)]"
              : "border-(--border-primary) bg-(--bg-primary) hover:bg-(--bg-secondary)"
          }`}
        >
          <div className='flex items-center gap-2'>
            <div className='rounded-md bg-[var(--crownd-green-dim)] p-2'>
              <UserCheck className='h-4 w-4 text-[var(--crownd-green)]' />
            </div>
            <span className='text-sm font-medium text-(--text-secondary)'>
              Actifs
            </span>
          </div>
          <div className='text-2xl font-bold text-(--text-primary)'>
            {stats.active}
          </div>
        </button>

        {/* New */}
        <button
          type='button'
          onClick={() => handleStatusFilter("new")}
          className={`flex flex-col gap-3 rounded-lg border p-5 transition-all ${
            selectedStatus === "new"
              ? "border-[var(--crownd-amber)] bg-[var(--crownd-amber-dim)]"
              : "border-(--border-primary) bg-(--bg-primary) hover:bg-(--bg-secondary)"
          }`}
        >
          <div className='flex items-center gap-2'>
            <div className='rounded-md bg-[var(--crownd-amber-dim)] p-2'>
              <UserPlus className='h-4 w-4 text-[var(--crownd-amber)]' />
            </div>
            <span className='text-sm font-medium text-(--text-secondary)'>
              Nouveaux
            </span>
          </div>
          <div className='text-2xl font-bold text-(--text-primary)'>
            {stats.new}
          </div>
        </button>

        {/* Suspended */}
        <button
          type='button'
          onClick={() => handleStatusFilter("suspended")}
          className={`flex flex-col gap-3 rounded-lg border p-5 transition-all ${
            selectedStatus === "suspended"
              ? "border-[var(--crownd-red)] bg-[var(--crownd-red-dim)]"
              : "border-(--border-primary) bg-(--bg-primary) hover:bg-(--bg-secondary)"
          }`}
        >
          <div className='flex items-center gap-2'>
            <div className='rounded-md bg-[var(--crownd-red-dim)] p-2'>
              <UserX className='h-4 w-4 text-[var(--crownd-red)]' />
            </div>
            <span className='text-sm font-medium text-(--text-secondary)'>
              Suspendus
            </span>
          </div>
          <div className='text-2xl font-bold text-(--text-primary)'>
            {stats.suspended}
          </div>
        </button>
      </div>

      {/* Search Bar */}
      <div className='flex items-center gap-4'>
        <div className='relative flex-1'>
          <Search className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)' />
          <Input
            type='text'
            placeholder='Rechercher par nom ou email...'
            value={search || ""}
            onChange={handleSearchChange}
            className='pl-10'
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

      {/* Table - Desktop */}
      {!isLoading && !error && (
        <div className='hidden md:block overflow-hidden rounded-lg border border-(--border-primary) bg-(--bg-primary)'>
          <Table>
            <TableHeader>
              <TableRow className='bg-(--bg-tertiary) hover:bg-(--bg-tertiary)'>
                <TableHead className='font-semibold text-(--text-primary)'>
                  Organisateur
                </TableHead>
                <TableHead className='font-semibold text-(--text-primary)'>
                  Statut
                </TableHead>
                <TableHead className='font-semibold text-(--text-primary)'>
                  Crédits
                </TableHead>
                <TableHead className='font-semibold text-(--text-primary)'>
                  Événements
                </TableHead>
                <TableHead className='font-semibold text-(--text-primary)'>
                  Inscrit le
                </TableHead>
                <TableHead className='text-right font-semibold text-(--text-primary)'>
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData && filteredData.length > 0 ? (
                filteredData.map((org) => (
                  <TableRow
                    key={org.id}
                    className='hover:bg-(--bg-secondary) transition-colors'
                  >
                    {/* Organisateur */}
                    <TableCell>
                      <div className='flex flex-col'>
                        <span className='font-medium text-(--text-primary)'>
                          {org.name}
                        </span>
                        <span className='text-sm text-(--text-secondary)'>
                          {org.email}
                        </span>
                      </div>
                    </TableCell>

                    {/* Statut */}
                    <TableCell>
                      {org.status === "active" && (
                        <Badge
                          variant='outline'
                          className='border-[var(--crownd-green)] bg-[var(--crownd-green-dim)] text-[var(--crownd-green)]'
                        >
                          ● Actif
                        </Badge>
                      )}
                      {org.status === "new" && (
                        <Badge
                          variant='outline'
                          className='border-[var(--crownd-amber)] bg-[var(--crownd-amber-dim)] text-[var(--crownd-amber)]'
                        >
                          ● Nouveau
                        </Badge>
                      )}
                      {org.status === "suspended" && (
                        <Badge
                          variant='outline'
                          className='border-[var(--crownd-red)] bg-[var(--crownd-red-dim)] text-[var(--crownd-red)]'
                        >
                          ● Suspendu
                        </Badge>
                      )}
                    </TableCell>

                    {/* Crédits */}
                    <TableCell>
                      <span className='font-medium text-(--text-primary)'>
                        {org.credits}
                      </span>
                    </TableCell>

                    {/* Événements */}
                    <TableCell>
                      <span className='text-(--text-primary)'>
                        {org.events}
                      </span>
                    </TableCell>

                    {/* Inscrit le */}
                    <TableCell>
                      <span className='text-sm text-(--text-secondary)'>
                        {org.registeredDate}
                      </span>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className='text-right'>
                      <Button
                        variant='ghost'
                        size='sm'
                        className='text-[var(--crownd-blue)] hover:bg-[var(--crownd-blue-dim)]'
                      >
                        Détails
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className='h-24 text-center text-(--text-secondary)'
                  >
                    Aucun organisateur trouvé
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Cards - Mobile */}
      {!isLoading && !error && (
        <div className='flex flex-col gap-4 md:hidden'>
          {filteredData && filteredData.length > 0 ? (
            filteredData.map((org) => (
              <div
                key={org.id}
                className='flex flex-col gap-4 rounded-lg border border-(--border-primary) bg-(--bg-primary) p-4'
              >
                {/* Header */}
                <div className='flex items-start justify-between'>
                  <div className='flex flex-col'>
                    <span className='font-medium text-(--text-primary)'>
                      {org.name}
                    </span>
                    <span className='text-sm text-(--text-secondary)'>
                      {org.email}
                    </span>
                  </div>
                  {org.status === "active" && (
                    <Badge
                      variant='outline'
                      className='border-[var(--crownd-green)] bg-[var(--crownd-green-dim)] text-[var(--crownd-green)]'
                    >
                      ● Actif
                    </Badge>
                  )}
                  {org.status === "new" && (
                    <Badge
                      variant='outline'
                      className='border-[var(--crownd-amber)] bg-[var(--crownd-amber-dim)] text-[var(--crownd-amber)]'
                    >
                      ● Nouveau
                    </Badge>
                  )}
                  {org.status === "suspended" && (
                    <Badge
                      variant='outline'
                      className='border-[var(--crownd-red)] bg-[var(--crownd-red-dim)] text-[var(--crownd-red)]'
                    >
                      ● Suspendu
                    </Badge>
                  )}
                </div>

                {/* Stats Grid */}
                <div className='grid grid-cols-3 gap-4'>
                  <div className='flex flex-col gap-1'>
                    <span className='text-xs text-(--text-secondary)'>
                      Crédits
                    </span>
                    <span className='font-medium text-(--text-primary)'>
                      {org.credits}
                    </span>
                  </div>
                  <div className='flex flex-col gap-1'>
                    <span className='text-xs text-(--text-secondary)'>
                      Événements
                    </span>
                    <span className='text-(--text-primary)'>{org.events}</span>
                  </div>
                  <div className='flex flex-col gap-1'>
                    <span className='text-xs text-(--text-secondary)'>
                      Inscrit le
                    </span>
                    <span className='text-xs text-(--text-secondary)'>
                      {org.registeredDate}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <Button
                  variant='outline'
                  size='sm'
                  className='w-full text-[var(--crownd-blue)]'
                >
                  Voir les détails
                </Button>
              </div>
            ))
          ) : (
            <div className='flex items-center justify-center py-12'>
              <p className='text-sm text-(--text-secondary)'>
                Aucun organisateur trouvé
              </p>
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && !error && pagination.totalPages > 1 && (
        <div className='flex items-center justify-between border-t border-(--border-primary) pt-4'>
          <div className='text-sm text-(--text-secondary)'>
            Page {pagination.page} sur {pagination.totalPages} (
            {pagination.totalCount} organisateur
            {pagination.totalCount > 1 ? "s" : ""})
          </div>
          <div className='flex items-center gap-2'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              className='flex items-center gap-2'
            >
              <ChevronLeft className='h-4 w-4' />
              Précédent
            </Button>
            <Button
              variant='outline'
              size='sm'
              onClick={() => handlePageChange(page + 1)}
              disabled={page === pagination.totalPages}
              className='flex items-center gap-2'
            >
              Suivant
              <ChevronRight className='h-4 w-4' />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
