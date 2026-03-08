import { createFileRoute } from "@tanstack/react-router";
import * as XLSX from "xlsx";
import {
  Vote,
  Search,
  DollarSign,
  Gift,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  User,
  Calendar,
} from "lucide-react";
import {
  debounce,
  parseAsInteger,
  parseAsStringEnum,
  useQueryState,
} from "nuqs";
import { useAdminVotes } from "#/services/hook/queries/admin.service";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table";
import { ErrorState, LoadingState } from "#/components/states";
import StatsCard from "#/components/StatsCard";
import { VoteTypeEnum } from "#/enums/user.enum";
import { convertEnumToStringList } from "#/utils";

export const Route = createFileRoute("/_authed/admin/votes")({
  component: VotesPage,
});

function VotesPage() {
  // Use nuqs for URL state management - syncs with URL query params
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [search, setSearch] = useQueryState("search", {
    defaultValue: "",
    limitUrlUpdates: debounce(500),
  });
  const [type, setType] = useQueryState<VoteTypeEnum>(
    "type",
    parseAsStringEnum(convertEnumToStringList(VoteTypeEnum)).withDefault(
      VoteTypeEnum.ALL
    )
  );

  // Fetch data from server with pagination and filters
  const { data, isLoading, error } = useAdminVotes({
    page,
    limit: 10,
    search,
    type,
  });

  // Get pagination info from server response
  const pagination = data?.pagination;
  const votes = data?.data || [];
  const totalPages = pagination?.totalPages || 0;
  const totalCount = pagination?.totalCount || 0;

  // Show loading state
  if (isLoading) {
    return <LoadingState />;
  }

  // Show error state
  if (error) {
    return <ErrorState />;
  }

  // Get stats from data
  const stats = data?.stats || {
    total: 0,
    free: 0,
    paid: 0,
    revenue: 0,
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("fr-FR").format(num);
  };

  const handleExport = () => {
    const wb = XLSX.utils.book_new();

    const headers = ["Nominé", "Catégorie", "Événement", "Type", "Quantité", "Montant (FCFA)", "Email votant", "Date"];
    const rows = votes.map((v) => [
      v.nominee,
      v.category,
      v.event,
      v.isPaid ? "Payant" : "Gratuit",
      v.voteCount,
      v.isPaid ? v.totalAmount : 0,
      v.voterEmail ?? "",
      v.votedAt,
    ]);
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headers, ...rows]), "Votes");

    const statsRows = [
      ["Indicateur", "Valeur"],
      ["Total votes", stats.total],
      ["Votes payants", stats.paid],
      ["Votes gratuits", stats.free],
      ["Revenus votes (FCFA)", stats.revenue],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(statsRows), "Stats");

    const date = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `crownd-votes-${date}.xlsx`);
  };

  const getVoteTypeBadge = (isPaid: boolean) => {
    if (isPaid) {
      return (
        <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-green-dim text-crownd-green text-[10px] font-bold tracking-wide uppercase'>
          <CreditCard className='w-3 h-3' />
          Payant
        </span>
      );
    }
    return (
      <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-blue-dim text-crownd-blue text-[10px] font-bold tracking-wide uppercase'>
        <Gift className='w-3 h-3' />
        Gratuit
      </span>
    );
  };

  return (
    <div className='flex flex-col h-full'>
      {/* Topbar */}
      <div className='shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-divider bg-surface'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='text-sm md:text-base font-bold text-content'>Votes</h1>
          <p className='text-[10px] md:text-[11px] text-content-subtle hidden sm:block'>
            Historique de tous les votes sur la plateforme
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
        <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-6'>
          <StatsCard
            color='crownd-purple'
            condition={type === VoteTypeEnum.ALL}
            onClick={() => { setType(VoteTypeEnum.ALL); setPage(1); }}
            stats={{ value: formatNumber(stats.total), title: "Total Votes" }}
          >
            <Vote className='w-4 h-4 text-crownd-purple' />
          </StatsCard>

          <StatsCard
            color='crownd-green'
            condition={type === VoteTypeEnum.PAID}
            onClick={() => { setType(VoteTypeEnum.PAID); setPage(1); }}
            stats={{ value: formatNumber(stats.paid), title: "Votes Payants" }}
          >
            <CreditCard className='w-4 h-4 text-crownd-green' />
          </StatsCard>

          <StatsCard
            color='crownd-blue'
            condition={type === VoteTypeEnum.FREE}
            onClick={() => { setType(VoteTypeEnum.FREE); setPage(1); }}
            stats={{ value: formatNumber(stats.free), title: "Votes Gratuits" }}
          >
            <Gift className='w-4 h-4 text-crownd-blue' />
          </StatsCard>

          <StatsCard
            color='crownd-amber'
            condition={false}
            stats={{ value: `${formatNumber(stats.revenue / 1000)}K`, title: "Revenus Votes" }}
          >
            <DollarSign className='w-4 h-4 text-crownd-amber' />
          </StatsCard>
        </div>

        {/* Search Bar */}
        <div className='mb-4'>
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-subtle' />
            <input
              type='text'
              placeholder='Rechercher un nominé, événement ou email...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='w-full pl-10 pr-4 py-2.5 rounded-lg border border-divider bg-surface text-sm text-content placeholder:text-content-subtle focus:border-crownd-blue focus:outline-none focus:ring-1 focus:ring-crownd-blue'
            />
          </div>
        </div>

        {/* Votes List */}
        {votes.length === 0 ? (
          <div className='rounded-[10px] border border-divider bg-surface p-12 text-center'>
            <p className='text-sm text-content-subtle'>Aucun vote trouvé</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className='hidden md:block rounded-[10px] border border-divider bg-surface overflow-hidden shadow-sm'>
              <Table>
                <TableHeader>
                  <TableRow className='bg-surface-elevated hover:bg-surface-elevated'>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle w-[25%]'>
                      Nominé
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle'>
                      Catégorie
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle'>
                      Événement
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle text-center'>
                      Quantité
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle text-center'>
                      Type
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle text-center'>
                      Montant
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle'>
                      Date
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {votes.map((vote) => (
                    <TableRow key={vote.id} className='cursor-pointer'>
                      <TableCell>
                        <div className='flex items-center gap-2'>
                          {vote.nomineePhoto ? (
                            <img
                              src={vote.nomineePhoto}
                              alt={vote.nominee}
                              className='w-8 h-8 rounded-full object-cover'
                            />
                          ) : (
                            <div className='w-8 h-8 rounded-full bg-surface-elevated flex items-center justify-center'>
                              <User className='w-4 h-4 text-content-subtle' />
                            </div>
                          )}
                          <div className='text-[13px] font-medium text-content'>
                            {vote.nominee}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='text-[12px] text-content-secondary'>
                          {vote.category}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='text-[12px] text-content-secondary flex items-center gap-1.5'>
                          <Calendar className='w-3 h-3' />
                          {vote.event}
                        </div>
                      </TableCell>
                      <TableCell className='text-center'>
                        <div className='text-[13px] font-bold text-crownd-blue'>
                          {formatNumber(vote.voteCount)}
                        </div>
                      </TableCell>
                      <TableCell className='text-center'>
                        {getVoteTypeBadge(vote.isPaid)}
                      </TableCell>
                      <TableCell className='text-center'>
                        {vote.isPaid ? (
                          <div className='text-[13px] font-bold text-crownd-green'>
                            {formatNumber(vote.totalAmount)} FCFA
                          </div>
                        ) : (
                          <div className='text-[13px] text-content-subtle'>
                            -
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className='text-[11px] text-content-secondary'>
                          {vote.votedAt}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className='flex items-center justify-between px-5 py-3 border-t border-divider bg-surface-alt'>
                  <div className='text-[11px] text-content-secondary'>
                    Page {page} sur {totalPages} · {totalCount} vote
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
              {votes.map((vote) => (
                <div
                  key={vote.id}
                  className='rounded-[10px] border border-divider bg-surface overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer p-4 space-y-3'
                >
                  <div className='flex items-start justify-between'>
                    <div className='flex items-center gap-2 flex-1 min-w-0'>
                      {vote.nomineePhoto ? (
                        <img
                          src={vote.nomineePhoto}
                          alt={vote.nominee}
                          className='w-10 h-10 rounded-full object-cover'
                        />
                      ) : (
                        <div className='w-10 h-10 rounded-full bg-surface-elevated flex items-center justify-center'>
                          <User className='w-5 h-5 text-content-subtle' />
                        </div>
                      )}
                      <div className='min-w-0'>
                        <h3 className='text-[13px] font-bold text-content truncate'>
                          {vote.nominee}
                        </h3>
                        <p className='text-[11px] text-content-subtle'>
                          {vote.category}
                        </p>
                      </div>
                    </div>
                    {getVoteTypeBadge(vote.isPaid)}
                  </div>

                  <div className='grid grid-cols-2 gap-3 text-xs'>
                    <div>
                      <span className='text-content-subtle'>Événement: </span>
                      <span className='font-bold text-content'>
                        {vote.event}
                      </span>
                    </div>
                    <div>
                      <span className='text-content-subtle'>Votes: </span>
                      <span className='font-bold text-crownd-blue'>
                        {formatNumber(vote.voteCount)}
                      </span>
                    </div>
                    {vote.isPaid && (
                      <div>
                        <span className='text-content-subtle'>Montant: </span>
                        <span className='font-bold text-crownd-green'>
                          {formatNumber(vote.totalAmount)} FCFA
                        </span>
                      </div>
                    )}
                    <div>
                      <span className='text-content-subtle'>Date: </span>
                      <span className='font-medium text-content-secondary'>
                        {vote.votedAt}
                      </span>
                    </div>
                  </div>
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
