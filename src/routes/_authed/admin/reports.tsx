import { createFileRoute } from "@tanstack/react-router";
import {
  Users,
  Calendar,
  TrendingUp,
  DollarSign,
  CreditCard,
  Vote,
  Briefcase,
  Layers,
  UserCheck,
  Activity,
} from "lucide-react";
import { useAdminReports } from "#/services/hook/queries/admin.service";
import { ErrorState, LoadingState } from "#/components/states";

export const Route = createFileRoute("/_authed/admin/reports")({
  component: ReportsPage,
});

function ReportsPage() {
  const { data, isLoading, error } = useAdminReports();

  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState />;
  }

  const overview = data?.overview || {
    totalUsers: 0,
    recentUsers: 0,
    totalOrganizers: 0,
    pendingOrganizers: 0,
    totalEvents: 0,
    activeEvents: 0,
    completedEvents: 0,
    draftEvents: 0,
    totalCategories: 0,
    totalNominees: 0,
    totalVotes: 0,
    recentVotes: 0,
  };

  const financial = data?.financial || {
    totalRevenue: 0,
    totalCommissions: 0,
    netRevenue: 0,
    creditsRevenue: 0,
    totalCreditsSold: 0,
    avgCommissionRate: "0%",
    avgRevenuePerEvent: 0,
  };

  const engagement = data?.engagement || {
    avgVotesPerEvent: 0,
    totalVoteTransactions: 0,
    recentVotes: 0,
  };

  const trends = data?.trends || { dailyRevenue: [] };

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

  // Calculate max revenue for chart scaling
  const maxRevenue = Math.max(...trends.dailyRevenue.map((d) => d.revenue), 1);

  return (
    <div className='flex flex-col h-full'>
      {/* Topbar */}
      <div className='shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-divider bg-surface'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='text-sm md:text-base font-bold text-content'>
            Rapports & Analytics
          </h1>
          <p className='text-[10px] md:text-[11px] text-content-subtle hidden sm:block'>
            Vue d'ensemble de la plateforme et tendances
          </p>
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7'>
        {/* Overview Stats */}
        <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-6'>
          {/* Total Users */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Utilisateurs
              </span>
              <Users className='w-4 h-4 text-crownd-blue' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-content'>
              {formatNumber(overview.totalUsers)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              +{formatNumber(overview.recentUsers)} ce mois
            </div>
          </div>

          {/* Total Organizers */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Organisateurs
              </span>
              <Briefcase className='w-4 h-4 text-crownd-purple' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-content'>
              {formatNumber(overview.totalOrganizers)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              {overview.pendingOrganizers} en attente
            </div>
          </div>

          {/* Total Events */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Événements
              </span>
              <Calendar className='w-4 h-4 text-crownd-green' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-content'>
              {formatNumber(overview.totalEvents)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              {overview.activeEvents} actifs, {overview.draftEvents} brouillons
            </div>
          </div>

          {/* Total Votes */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Votes
              </span>
              <Vote className='w-4 h-4 text-crownd-amber' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-content'>
              {formatNumber(overview.totalVotes)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              +{formatNumber(overview.recentVotes)} cette semaine
            </div>
          </div>
        </div>

        {/* Financial Stats */}
        <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-6'>
          {/* Total Revenue */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Revenus Totaux
              </span>
              <DollarSign className='w-4 h-4 text-crownd-green' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-green'>
              {formatCurrency(financial.totalRevenue)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Toutes sources confondues
            </div>
          </div>

          {/* Commissions */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Commissions
              </span>
              <TrendingUp className='w-4 h-4 text-crownd-purple' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-purple'>
              {formatCurrency(financial.totalCommissions)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              {financial.avgCommissionRate} du revenu
            </div>
          </div>

          {/* Net Revenue */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Revenus Nets
              </span>
              <Activity className='w-4 h-4 text-crownd-blue' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-blue'>
              {formatCurrency(financial.netRevenue)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              Après commissions
            </div>
          </div>

          {/* Credits Revenue */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-start justify-between mb-2'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Ventes Crédits
              </span>
              <CreditCard className='w-4 h-4 text-crownd-amber' />
            </div>
            <div className='text-xl md:text-2xl font-extrabold text-crownd-amber'>
              {formatCurrency(financial.creditsRevenue)}
            </div>
            <div className='text-[10px] text-content-subtle mt-1'>
              {formatNumber(financial.totalCreditsSold)} crédits vendus
            </div>
          </div>
        </div>

        {/* Revenue Chart */}
        <div className='rounded-[10px] border border-divider bg-surface p-4 md:p-6 shadow-sm mb-6'>
          <div className='flex items-center justify-between mb-4'>
            <h2 className='text-sm font-bold text-content'>
              Revenus des 7 derniers jours
            </h2>
          </div>

          {trends.dailyRevenue.length === 0 ? (
            <div className='text-center py-8 text-content-secondary text-sm'>
              Aucune donnée disponible
            </div>
          ) : (
            <div className='space-y-3'>
              {trends.dailyRevenue.map((day, index) => {
                const percentage = maxRevenue > 0
                  ? (day.revenue / maxRevenue) * 100
                  : 0;
                return (
                  <div key={index} className='flex items-center gap-3'>
                    <span className='text-xs text-content-secondary w-16 shrink-0'>
                      {day.date}
                    </span>
                    <div className='flex-1 h-8 bg-surface-alt rounded-lg overflow-hidden relative'>
                      <div
                        className='absolute left-0 top-0 h-full bg-crownd-blue rounded-lg transition-all duration-500'
                        style={{ width: `${Math.max(percentage, 5)}%` }}
                      />
                    </div>
                    <span className='text-xs font-medium text-content w-20 text-right shrink-0'>
                      {formatCurrency(day.revenue)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Engagement Stats */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          {/* Categories & Nominees */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-center gap-2 mb-3'>
              <Layers className='w-4 h-4 text-crownd-purple' />
              <span className='text-xs font-bold text-content uppercase tracking-wider'>
                Structure
              </span>
            </div>
            <div className='space-y-2'>
              <div className='flex items-center justify-between py-2 border-b border-divider'>
                <span className='text-xs text-content-secondary'>Catégories</span>
                <span className='text-sm font-bold text-content'>
                  {formatNumber(overview.totalCategories)}
                </span>
              </div>
              <div className='flex items-center justify-between py-2'>
                <span className='text-xs text-content-secondary'>Nommés</span>
                <span className='text-sm font-bold text-content'>
                  {formatNumber(overview.totalNominees)}
                </span>
              </div>
            </div>
          </div>

          {/* Engagement Metrics */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-center gap-2 mb-3'>
              <UserCheck className='w-4 h-4 text-crownd-green' />
              <span className='text-xs font-bold text-content uppercase tracking-wider'>
                Engagement
              </span>
            </div>
            <div className='space-y-2'>
              <div className='flex items-center justify-between py-2 border-b border-divider'>
                <span className='text-xs text-content-secondary'>
                  Moy. votes/événement
                </span>
                <span className='text-sm font-bold text-content'>
                  {formatNumber(engagement.avgVotesPerEvent)}
                </span>
              </div>
              <div className='flex items-center justify-between py-2'>
                <span className='text-xs text-content-secondary'>
                  Transactions
                </span>
                <span className='text-sm font-bold text-content'>
                  {formatNumber(engagement.totalVoteTransactions)}
                </span>
              </div>
            </div>
          </div>

          {/* Event Distribution */}
          <div className='rounded-[10px] border border-divider bg-surface p-4 shadow-sm'>
            <div className='flex items-center gap-2 mb-3'>
              <Calendar className='w-4 h-4 text-crownd-blue' />
              <span className='text-xs font-bold text-content uppercase tracking-wider'>
                Événements
              </span>
            </div>
            <div className='space-y-2'>
              <div className='flex items-center justify-between py-2 border-b border-divider'>
                <div className='flex items-center gap-2'>
                  <div className='w-2 h-2 rounded-full bg-crownd-green' />
                  <span className='text-xs text-content-secondary'>Actifs</span>
                </div>
                <span className='text-sm font-bold text-content'>
                  {formatNumber(overview.activeEvents)}
                </span>
              </div>
              <div className='flex items-center justify-between py-2 border-b border-divider'>
                <div className='flex items-center gap-2'>
                  <div className='w-2 h-2 rounded-full bg-crownd-purple' />
                  <span className='text-xs text-content-secondary'>Terminés</span>
                </div>
                <span className='text-sm font-bold text-content'>
                  {formatNumber(overview.completedEvents)}
                </span>
              </div>
              <div className='flex items-center justify-between py-2'>
                <div className='flex items-center gap-2'>
                  <div className='w-2 h-2 rounded-full bg-crownd-amber' />
                  <span className='text-xs text-content-secondary'>Brouillons</span>
                </div>
                <span className='text-sm font-bold text-content'>
                  {formatNumber(overview.draftEvents)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
