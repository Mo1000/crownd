import {createFileRoute, Link} from "@tanstack/react-router";
import * as XLSX from "xlsx";
import {debounce, parseAsInteger, parseAsStringEnum, useQueryState,} from "nuqs";
import {useAdminOrganizers} from "#/services/hook/queries/admin.service";
import {AdminTable, StatusBadge} from "#/components/admin/AdminTable";
import {AdminFilter, AdminFilters} from "#/components/admin/AdminFilters";
import {AlertTriangle, Filter, Search, UserCheck, UserPlus, Users, UserX,} from "lucide-react";
import {OrganizerStatusEnum} from "#/enums/user.enum";
import {convertEnumToStringList} from "#/utils";
import {ErrorState, LoadingState} from "#/components/states";
import StatsCard from "#/components/StatsCard.tsx";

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
  const [search, setSearch] = useQueryState("search", {
    defaultValue: "",

    limitUrlUpdates: debounce(500),
  });
  const [status, setStatus] = useQueryState<OrganizerStatusEnum>(
    "status",
    parseAsStringEnum(convertEnumToStringList(OrganizerStatusEnum)).withDefault(
      OrganizerStatusEnum.ALL
    )
  );

  // Fetch organizers with server-side pagination and filtering
  const {data, isLoading, error} = useAdminOrganizers({
    page,
    limit: 10,
    search,
    status,
  });


  // No need for client-side filtering anymore - all done server-side
  const filteredData = data?.data;

  const stats = data?.stats || {total: 0, active: 0, new: 0, suspended: 0, lowCredit: 0};
  const pagination = data?.pagination || {
    page: 1,
    limit: 10,
    totalCount: 0,
    totalPages: 0,
  };

  const handleExport = () => {
    const wb = XLSX.utils.book_new();

    const headers = ["Nom", "Email", "Statut", "Crédits", "Événements", "Inscrit le"];
    const rows = (filteredData || []).map((org) => [
      org.name,
      org.email,
      org.status,
      org.credits,
      org.events,
      org.registeredDate,
    ]);
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headers, ...rows]), "Organisateurs");

    const statsRows = [
      ["Indicateur", "Valeur"],
      ["Total", stats.total],
      ["Actifs", stats.active],
      ["Nouveaux", stats.new],
      ["Suspendus", stats.suspended],
      ["Crédits faibles (< 15)", stats.lowCredit],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(statsRows), "Stats");

    const date = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `crownd-organisateurs-${date}.xlsx`);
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
      icon: <Users className='w-3.5 h-3.5 text-crownd-purple'/>,
      color: "bg-crownd-purple-dim text-crownd-purple",
    },
    {
      value: "active",
      label: "Actifs",
      count: stats.active,
      icon: <UserCheck className='w-3.5 h-3.5 text-crownd-green'/>,
      color: "bg-crownd-green-dim text-crownd-green",
    },
    {
      value: "new",
      label: "Nouveaux",
      count: stats.new,
      icon: <UserPlus className='w-3.5 h-3.5 text-crownd-amber'/>,
      color: "bg-crownd-amber-dim text-crownd-amber",
    },
    {
      value: "suspended",
      label: "Suspendus",
      count: stats.suspended,
      icon: <UserX className='w-3.5 h-3.5 text-crownd-red'/>,
      color: "bg-crownd-red-dim text-crownd-red",
    },
  ];

  // Define columns for AdminTable
  const columns = [
    {
      header: "Organisateur",
      accessor: (org: OrganizerData) => (
        <div>
          <div className='text-[13px] font-bold text-content'>{org.name}</div>
          <div className='text-[11px] text-content-subtle mt-0.5'>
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
        <div className='text-[13px] font-bold text-content'>{org.events}</div>
      ),
    },
    {
      header: "Inscrit le",
      accessor: (org: OrganizerData) => (
        <div className='text-[11px] font-medium text-content'>
          {org.registeredDate}
        </div>
      ),
    },
    {
      header: "Actions",
      accessor: (org: OrganizerData) => (
        <Link
          to='/admin/organizers/$organizerId'
          params={{organizerId: String(org.id)}}
          className='inline-block px-2.5 py-1 rounded border border-crownd-blue-border text-crownd-blue text-[10px] font-bold hover:bg-crownd-blue-dim transition-colors'
        >
          Détails
        </Link>
      ),
      headerClassName: "text-center",
      className: "text-center",
    },
  ];

  return (
    <div className='flex flex-col h-full'>
      {/* Topbar */}
      <div className='shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-divider bg-surface'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='text-sm md:text-base font-bold text-content'>
            Organisateurs
          </h1>
          <p className='text-[10px] md:text-[11px] text-content-subtle hidden sm:block'>
            Gérez tous les organisateurs inscrits sur la plateforme
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <button
            type='button'
            onClick={handleExport}
            className='px-3 md:px-4 py-2 rounded-lg bg-crownd-blue hover:bg-crownd-blue-light text-white text-[10px] md:text-xs font-bold transition-colors'
          >
            Exporter
          </button>
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7'>
        {/* Stats Cards */}
        <div className='grid grid-cols-2 md:grid-cols-5 gap-3 mb-6'>
          <StatsCard
            color='crownd-purple'
            condition={status === OrganizerStatusEnum.ALL}
            onClick={() => handleStatusFilter(OrganizerStatusEnum.ALL)}
            stats={{ value: stats.total, title: "Total" }}
          >
            <Users className='w-4 h-4 text-crownd-purple' />
          </StatsCard>

          <StatsCard
            color='crownd-green'
            condition={status === OrganizerStatusEnum.ACTIVE}
            onClick={() => handleStatusFilter(OrganizerStatusEnum.ACTIVE)}
            stats={{ value: stats.active, title: "Actifs" }}
          >
            <UserCheck className='w-4 h-4 text-crownd-green' />
          </StatsCard>

          <StatsCard
            color='crownd-amber'
            condition={status === OrganizerStatusEnum.NEW}
            onClick={() => handleStatusFilter(OrganizerStatusEnum.NEW)}
            stats={{ value: stats.new, title: "Nouveaux" }}
          >
            <UserPlus className='w-4 h-4 text-crownd-amber' />
          </StatsCard>

          <StatsCard
            color='crownd-red'
            condition={status === OrganizerStatusEnum.SUSPENDED}
            onClick={() => handleStatusFilter(OrganizerStatusEnum.SUSPENDED)}
            stats={{ value: stats.suspended, title: "Suspendus" }}
          >
            <UserX className='w-4 h-4 text-crownd-red' />
          </StatsCard>

          <StatsCard
            color='crownd-amber'
            condition={status === OrganizerStatusEnum.LOW_CREDIT}
            onClick={() => handleStatusFilter(OrganizerStatusEnum.LOW_CREDIT)}
            stats={{ value: stats.lowCredit, title: "Crédits faibles", subtitle: "< 15 crédits" }}
          >
            <AlertTriangle className='w-4 h-4 text-crownd-amber' />
          </StatsCard>
        </div>

        {/* Filters and Search */}
        <div className='flex flex-col md:flex-row gap-3 mb-4'>
          {/* Search Bar */}
          <div className='relative flex-1'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-subtle'/>
            <input
              type='text'
              placeholder='Rechercher un organisateur par nom ou email...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='w-full pl-10 pr-4 py-2.5 rounded-lg border border-divider bg-surface text-sm text-content placeholder:text-content-subtle focus:border-crownd-blue focus:outline-none focus:ring-1 focus:ring-crownd-blue'
            />
          </div>

          {/* Status Filter Dropdown */}
          <AdminFilters>
            <AdminFilter
              label='Statut'
              value={status}
              options={statusFilterOptions}
              onChange={handleStatusFilter as (value: string) => void}
              icon={<Filter className='w-3.5 h-3.5 text-content-subtle'/>}
            />
          </AdminFilters>
        </div>

        {/* Loading State */}
        {isLoading && (
          <LoadingState/>
        )}

        {/* Error State */}
        {error && <ErrorState/>}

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
                <Link
                  key={org.id}
                  to='/admin/organizers/$organizerId'
                  params={{organizerId: String(org.id)}}
                  className='block rounded-[10px] border border-divider bg-surface overflow-hidden shadow-sm hover:shadow-md transition-shadow p-4 space-y-3'
                >
                  <div className='flex items-start justify-between'>
                    <div className='flex-1 min-w-0'>
                      <h3 className='text-[13px] font-bold text-content mb-0.5 truncate'>
                        {org.name}
                      </h3>
                      <p className='text-[11px] text-content-subtle'>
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
                      <span className='text-content-subtle'>Crédits: </span>
                      <span className='font-bold text-crownd-blue'>
                        {org.credits}
                      </span>
                    </div>
                    <div>
                      <span className='text-content-subtle'>Événements: </span>
                      <span className='font-bold text-content'>
                        {org.events}
                      </span>
                    </div>
                    <div>
                      <span className='text-content-subtle'>Inscrit: </span>
                      <span className='font-bold text-content'>
                        {org.registeredDate}
                      </span>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className='flex items-center justify-center py-12 rounded-[10px] border border-divider bg-surface'>
                <p className='text-sm text-content-subtle'>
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
