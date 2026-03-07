import { createFileRoute } from "@tanstack/react-router";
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
      <div className='flex-shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-(--border-primary) bg-(--bg-primary)'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='text-sm md:text-base font-bold text-(--text-primary)'>
            Votes
          </h1>
          <p className='text-[10px] md:text-[11px] text-(--text-tertiary) hidden sm:block'>
            Historique de tous les votes sur la plateforme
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
          {/* Total Votes */}
          <button
            type='button'
            onClick={() => {
              setType(VoteTypeEnum.ALL);
              setPage(1);
            }}
            className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
              type === VoteTypeEnum.ALL
                ? "border-crownd-purple shadow-lg"
                : "border-(--border-primary) shadow-sm hover:border-crownd-purple/30"
            }`}
          >
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-(--text-secondary)'>
                Total Votes
              </span>
              <Vote className='w-4 h-4 text-crownd-purple' />
            </div>
            <div className='text-2xl font-extrabold text-crownd-purple'>
              {formatNumber(stats.total)}
            </div>
          </button>

          {/* Paid Votes */}
          <button
            type='button'
            onClick={() => {
              setType(VoteTypeEnum.PAID);
              setPage(1);
            }}
            className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
              type === VoteTypeEnum.PAID
                ? "border-crownd-green shadow-lg"
                : "border-(--border-primary) shadow-sm hover:border-crownd-green/30"
            }`}
          >
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-(--text-secondary)'>
                Votes Payants
              </span>
              <CreditCard className='w-4 h-4 text-crownd-green' />
            </div>
            <div className='text-2xl font-extrabold text-crownd-green'>
              {formatNumber(stats.paid)}
            </div>
          </button>

          {/* Free Votes */}
          <button
            type='button'
            onClick={() => {
              setType(VoteTypeEnum.FREE);
              setPage(1);
            }}
            className={`rounded-[10px] border bg-(--bg-primary) p-4 text-left transition-all ${
              type === VoteTypeEnum.FREE
                ? "border-crownd-blue shadow-lg"
                : "border-(--border-primary) shadow-sm hover:border-crownd-blue/30"
            }`}
          >
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-(--text-secondary)'>
                Votes Gratuits
              </span>
              <Gift className='w-4 h-4 text-crownd-blue' />
            </div>
            <div className='text-2xl font-extrabold text-crownd-blue'>
              {formatNumber(stats.free)}
            </div>
          </button>

          {/* Revenue */}
          <div className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-(--text-secondary)'>
                Revenus Votes
              </span>
              <DollarSign className='w-4 h-4 text-crownd-amber' />
            </div>
            <div className='text-2xl font-extrabold text-crownd-amber'>
              {formatNumber(stats.revenue / 1000)}K
            </div>
            <div className='text-[10px] text-(--text-tertiary)'>FCFA</div>
          </div>
        </div>

        {/* Search Bar */}
        <div className='mb-4'>
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-(--text-tertiary)' />
            <input
              type='text'
              placeholder='Rechercher un nominé, événement ou email...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='w-full pl-10 pr-4 py-2.5 rounded-lg border border-(--border-primary) bg-(--bg-primary) text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-crownd-blue focus:outline-none focus:ring-1 focus:ring-crownd-blue'
            />
          </div>
        </div>

        {/* Votes List */}
        {votes.length === 0 ? (
          <div className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-12 text-center'>
            <p className='text-sm text-(--text-tertiary)'>Aucun vote trouvé</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className='hidden md:block rounded-[10px] border border-(--border-primary) bg-(--bg-primary) overflow-hidden shadow-sm'>
              <Table>
                <TableHeader>
                  <TableRow className='bg-(--bg-tertiary) hover:bg-(--bg-tertiary)'>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary) w-[25%]'>
                      Nominé
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary)'>
                      Catégorie
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary)'>
                      Événement
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary) text-center'>
                      Quantité
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary) text-center'>
                      Type
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary) text-center'>
                      Montant
                    </TableHead>
                    <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary)'>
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
                            <div className='w-8 h-8 rounded-full bg-(--bg-tertiary) flex items-center justify-center'>
                              <User className='w-4 h-4 text-(--text-tertiary)' />
                            </div>
                          )}
                          <div className='text-[13px] font-medium text-(--text-primary)'>
                            {vote.nominee}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='text-[12px] text-(--text-secondary)'>
                          {vote.category}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='text-[12px] text-(--text-secondary) flex items-center gap-1.5'>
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
                          <div className='text-[13px] text-(--text-tertiary)'>
                            -
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className='text-[11px] text-(--text-secondary)'>
                          {vote.votedAt}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className='flex items-center justify-between px-5 py-3 border-t border-(--border-primary) bg-(--bg-secondary)'>
                  <div className='text-[11px] text-(--text-secondary)'>
                    Page {page} sur {totalPages} · {totalCount} vote
                    {totalCount > 1 ? "s" : ""}
                  </div>
                  <div className='flex items-center gap-2'>
                    <button
                      type='button'
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className='px-3 py-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 text-[11px] font-medium'
                    >
                      <ChevronLeft className='w-3.5 h-3.5' />
                      Précédent
                    </button>
                    <button
                      type='button'
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page === totalPages}
                      className='px-3 py-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 text-[11px] font-medium'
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
                  className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer p-4 space-y-3'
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
                        <div className='w-10 h-10 rounded-full bg-(--bg-tertiary) flex items-center justify-center'>
                          <User className='w-5 h-5 text-(--text-tertiary)' />
                        </div>
                      )}
                      <div className='min-w-0'>
                        <h3 className='text-[13px] font-bold text-(--text-primary) truncate'>
                          {vote.nominee}
                        </h3>
                        <p className='text-[11px] text-(--text-tertiary)'>
                          {vote.category}
                        </p>
                      </div>
                    </div>
                    {getVoteTypeBadge(vote.isPaid)}
                  </div>

                  <div className='grid grid-cols-2 gap-3 text-xs'>
                    <div>
                      <span className='text-(--text-tertiary)'>
                        Événement:{" "}
                      </span>
                      <span className='font-bold text-(--text-primary)'>
                        {vote.event}
                      </span>
                    </div>
                    <div>
                      <span className='text-(--text-tertiary)'>Votes: </span>
                      <span className='font-bold text-crownd-blue'>
                        {formatNumber(vote.voteCount)}
                      </span>
                    </div>
                    {vote.isPaid && (
                      <div>
                        <span className='text-(--text-tertiary)'>
                          Montant:{" "}
                        </span>
                        <span className='font-bold text-crownd-green'>
                          {formatNumber(vote.totalAmount)} FCFA
                        </span>
                      </div>
                    )}
                    <div>
                      <span className='text-(--text-tertiary)'>Date: </span>
                      <span className='font-medium text-(--text-secondary)'>
                        {vote.votedAt}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Mobile Pagination */}
              {totalPages > 1 && (
                <div className='flex items-center justify-between p-4 rounded-lg border border-(--border-primary) bg-(--bg-secondary)'>
                  <div className='text-[11px] text-(--text-secondary)'>
                    Page {page}/{totalPages}
                  </div>
                  <div className='flex items-center gap-2'>
                    <button
                      type='button'
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className='px-3 py-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 text-[11px] font-medium'
                    >
                      <ChevronLeft className='w-3.5 h-3.5' />
                      Précédent
                    </button>
                    <button
                      type='button'
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page === totalPages}
                      className='px-3 py-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 text-[11px] font-medium'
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
