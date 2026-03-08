import { createFileRoute } from "@tanstack/react-router";
import * as XLSX from "xlsx";
import {
  Calendar,
  Search,
  Filter,
  TrendingUp,
  Users,
  Vote,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  debounce,
  parseAsInteger,
  parseAsStringEnum,
  useQueryState,
} from "nuqs";
import { useAdminEvents } from "#/services/hook/queries/admin.service";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table";
import { ErrorState, TableLoadingState } from "#/components/states";
import StatsCard from "#/components/StatsCard";
import { StatsCardsSkeletonGrid } from "#/components/StatsCardSkeleton";
import { EventStatusEnum } from "#/enums/event.enum";
import { convertEnumToStringList } from "#/utils";

export const Route = createFileRoute("/_authed/admin/events/")({
  component: RouteComponent,
});

function RouteComponent() {
  // Use nuqs for URL state management - syncs with URL query params
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [search, setSearch] = useQueryState("search", {
    defaultValue: "",
    limitUrlUpdates: debounce(500),
  });
  const [status, setStatus] = useQueryState<EventStatusEnum>(
    "status",
    parseAsStringEnum(convertEnumToStringList(EventStatusEnum)).withDefault(
      EventStatusEnum.All
    )
  );

  // Fetch data from server with pagination and filters
  // React Query will automatically refetch when query params change
  const { data, isLoading, isFetching, error } = useAdminEvents({
    page,
    limit: 10,
    search,
    status,
  });

  // Get pagination info from server response
  const pagination = data?.pagination;
  const events = data?.data || [];
  const totalPages = pagination?.totalPages || 0;
  const totalCount = pagination?.totalCount || 0;

  // Show error state (full page — only when there is no data at all)
  if (error && !data) {
    return <ErrorState />;
  }

  // Get stats from data
  const stats = data?.stats || {
    total: 0,
    active: 0,
    draft: 0,
    closed: 0,
  };

  const handleExport = () => {
    const wb = XLSX.utils.book_new();

    const headers = ["Nom", "Organisateur", "Statut", "Votes", "Revenus (FCFA)", "Catégories", "Nominés", "Clôture"];
    const rows = events.map((e) => [
      e.name,
      e.organizer,
      e.status,
      e.totalVotes,
      e.revenue,
      e.categories,
      e.nominees,
      e.votingCloseAt ?? "",
    ]);
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headers, ...rows]), "Événements");

    const statsRows = [
      ["Indicateur", "Valeur"],
      ["Total", stats.total],
      ["Live", stats.active],
      ["Brouillon", stats.draft],
      ["Terminés", stats.closed],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(statsRows), "Stats");

    const date = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `crownd-evenements-${date}.xlsx`);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Non définie";
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("fr-FR").format(num);
  };

  const getStatusBadge = (status: EventStatusEnum) => {
    switch (status) {
      case EventStatusEnum.ACTIVE:
        return (
          <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-green-dim text-crownd-green text-[10px] font-bold tracking-wide uppercase'>
            <span className='w-1.5 h-1.5 rounded-full bg-crownd-green' />
            Live
          </span>
        );
      case EventStatusEnum.DRAFT:
        return (
          <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-surface-elevated text-content-subtle text-[10px] font-bold tracking-wide uppercase'>
            <span className='w-1.5 h-1.5 rounded-full bg-content-subtle' />
            Brouillon
          </span>
        );
      case EventStatusEnum.CLOSED:
        return (
          <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-surface-elevated text-content-secondary text-[10px] font-bold tracking-wide uppercase'>
            <span className='w-1.5 h-1.5 rounded-full bg-content-secondary' />
            Terminé
          </span>
        );
    }
  };

  return (
    <div className='flex flex-col h-full'>
      {/* Topbar */}
      <div className='shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-divider bg-surface'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='text-sm md:text-base font-bold text-content'>
            Événements
          </h1>
          <p className='text-[10px] md:text-[11px] text-content-subtle hidden sm:block'>
            Vue globale de tous les événements créés sur Crownd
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
        {/* Stats Cards — skeleton on first load, real data otherwise */}
        {isLoading ? (
          <StatsCardsSkeletonGrid count={4} />
        ) : (
          <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-6'>
            <StatsCard
              color='crownd-purple'
              condition={status === EventStatusEnum.All}
              onClick={() => { setStatus(EventStatusEnum.All); setPage(1); }}
              stats={{ value: stats.total, title: "Total" }}
            >
              <Calendar className='w-4 h-4 text-crownd-purple' />
            </StatsCard>

            <StatsCard
              color='crownd-green'
              condition={status === EventStatusEnum.ACTIVE}
              onClick={() => { setStatus(EventStatusEnum.ACTIVE); setPage(1); }}
              stats={{ value: stats.active, title: "Live" }}
            >
              <TrendingUp className='w-4 h-4 text-crownd-green' />
            </StatsCard>

            <StatsCard
              color='crownd-amber'
              condition={status === EventStatusEnum.DRAFT}
              onClick={() => { setStatus(EventStatusEnum.DRAFT); setPage(1); }}
              stats={{ value: stats.draft, title: "Brouillon" }}
            >
              <Filter className='w-4 h-4 text-crownd-amber' />
            </StatsCard>

            <StatsCard
              color='content-secondary'
              condition={status === EventStatusEnum.CLOSED}
              onClick={() => { setStatus(EventStatusEnum.CLOSED); setPage(1); }}
              stats={{ value: stats.closed, title: "Terminé" }}
            >
              <Calendar className='w-4 h-4 text-content-secondary' />
            </StatsCard>
          </div>
        )}

        {/* Search Bar */}
        <div className='mb-4'>
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-subtle' />
            <input
              type='text'
              placeholder='Rechercher un événement ou organisateur...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='w-full pl-10 pr-4 py-2.5 rounded-lg border border-divider bg-surface text-sm text-content placeholder:text-content-subtle focus:border-crownd-blue focus:outline-none focus:ring-1 focus:ring-crownd-blue'
            />
          </div>
        </div>

        {/* Events List */}
        {!isFetching && events.length === 0 ? (
          <div className='rounded-[10px] border border-divider bg-surface p-12 text-center'>
            <p className='text-sm text-content-subtle'>
              Aucun événement trouvé
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className='hidden md:block rounded-[10px] border border-divider bg-surface overflow-hidden shadow-sm'>
              <Table>
                <TableHeader>
                  <TableRow className='bg-surface-elevated hover:bg-surface-elevated'>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle w-[30%]'>
                      Événement
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle'>
                      Organisateur
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle text-center'>
                      Votes
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle text-center'>
                      Revenus
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle text-center'>
                      Clôture
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle text-center'>
                      Statut
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle text-center'>
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isFetching ? (
                    <TableRow>
                      <TableCell colSpan={7} className='p-0'>
                        <TableLoadingState rows={Math.max(events.length, 5)} />
                      </TableCell>
                    </TableRow>
                  ) : null}
                  {!isFetching && events.map((event) => (
                    <TableRow key={event.id} className='cursor-pointer'>
                      <TableCell>
                        <div className='text-[13px] font-bold text-content'>
                          {event.name}
                        </div>
                        <div className='text-[11px] text-content-subtle mt-0.5'>
                          {event.categories} catégories · {event.nominees}{" "}
                          nominés
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='text-[12px] text-content-secondary flex items-center gap-1.5'>
                          <Users className='w-3 h-3' />
                          {event.organizer}
                        </div>
                      </TableCell>
                      <TableCell className='text-center'>
                        <div className='text-[13px] font-bold text-crownd-blue flex items-center justify-center gap-1'>
                          <Vote className='w-3.5 h-3.5' />
                          {formatNumber(event.totalVotes)}
                        </div>
                      </TableCell>
                      <TableCell className='text-center'>
                        <div className='text-[13px] font-bold text-crownd-green'>
                          {formatNumber(event.revenue / 1000)}K
                        </div>
                        <div className='text-[10px] text-content-subtle'>
                          FCFA
                        </div>
                      </TableCell>
                      <TableCell className='text-center'>
                        <div className='text-[11px] font-medium text-content'>
                          {formatDate(event.votingCloseAt)}
                        </div>
                        {event.daysRemaining !== null &&
                          event.status === "active" && (
                            <div className='text-[10px] text-crownd-amber font-semibold mt-0.5'>
                              {event.daysRemaining}j restants
                            </div>
                          )}
                      </TableCell>
                      <TableCell className='text-center'>
                        {getStatusBadge(event.status)}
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
              {totalPages > 1 && (
                <div className='flex items-center justify-between px-5 py-3 border-t border-divider bg-surface-alt'>
                  <div className='text-[11px] text-content-secondary'>
                    Page {page} sur {totalPages} · {totalCount} événement
                    {totalCount > 1 ? "s" : ""}
                  </div>
                  <div className='flex items-center gap-2'>
                    <button
                      type='button'
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className='px-3 py-1.5 rounded border border-divider text-content-secondary hover:bg-surface-elevated disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 text-[11px] font-medium'
                    >
                      <ChevronLeft className='w-3.5 h-3.5' />
                      Précédent
                    </button>
                    <button
                      type='button'
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page === totalPages}
                      className='px-3 py-1.5 rounded border border-divider text-content-secondary hover:bg-surface-elevated disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 text-[11px] font-medium'
                    >
                      Suivant
                      <ChevronRight className='w-3.5 h-3.5' />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Card Layout */}
            <div className='md:hidden space-y-3'>
              {isFetching && (
                <div className='rounded-[10px] border border-divider bg-surface overflow-hidden shadow-sm'>
                  <TableLoadingState rows={Math.max(events.length, 3)} />
                </div>
              )}
              {!isFetching && events.map((event) => (
                <div
                  key={event.id}
                  className='rounded-[10px] border border-divider bg-surface overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer p-4 space-y-3'
                >
                  <div className='flex items-start justify-between'>
                    <div className='flex-1 min-w-0'>
                      <h3 className='text-[13px] font-bold text-content mb-0.5 truncate'>
                        {event.name}
                      </h3>
                      <p className='text-[11px] text-content-subtle'>
                        {event.organizer}
                      </p>
                    </div>
                    {getStatusBadge(event.status)}
                  </div>

                  <div className='grid grid-cols-2 gap-3 text-xs'>
                    <div>
                      <span className='text-content-subtle'>Votes: </span>
                      <span className='font-bold text-crownd-blue'>
                        {formatNumber(event.totalVotes)}
                      </span>
                    </div>
                    <div>
                      <span className='text-content-subtle'>Revenus: </span>
                      <span className='font-bold text-crownd-green'>
                        {formatNumber(event.revenue)} FCFA
                      </span>
                    </div>
                    <div>
                      <span className='text-content-subtle'>Catégories: </span>
                      <span className='font-bold text-content'>
                        {event.categories}
                      </span>
                    </div>
                    <div>
                      <span className='text-content-subtle'>Nominés: </span>
                      <span className='font-bold text-content'>
                        {event.nominees}
                      </span>
                    </div>
                  </div>

                  {event.daysRemaining !== null &&
                    event.status === "active" && (
                      <div className='pt-2 border-t border-divider'>
                        <div className='text-[11px] text-crownd-amber font-semibold'>
                          ⏰ Clôture dans {event.daysRemaining} jours
                        </div>
                      </div>
                    )}
                </div>
              ))}

              {/* Mobile Pagination */}
              {totalPages > 1 && (
                <div className='flex items-center justify-between p-4 rounded-lg border border-divider bg-surface-alt'>
                  <div className='text-[11px] text-content-secondary'>
                    Page {page}/{totalPages}
                  </div>
                  <div className='flex items-center gap-2'>
                    <button
                      type='button'
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className='px-3 py-1.5 rounded border border-divider text-content-secondary hover:bg-surface-elevated disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 text-[11px] font-medium'
                    >
                      <ChevronLeft className='w-3.5 h-3.5' />
                      Précédent
                    </button>
                    <button
                      type='button'
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page === totalPages}
                      className='px-3 py-1.5 rounded border border-divider text-content-secondary hover:bg-surface-elevated disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 text-[11px] font-medium'
                    >
                      Suivant
                      <ChevronRight className='w-3.5 h-3.5' />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
