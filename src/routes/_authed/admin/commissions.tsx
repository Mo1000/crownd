import { createFileRoute } from "@tanstack/react-router";
import {
  DollarSign,
  Search,
  Percent,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  User,
  Calendar,
  Ticket,
} from "lucide-react";
import { debounce, parseAsInteger, useQueryState } from "nuqs";
import { useAdminCommissions } from "#/services/hook/queries/admin.service";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table";
import { ErrorState, LoadingState } from "#/components/states";

export const Route = createFileRoute("/_authed/admin/commissions")({
  component: CommissionsPage,
});

function CommissionsPage() {
  // Use nuqs for URL state management - syncs with URL query params
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [search, setSearch] = useQueryState("search", {
    defaultValue: "",
    limitUrlUpdates: debounce(500),
  });

  // Fetch data from server with pagination and filters
  const { data, isLoading, error } = useAdminCommissions({
    page,
    limit: 10,
    search,
  });

  // Get pagination info from server response
  const pagination = data?.pagination;
  const commissions = data?.data || [];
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
    totalTransactions: 0,
    totalCommission: 0,
    totalRevenue: 0,
    totalNet: 0,
    totalVotes: 0,
    avgCommissionRate: "0%",
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("fr-FR").format(num);
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      minimumFractionDigits: 0,
    }).format(num);
  };

  const canGoPrevious = page > 1;
  const canGoNext = page < totalPages;

  const handlePrevious = () => {
    if (canGoPrevious) {
      setPage(page - 1);
    }
  };

  const handleNext = () => {
    if (canGoNext) {
      setPage(page + 1);
    }
  };

  return (
    <div className='flex flex-col h-full'>
      {/* Topbar */}
      <div className='shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-divider bg-surface'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='text-sm md:text-base font-bold text-content'>
            Commissions
          </h1>
          <p className='text-[10px] md:text-[11px] text-content-subtle hidden sm:block'>
            Suivi des commissions sur les votes
          </p>
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7'>
        {/* Stats Cards */}
        <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-6'>
          {/* Total Commissions */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Total Commissions
              </span>
              <DollarSign className='w-4 h-4 text-crownd-purple' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-purple'>
              {formatCurrency(stats.totalCommission)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              {stats.totalTransactions} transactions
            </div>
          </div>

          {/* Total Revenue */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Revenus Bruts
              </span>
              <TrendingUp className='w-4 h-4 text-crownd-blue' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-blue'>
              {formatCurrency(stats.totalRevenue)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Tous les votes payants
            </div>
          </div>

          {/* Net Revenue */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Revenus Nets
              </span>
              <TrendingUp className='w-4 h-4 text-crownd-green' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-green'>
              {formatCurrency(stats.totalNet)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Après commissions
            </div>
          </div>

          {/* Commission Rate */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Taux Moyen
              </span>
              <Percent className='w-4 h-4 text-crownd-amber' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-amber'>
              {stats.avgCommissionRate}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              {formatNumber(stats.totalVotes)} votes
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className='flex flex-col sm:flex-row gap-3 mb-4'>
          {/* Search */}
          <div className='relative flex-1'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-subtle' />
            <input
              type='text'
              placeholder='Rechercher un événement ou organisateur...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='w-full pl-10 pr-4 py-2.5 rounded-lg border border-divider bg-surface text-content text-xs placeholder:text-content-subtle focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors'
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className='hidden md:block rounded-[10px] border border-divider bg-surface shadow-sm overflow-hidden mb-4'>
          <Table>
            <TableHeader>
              <TableRow className='border-b border-divider hover:bg-transparent'>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Événement
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Organisateur
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Votes
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Montant
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Commission
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Net
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Date
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {commissions.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className='text-center py-8 text-content-secondary text-sm'
                  >
                    Aucune commission trouvée
                  </TableCell>
                </TableRow>
              ) : (
                commissions.map((commission) => (
                  <TableRow
                    key={commission.id}
                    className='border-b border-divider last:border-0 hover:bg-surface-alt transition-colors'
                  >
                    <TableCell className='py-3 px-4'>
                      <div className='flex items-center gap-3'>
                        <div className='w-8 h-8 rounded-lg bg-crownd-purple-dim flex items-center justify-center'>
                          <Ticket className='w-4 h-4 text-crownd-purple' />
                        </div>
                        <span className='text-sm font-medium text-content'>
                          {commission.event}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <div className='flex items-center gap-2'>
                        <div className='w-7 h-7 rounded-full bg-crownd-blue-dim flex items-center justify-center shrink-0'>
                          <User className='w-3.5 h-3.5 text-crownd-blue' />
                        </div>
                        <div>
                          <div className='text-sm font-medium text-content'>
                            {commission.organizer}
                          </div>
                          <div className='text-[10px] text-content-secondary'>
                            {commission.organizerEmail}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <span className='text-sm font-medium text-content'>
                        {formatNumber(commission.voteCount)} votes
                      </span>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <span className='text-sm font-bold text-content'>
                        {formatCurrency(commission.totalAmount)}
                      </span>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <div className='flex flex-col gap-0.5'>
                        <span className='text-sm font-bold text-crownd-purple'>
                          {formatCurrency(commission.crowndCommission)}
                        </span>
                        <span className='text-[10px] text-content-secondary'>
                          {commission.commissionRate}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <span className='text-sm font-bold text-crownd-green'>
                        {formatCurrency(commission.netAmount)}
                      </span>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <div className='flex items-center gap-2 text-content-secondary'>
                        <Calendar className='w-3.5 h-3.5' />
                        <span className='text-xs'>{commission.createdAt}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile Cards */}
        <div className='md:hidden space-y-3 mb-4'>
          {commissions.length === 0 ? (
            <div className='text-center py-8 text-content-secondary text-sm'>
              Aucune commission trouvée
            </div>
          ) : (
            commissions.map((commission) => (
              <div
                key={commission.id}
                className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'
              >
                <div className='flex items-start justify-between mb-3'>
                  <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 rounded-lg bg-crownd-purple-dim flex items-center justify-center'>
                      <Ticket className='w-5 h-5 text-crownd-purple' />
                    </div>
                    <div>
                      <div className='text-sm font-medium text-content'>
                        {commission.event}
                      </div>
                      <div className='text-[10px] text-content-secondary'>
                        {commission.createdAt}
                      </div>
                    </div>
                  </div>
                </div>

                <div className='space-y-2'>
                  <div className='flex items-center justify-between py-2 border-b border-divider'>
                    <span className='text-[11px] text-content-secondary'>
                      Organisateur
                    </span>
                    <span className='text-xs font-medium text-content'>
                      {commission.organizer}
                    </span>
                  </div>
                  <div className='flex items-center justify-between py-2 border-b border-divider'>
                    <span className='text-[11px] text-content-secondary'>
                      Votes
                    </span>
                    <span className='text-xs font-medium text-content'>
                      {formatNumber(commission.voteCount)}
                    </span>
                  </div>
                  <div className='flex items-center justify-between py-2 border-b border-divider'>
                    <span className='text-[11px] text-content-secondary'>
                      Montant
                    </span>
                    <span className='text-xs font-bold text-content'>
                      {formatCurrency(commission.totalAmount)}
                    </span>
                  </div>
                  <div className='flex items-center justify-between py-2 border-b border-divider'>
                    <span className='text-[11px] text-content-secondary'>
                      Commission
                    </span>
                    <div className='flex flex-col items-end gap-0.5'>
                      <span className='text-xs font-bold text-crownd-purple'>
                        {formatCurrency(commission.crowndCommission)}
                      </span>
                      <span className='text-[10px] text-content-secondary'>
                        {commission.commissionRate}%
                      </span>
                    </div>
                  </div>
                  <div className='flex items-center justify-between py-2'>
                    <span className='text-[11px] text-content-secondary'>
                      Net
                    </span>
                    <span className='text-xs font-bold text-crownd-green'>
                      {formatCurrency(commission.netAmount)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 0 && (
          <div className='flex items-center justify-between px-1'>
            <div className='text-[11px] text-content-secondary'>
              <span className='font-medium text-content'>{totalCount}</span>{" "}
              commissions au total
            </div>
            <div className='flex items-center gap-2'>
              <button
                type='button'
                onClick={handlePrevious}
                disabled={!canGoPrevious}
                className='p-2 rounded-lg border border-divider bg-surface text-content hover:bg-surface-alt disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
              >
                <ChevronLeft className='w-4 h-4' />
              </button>
              <span className='text-xs font-medium text-content px-2'>
                Page {page} / {totalPages}
              </span>
              <button
                type='button'
                onClick={handleNext}
                disabled={!canGoNext}
                className='p-2 rounded-lg border border-divider bg-surface text-content hover:bg-surface-alt disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
              >
                <ChevronRight className='w-4 h-4' />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
