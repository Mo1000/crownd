import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { parseAsInteger, parseAsStringEnum, useQueryState } from "nuqs";
import { useAdminOrganizers } from "#/services/hook/queries/admin.service";
import { AdminTable, StatusBadge } from "#/components/admin/AdminTable";
import { AdminFilters, AdminFilter } from "#/components/admin/AdminFilters";
import {
  Users,
  UserCheck,
  UserPlus,
  UserX,
  Search,
  Filter,
} from "lucide-react";
import { OrganizerStatusEnum } from "#/enums/user.enum";
import { convertEnumToStringList } from "#/utils";
import useDebounce from "#/hooks/use-debounce";

export const Route = createFileRoute("/_authed/admin/organizers/")({
  component: OrganizersPage,
});

type OrganizerData = {
  id: number;
  name: string;
  email: string;
  registeredDate: string;
  status: "active" | "new" | "suspended";
  credits: number;
  events: number;
};

function OrganizersPage() {
  // URL-synced state with nuqs
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [search, setSearch] = useQueryState("search", { defaultValue: "" });
  const [status, setStatus] = useQueryState<OrganizerStatusEnum>(
    "status",
    parseAsStringEnum(convertEnumToStringList(OrganizerStatusEnum)).withDefault(
      OrganizerStatusEnum.ALL
    )
  );

  // Local state for immediate input feedback
  const [searchInput, setSearchInput] = useState(search || "");

  // Debounce the search input value
  const debouncedSearchValue = useDebounce(searchInput, 500);

  // Sync debounced value to URL state
  useEffect(() => {
    setSearch(debouncedSearchValue || null);
    if (debouncedSearchValue !== search) {
      setPage(1);
    }
  }, [debouncedSearchValue, setSearch, setPage, search]);

  // Sync URL state to input when navigating back/forward
  useEffect(() => {
    setSearchInput(search || "");
  }, [search]);

  // Fetch organizers with server-side pagination and filtering
  const { data, isLoading, error } = useAdminOrganizers({
    page,
    limit: 10,
    search,
    status,
  });

  // No need for client-side filtering anymore - all done server-side
  const filteredData = data?.data;

  const stats = data?.stats || { total: 0, active: 0, new: 0, suspended: 0 };
  const pagination = data?.pagination || {
    page: 1,
    limit: 10,
    totalCount: 0,
    totalPages: 0,
  };

  // Handle status filter - updates URL and resets to page 1
  const handleStatusFilter = (newStatus: OrganizerStatusEnum) => {
    setStatus(newStatus);
    setPage(1);
  };

  // Filter options for the dropdown
  const statusFilterOptions = [
    {
      value: "all",
      label: "Tous",
      count: stats.total,
      icon: <Users className='w-3.5 h-3.5 text-crownd-purple' />,
      color: "bg-crownd-purple-dim text-crownd-purple",
    },
    {
      value: "active",
      label: "Actifs",
      count: stats.active,
      icon: <UserCheck className='w-3.5 h-3.5 text-crownd-green' />,
      color: "bg-crownd-green-dim text-crownd-green",
    },
    {
      value: "new",
      label: "Nouveaux",
      count: stats.new,
      icon: <UserPlus className='w-3.5 h-3.5 text-crownd-amber' />,
      color: "bg-crownd-amber-dim text-crownd-amber",
    },
    {
      value: "suspended",
      label: "Suspendus",
      count: stats.suspended,
      icon: <UserX className='w-3.5 h-3.5 text-crownd-red' />,
      color: "bg-crownd-red-dim text-crownd-red",
    },
  ];

  // Define columns for AdminTable
  const columns = [
    {
      header: "Organisateur",
      accessor: (org: OrganizerData) => (
        <div>
          <div className='text-[13px] font-bold text-(--text-primary)'>
            {org.name}
          </div>
          <div className='text-[11px] text-(--text-tertiary) mt-0.5'>
            {org.email}
          </div>
        </div>
      ),
      headerClassName: "w-[35%]",
    },
    {
      header: "Statut",
      accessor: (org: OrganizerData) => (
        <StatusBadge
          status={org.status}
          label={
            org.status === "active"
              ? "Actif"
              : org.status === "new"
                ? "Nouveau"
                : "Suspendu"
          }
        />
      ),
    },
    {
      header: "Crédits",
      accessor: (org: OrganizerData) => (
        <div className='text-[13px] font-bold text-crownd-blue'>
          {org.credits}
        </div>
      ),
    },
    {
      header: "Événements",
      accessor: (org: OrganizerData) => (
        <div className='text-[13px] font-bold text-(--text-primary)'>
          {org.events}
        </div>
      ),
    },
    {
      header: "Inscrit le",
      accessor: (org: OrganizerData) => (
        <div className='text-[11px] font-medium text-(--text-primary)'>
          {org.registeredDate}
        </div>
      ),
    },
    {
      header: "Actions",
      accessor: (org: OrganizerData) => (
        <button
          type='button'
          className='px-2.5 py-1 rounded border border-crownd-blue-border text-crownd-blue text-[10px] font-bold hover:bg-crownd-blue-dim transition-colors'
        >
          Détails
        </button>
      ),
      headerClassName: "text-center",
      className: "text-center",
    },
  ];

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
            onClick={() => handleStatusFilter(OrganizerStatusEnum.ALL)}
            className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
              status === "all"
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
            onClick={() => handleStatusFilter(OrganizerStatusEnum.ACTIVE)}
            className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
              status === "active"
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
            onClick={() => handleStatusFilter(OrganizerStatusEnum.NEW)}
            className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
              status === "new"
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
            onClick={() => handleStatusFilter(OrganizerStatusEnum.SUSPENDED)}
            className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
              status === "suspended"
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

        {/* Filters and Search */}
        <div className='flex flex-col md:flex-row gap-3 mb-4'>
          {/* Search Bar */}
          <div className='relative flex-1'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-(--text-tertiary)' />
            <input
              type='text'
              placeholder='Rechercher un organisateur par nom ou email...'
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className='w-full pl-10 pr-4 py-2.5 rounded-lg border border-(--border-primary) bg-(--bg-primary) text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-crownd-blue focus:outline-none focus:ring-1 focus:ring-crownd-blue'
            />
          </div>

          {/* Status Filter Dropdown */}
          <AdminFilters>
            <AdminFilter
              label='Statut'
              value={status}
              options={statusFilterOptions}
              onChange={handleStatusFilter as (value: string) => void}
              icon={<Filter className='w-3.5 h-3.5 text-(--text-tertiary)' />}
            />
          </AdminFilters>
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

        {/* Table */}
        {!isLoading && !error && (
          <AdminTable
            data={(filteredData as any) || []}
            columns={columns}
            pagination={pagination}
            onPageChange={setPage}
            emptyMessage='Aucun organisateur trouvé'
            getRowKey={(org) => org.id}
          />
        )}

        {/* Mobile Card Layout */}
        {!isLoading && !error && (
          <div className='md:hidden space-y-3 mt-4'>
            {filteredData && filteredData.length > 0 ? (
              filteredData.map((org) => (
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
                    <StatusBadge
                      status={org.status as any}
                      label={
                        org.status === OrganizerStatusEnum.ACTIVE
                          ? "Actif"
                          : org.status === OrganizerStatusEnum.NEW
                            ? "Nouveau"
                            : "Suspendu"
                      }
                    />
                  </div>

                  <div className='grid grid-cols-3 gap-3 text-xs'>
                    <div>
                      <span className='text-(--text-tertiary)'>Crédits: </span>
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
                      <span className='text-(--text-tertiary)'>Inscrit: </span>
                      <span className='font-bold text-(--text-primary)'>
                        {org.registeredDate}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className='flex items-center justify-center py-12 rounded-[10px] border border-(--border-primary) bg-(--bg-primary)'>
                <p className='text-sm text-(--text-tertiary)'>
                  Aucun organisateur trouvé
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
