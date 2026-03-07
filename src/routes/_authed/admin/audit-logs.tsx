import { createFileRoute } from "@tanstack/react-router";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  User,
  Calendar,
  Activity,
  Plus,
  Edit,
  Trash2,
  LogIn,
  LogOut,
  CheckCircle,
  XCircle,
  PauseCircle,
  PlayCircle,
  DollarSign,
  Download,
  MoreHorizontal,
  Shield,
} from "lucide-react";
import {
  debounce,
  parseAsInteger,
  parseAsStringEnum,
  useQueryState,
} from "nuqs";
import { useAdminAuditLogs } from "#/services/hook/queries/admin.service";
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
import { AuditEntityEnum, AuditActionEnum } from "#/enums/audit.enum";

export const Route = createFileRoute("/_authed/admin/audit-logs")({
  component: AuditLogsPage,
});

const getActionIcon = (action: string) => {
  switch (action) {
    case AuditActionEnum.CREATE:
      return <Plus className='w-4 h-4 text-crownd-green' />;
    case AuditActionEnum.UPDATE:
      return <Edit className='w-4 h-4 text-crownd-blue' />;
    case AuditActionEnum.DELETE:
      return <Trash2 className='w-4 h-4 text-crownd-red' />;
    case AuditActionEnum.LOGIN:
      return <LogIn className='w-4 h-4 text-crownd-green' />;
    case AuditActionEnum.LOGOUT:
      return <LogOut className='w-4 h-4 text-crownd-amber' />;
    case AuditActionEnum.APPROVE:
      return <CheckCircle className='w-4 h-4 text-crownd-green' />;
    case AuditActionEnum.REJECT:
      return <XCircle className='w-4 h-4 text-crownd-red' />;
    case AuditActionEnum.SUSPEND:
      return <PauseCircle className='w-4 h-4 text-crownd-amber' />;
    case AuditActionEnum.ACTIVATE:
      return <PlayCircle className='w-4 h-4 text-crownd-green' />;
    case AuditActionEnum.PAYMENT:
      return <DollarSign className='w-4 h-4 text-crownd-green' />;
    case AuditActionEnum.REFUND:
      return <DollarSign className='w-4 h-4 text-crownd-red' />;
    case AuditActionEnum.EXPORT:
      return <Download className='w-4 h-4 text-crownd-blue' />;
    default:
      return <MoreHorizontal className='w-4 h-4 text-content-secondary' />;
  }
};

const getActionBadgeColor = (action: string) => {
  switch (action) {
    case AuditActionEnum.CREATE:
    case AuditActionEnum.LOGIN:
    case AuditActionEnum.APPROVE:
    case AuditActionEnum.ACTIVATE:
    case AuditActionEnum.PAYMENT:
      return "bg-crownd-green-dim text-crownd-green";
    case AuditActionEnum.UPDATE:
    case AuditActionEnum.EXPORT:
      return "bg-crownd-blue-dim text-crownd-blue";
    case AuditActionEnum.DELETE:
    case AuditActionEnum.REJECT:
    case AuditActionEnum.REFUND:
      return "bg-crownd-red-dim text-crownd-red";
    case AuditActionEnum.LOGOUT:
    case AuditActionEnum.SUSPEND:
      return "bg-crownd-amber-dim text-crownd-amber";
    default:
      return "bg-surface-alt text-content-secondary";
  }
};

const getEntityTypeLabel = (entityType: string) => {
  switch (entityType) {
    case AuditEntityEnum.USER:
      return "Utilisateur";
    case AuditEntityEnum.EVENT:
      return "Événement";
    case AuditEntityEnum.CATEGORY:
      return "Catégorie";
    case AuditEntityEnum.NOMINEE:
      return "Nommé";
    case AuditEntityEnum.VOTE:
      return "Vote";
    case AuditEntityEnum.CREDIT_TRANSACTION:
      return "Transaction Crédit";
    case AuditEntityEnum.VOTE_TRANSACTION:
      return "Transaction Vote";
    case AuditEntityEnum.ORGANIZER:
      return "Organisateur";
    case AuditEntityEnum.SYSTEM:
      return "Système";
    default:
      return entityType;
  }
};

const getActionLabel = (action: string) => {
  switch (action) {
    case AuditActionEnum.CREATE:
      return "Création";
    case AuditActionEnum.UPDATE:
      return "Modification";
    case AuditActionEnum.DELETE:
      return "Suppression";
    case AuditActionEnum.LOGIN:
      return "Connexion";
    case AuditActionEnum.LOGOUT:
      return "Déconnexion";
    case AuditActionEnum.APPROVE:
      return "Approbation";
    case AuditActionEnum.REJECT:
      return "Rejet";
    case AuditActionEnum.SUSPEND:
      return "Suspension";
    case AuditActionEnum.ACTIVATE:
      return "Activation";
    case AuditActionEnum.PAYMENT:
      return "Paiement";
    case AuditActionEnum.REFUND:
      return "Remboursement";
    case AuditActionEnum.EXPORT:
      return "Export";
    default:
      return "Autre";
  }
};

function AuditLogsPage() {
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [search, setSearch] = useQueryState("search", {
    defaultValue: "",
    limitUrlUpdates: debounce(500),
  });
  const [action, setAction] = useQueryState<AuditActionEnum | null>(
    "action",
    parseAsStringEnum(convertEnumToStringList(AuditActionEnum))
  );
  const [entityType, setEntityType] = useQueryState<AuditEntityEnum | null>(
    "entityType",
    parseAsStringEnum(convertEnumToStringList(AuditEntityEnum))
  );

  const { data, isLoading, error } = useAdminAuditLogs({
    page,
    limit: 10,
    search,
    action: action || undefined,
    entityType: entityType || undefined,
  });

  const pagination = data?.pagination;
  const auditLogs = data?.data || [];
  const totalPages = pagination?.totalPages || 0;
  const totalCount = pagination?.totalCount || 0;

  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState />;
  }

  const stats = data?.stats || {
    total: 0,
    today: 0,
    actionCounts: {},
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("fr-FR").format(num);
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

  const clearFilters = () => {
    setSearch("");
    setAction(null);
    setEntityType(null);
    setPage(1);
  };

  const hasFilters = search || action || entityType;

  return (
    <div className='flex flex-col h-full'>
      {/* Topbar */}
      <div className='shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-divider bg-surface'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='text-sm md:text-base font-bold text-content'>
            Journal d'Audit
          </h1>
          <p className='text-[10px] md:text-[11px] text-content-subtle hidden sm:block'>
            Historique des actions système
          </p>
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7'>
        {/* Stats Cards */}
        <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-6'>
          {/* Total Logs */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Total Logs
              </span>
              <Shield className='w-4 h-4 text-crownd-blue' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-content'>
              {formatNumber(stats.total)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Tous les temps
            </div>
          </div>

          {/* Today Logs */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Aujourd'hui
              </span>
              <Activity className='w-4 h-4 text-crownd-green' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-green'>
              {formatNumber(stats.today)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Actions aujourd'hui
            </div>
          </div>

          {/* Create Actions */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Créations
              </span>
              <Plus className='w-4 h-4 text-crownd-purple' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-purple'>
              {formatNumber(stats.actionCounts?.create || 0)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Nouveaux enregistrements
            </div>
          </div>

          {/* Update Actions */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Modifications
              </span>
              <Edit className='w-4 h-4 text-crownd-amber' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-amber'>
              {formatNumber(stats.actionCounts?.update || 0)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Mises à jour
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
              placeholder='Rechercher dans les logs...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='w-full pl-10 pr-4 py-2.5 rounded-lg border border-divider bg-surface text-content text-xs placeholder:text-content-subtle focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors'
            />
          </div>

          {/* Action Filter */}
          <select
            value={action || ""}
            onChange={(e) =>
              setAction((e.target.value as AuditActionEnum) || null)
            }
            className='px-3 py-2.5 rounded-lg border border-divider bg-surface text-content text-xs focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors'
          >
            <option value=''>Toutes les actions</option>
            {Object.values(AuditActionEnum).map((a) => (
              <option key={a} value={a}>
                {getActionLabel(a)}
              </option>
            ))}
          </select>

          {/* Entity Type Filter */}
          <select
            value={entityType || ""}
            onChange={(e) =>
              setEntityType((e.target.value as AuditEntityEnum) || null)
            }
            className='px-3 py-2.5 rounded-lg border border-divider bg-surface text-content text-xs focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue transition-colors'
          >
            <option value=''>Tous les types</option>
            {Object.values(AuditEntityEnum).map((t) => (
              <option key={t} value={t}>
                {getEntityTypeLabel(t)}
              </option>
            ))}
          </select>

          {/* Clear Filters */}
          {hasFilters && (
            <button
              type='button'
              onClick={clearFilters}
              className='px-4 py-2.5 rounded-lg border border-divider bg-surface text-content text-xs font-medium hover:bg-surface-alt transition-colors'
            >
              Réinitialiser
            </button>
          )}
        </div>

        {/* Desktop Table */}
        <div className='hidden md:block rounded-[10px] border border-divider bg-surface shadow-sm overflow-hidden mb-4'>
          <Table>
            <TableHeader>
              <TableRow className='border-b border-divider hover:bg-transparent'>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Action
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Type
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Description
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Utilisateur
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  IP
                </TableHead>
                <TableHead className='text-[11px] font-bold text-content-secondary uppercase tracking-wider py-3 px-4'>
                  Date
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLogs.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className='text-center py-8 text-content-secondary text-sm'
                  >
                    Aucun log trouvé
                  </TableCell>
                </TableRow>
              ) : (
                auditLogs.map((log) => (
                  <TableRow
                    key={log.id}
                    className='border-b border-divider last:border-0 hover:bg-surface-alt transition-colors'
                  >
                    <TableCell className='py-3 px-4'>
                      <div className='flex items-center gap-2'>
                        <div
                          className={`p-1.5 rounded-md ${getActionBadgeColor(log.action)}`}
                        >
                          {getActionIcon(log.action)}
                        </div>
                        <span className='text-sm font-medium text-content'>
                          {getActionLabel(log.action)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <span className='text-xs text-content-secondary bg-surface-alt px-2 py-1 rounded'>
                        {getEntityTypeLabel(log.entityType)}
                      </span>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <span className='text-sm text-content'>
                        {log.description}
                      </span>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <div className='flex items-center gap-2'>
                        <div className='w-7 h-7 rounded-full bg-crownd-blue-dim flex items-center justify-center shrink-0'>
                          <User className='w-3.5 h-3.5 text-crownd-blue' />
                        </div>
                        <div>
                          <div className='text-sm font-medium text-content'>
                            {log.user}
                          </div>
                          <div className='text-[10px] text-content-secondary'>
                            {log.userEmail}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <span className='text-xs text-content-secondary'>
                        {log.ipAddress}
                      </span>
                    </TableCell>
                    <TableCell className='py-3 px-4'>
                      <div className='flex items-center gap-2 text-content-secondary'>
                        <Calendar className='w-3.5 h-3.5' />
                        <span className='text-xs'>{log.createdAt}</span>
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
          {auditLogs.length === 0 ? (
            <div className='text-center py-8 text-content-secondary text-sm'>
              Aucun log trouvé
            </div>
          ) : (
            auditLogs.map((log) => (
              <div
                key={log.id}
                className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'
              >
                <div className='flex items-start justify-between mb-3'>
                  <div className='flex items-center gap-3'>
                    <div
                      className={`p-2 rounded-lg ${getActionBadgeColor(log.action)}`}
                    >
                      {getActionIcon(log.action)}
                    </div>
                    <div>
                      <div className='text-sm font-medium text-content'>
                        {getActionLabel(log.action)}
                      </div>
                      <div className='text-[10px] text-content-secondary'>
                        {log.createdAt}
                      </div>
                    </div>
                  </div>
                  <span className='text-xs text-content-secondary bg-surface-alt px-2 py-1 rounded'>
                    {getEntityTypeLabel(log.entityType)}
                  </span>
                </div>

                <div className='space-y-2'>
                  <div className='py-2 border-b border-divider'>
                    <span className='text-[11px] text-content-secondary block mb-1'>
                      Description
                    </span>
                    <span className='text-xs text-content'>
                      {log.description}
                    </span>
                  </div>
                  <div className='flex items-center justify-between py-2 border-b border-divider'>
                    <span className='text-[11px] text-content-secondary'>
                      Utilisateur
                    </span>
                    <span className='text-xs font-medium text-content'>
                      {log.user}
                    </span>
                  </div>
                  <div className='flex items-center justify-between py-2'>
                    <span className='text-[11px] text-content-secondary'>
                      Adresse IP
                    </span>
                    <span className='text-xs text-content-secondary'>
                      {log.ipAddress}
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
              logs au total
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
