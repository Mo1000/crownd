import { createFileRoute } from "@tanstack/react-router";
import {
  Wallet,
  Search,
  Plus,
  Minus,
  Settings,
  ChevronLeft,
  ChevronRight,
  User,
  Calendar,
  CreditCard,
} from "lucide-react";
import {
  debounce,
  parseAsInteger,
  parseAsStringEnum,
  useQueryState,
} from "nuqs";
import { useAdminCredits } from "#/services/hook/queries/admin.service";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table";
import { ErrorState, LoadingState } from "#/components/states";
import { convertEnumToStringList } from "#/utils";
import { CreditTransactionTypeEnum } from "#/enums/credit.enum";

export const Route = createFileRoute("/_authed/admin/credits")({
  component: CreditsPage,
});

function CreditsPage() {
  // Use nuqs for URL state management - syncs with URL query params
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [search, setSearch] = useQueryState("search", {
    defaultValue: "",
    limitUrlUpdates: debounce(500),
  });
  const [type, setType] = useQueryState<CreditTransactionTypeEnum>(
    "type",
    parseAsStringEnum(
      convertEnumToStringList(CreditTransactionTypeEnum)
    ).withDefault(CreditTransactionTypeEnum.ALL)
  );

  // Fetch data from server with pagination and filters
  const { data, isLoading, error } = useAdminCredits({
    page,
    limit: 10,
    search,
    type,
  });

  // Get pagination info from server response
  const pagination = data?.pagination;
  const credits = data?.data || [];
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
    purchase: 0,
    deduction: 0,
    manual: 0,
    totalSold: 0,
    totalDeducted: 0,
    totalRevenue: 0,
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

  const getTransactionTypeBadge = (type: CreditTransactionTypeEnum) => {
    switch (type) {
      case CreditTransactionTypeEnum.PURCHASE:
        return (
          <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-green-dim text-crownd-green text-[10px] font-bold tracking-wide uppercase'>
            <CreditCard className='w-3 h-3' />
            Achat
          </span>
        );
      case CreditTransactionTypeEnum.DEDUCTION:
        return (
          <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-amber-dim text-crownd-amber text-[10px] font-bold tracking-wide uppercase'>
            <Minus className='w-3 h-3' />
            Déduction
          </span>
        );
      case CreditTransactionTypeEnum.MANUAL:
        return (
          <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-purple-dim text-crownd-purple text-[10px] font-bold tracking-wide uppercase'>
            <Settings className='w-3 h-3' />
            Manuel
          </span>
        );
      default:
        return (
          <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-surface-alt text-content-secondary text-[10px] font-bold tracking-wide uppercase'>
            {type}
          </span>
        );
    }
  };

  const getTransactionIcon = (type: CreditTransactionTypeEnum) => {
    switch (type) {
      case CreditTransactionTypeEnum.PURCHASE:
        return <Plus className='w-4 h-4 text-crownd-green' />;
      case CreditTransactionTypeEnum.DEDUCTION:
        return <Minus className='w-4 h-4 text-crownd-amber' />;
      case CreditTransactionTypeEnum.MANUAL:
        return <Settings className='w-4 h-4 text-crownd-purple' />;
      default:
        return <Wallet className='w-4 h-4 text-content-secondary' />;
    }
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
            Crédits
          </h1>
          <p className='text-[10px] md:text-[11px] text-content-subtle hidden sm:block'>
            Gestion des crédits des organisateurs
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <button
            type='button'
            className='px-3 md:px-4 py-2 rounded-lg bg-crownd-blue hover:bg-crownd-blue-light text-white text-[10px] md:text-xs font-bold transition-colors'
          >
            + Ajouter des crédits
          </button>
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7'>
        {/* Stats Cards */}
        <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-6'>
          {/* Total Transactions */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Total Transactions
              </span>
              <Wallet className='w-4 h-4 text-crownd-purple' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-purple'>
              {formatNumber(stats.total)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Toutes transactions confondues
            </div>
          </div>

          {/* Credits Sold */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Crédits Vendus
              </span>
              <Plus className='w-4 h-4 text-crownd-green' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-green'>
              {formatNumber(stats.totalSold)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              {formatNumber(stats.purchase)} achats
            </div>
          </div>

          {/* Credits Used */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Crédits Utilisés
              </span>
              <Minus className='w-4 h-4 text-crownd-amber' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-amber'>
              {formatNumber(stats.totalDeducted)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              {formatNumber(stats.deduction)} déductions
            </div>
          </div>

          {/* Total Revenue */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Revenus Crédits
              </span>
              <CreditCard className='w-4 h-4 text-crownd-blue' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-blue'>
              {formatCurrency(stats.totalRevenue)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Ventes de crédits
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
              placeholder='Rechercher un organisateur...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='w-full pl-10 pr-4 py-2.5 rounded-lg border border-divider bg-surface text-content text-xs placeholder:text-content-subtle focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors'
            />
          </div>

          {/* Type Filter */}
          <select
            value={type}
            onChange={(e) =>
              setType(e.target.value as CreditTransactionTypeEnum)
            }
            className='px-4 py-2.5 rounded-lg border border-divider bg-surface text-content text-xs focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors cursor-pointer min-w-[140px]'
          >
            <option value={CreditTransactionTypeEnum.ALL}>
              Tous les types
            </option>
            <option value={CreditTransactionTypeEnum.PURCHASE}>Achat</option>
            <option value={CreditTransactionTypeEnum.DEDUCTION}>
              Déduction
            </option>
            <option value={CreditTransactionTypeEnum.MANUAL}>Manuel</option>
          </select>
        </div>

        {/* Desktop Table */}
        <div className='hidden md:block rounded-[10px] border border-divider bg-surface shadow-sm overflow-hidden mb-4'>
          <Table>
            <TableHeader>
              <TableRow className='border-b border-divider hover:bg-transparent'>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Transaction
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Organisateur
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Montant
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Crédits
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Date
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {credits.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className='text-center py-8 text-content-secondary text-sm'
                  >
                    Aucune transaction trouvée
                  </TableCell>
                </TableRow>
              ) : (
                credits.map((credit) => (
                  <TableRow
                    key={credit.id}
                    className='border-b border-divider last:border-0 hover:bg-surface-alt transition-colors'
                  >
                    <TableCell className='py-3 px-4'>
                      <div className='flex items-center gap-3'>
                        <div className='w-8 h-8 rounded-lg bg-surface-alt flex items-center justify-center'>
                          {getTransactionIcon(credit.type)}
                        </div>
                        <div>
                          <div className='text-sm font-medium text-content'>
                            {getTransactionTypeBadge(credit.type)}
                          </div>
                          {credit.description && (
                            <div className='text-[10px] text-content-secondary'>
                              {credit.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <div className='flex items-center gap-2'>
                        <div className='w-7 h-7 rounded-full bg-crownd-blue-dim flex items-center justify-center shrink-0'>
                          <User className='w-3.5 h-3.5 text-crownd-blue' />
                        </div>
                        <div>
                          <div className='text-sm font-medium text-content'>
                            {credit.organizer}
                          </div>
                          <div className='text-[10px] text-content-secondary'>
                            {credit.organizerEmail}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <div
                        className={`text-sm font-bold ${
                          credit.type === CreditTransactionTypeEnum.PURCHASE
                            ? "text-crownd-green"
                            : credit.type ===
                                CreditTransactionTypeEnum.DEDUCTION
                              ? "text-crownd-amber"
                              : "text-content"
                        }`}
                      >
                        {credit.type === CreditTransactionTypeEnum.PURCHASE
                          ? "+"
                          : credit.type === CreditTransactionTypeEnum.DEDUCTION
                            ? "-"
                            : ""}
                        {formatCurrency(credit.amount)}
                      </div>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <div className='text-sm font-medium text-content'>
                        {formatNumber(credit.creditCount)} crédits
                      </div>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <div className='flex items-center gap-2 text-content-secondary'>
                        <Calendar className='w-3.5 h-3.5' />
                        <span className='text-xs'>{credit.createdAt}</span>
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
          {credits.length === 0 ? (
            <div className='text-center py-8 text-content-secondary text-sm'>
              Aucune transaction trouvée
            </div>
          ) : (
            credits.map((credit) => (
              <div
                key={credit.id}
                className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'
              >
                <div className='flex items-start justify-between mb-3'>
                  <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 rounded-lg bg-surface-alt flex items-center justify-center'>
                      {getTransactionIcon(credit.type)}
                    </div>
                    <div>
                      <div className='text-sm font-medium text-content'>
                        {getTransactionTypeBadge(credit.type)}
                      </div>
                      <div className='text-[10px] text-content-secondary'>
                        {credit.createdAt}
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
                      {credit.organizer}
                    </span>
                  </div>
                  <div className='flex items-center justify-between py-2 border-b border-divider'>
                    <span className='text-[11px] text-content-secondary'>
                      Montant
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        credit.type === CreditTransactionTypeEnum.PURCHASE
                          ? "text-crownd-green"
                          : credit.type === CreditTransactionTypeEnum.DEDUCTION
                            ? "text-crownd-amber"
                            : "text-content"
                      }`}
                    >
                      {credit.type === CreditTransactionTypeEnum.PURCHASE
                        ? "+"
                        : credit.type === CreditTransactionTypeEnum.DEDUCTION
                          ? "-"
                          : ""}
                      {formatCurrency(credit.amount)}
                    </span>
                  </div>
                  <div className='flex items-center justify-between py-2'>
                    <span className='text-[11px] text-content-secondary'>
                      Crédits
                    </span>
                    <span className='text-xs font-medium text-content'>
                      {formatNumber(credit.creditCount)} crédits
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
              transactions au total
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
