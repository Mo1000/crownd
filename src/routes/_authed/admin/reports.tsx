import { createFileRoute } from "@tanstack/react-router";
import * as XLSX from "xlsx";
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
import StatsCard from "#/components/StatsCard";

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

  const handleExport = () => {
    const wb = XLSX.utils.book_new();
    const date = new Date().toISOString().slice(0, 10);

    // Sheet 1 — Vue d'ensemble
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
      ["Rapport Crownd — Vue d'ensemble", date],
      [],
      ["Indicateur", "Valeur"],
      ["Utilisateurs total", overview.totalUsers],
      ["Nouveaux utilisateurs (ce mois)", overview.recentUsers],
      ["Organisateurs total", overview.totalOrganizers],
      ["Organisateurs en attente", overview.pendingOrganizers],
      ["Événements total", overview.totalEvents],
      ["Événements actifs", overview.activeEvents],
      ["Événements terminés", overview.completedEvents],
      ["Événements brouillons", overview.draftEvents],
      ["Catégories total", overview.totalCategories],
      ["Nominés total", overview.totalNominees],
      ["Votes total", overview.totalVotes],
      ["Votes récents (cette semaine)", overview.recentVotes],
    ]), "Vue d'ensemble");

    // Sheet 2 — Financier
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
      ["Rapport Crownd — Financier", date],
      [],
      ["Indicateur", "Valeur (FCFA)"],
      ["Revenus totaux", financial.totalRevenue],
      ["Commissions totales", financial.totalCommissions],
      ["Revenus nets", financial.netRevenue],
      ["Revenus ventes crédits", financial.creditsRevenue],
      ["Crédits vendus (quantité)", financial.totalCreditsSold],
      ["Taux commission moyen", financial.avgCommissionRate],
      ["Revenu moyen par événement", financial.avgRevenuePerEvent],
    ]), "Financier");

    // Sheet 3 — Engagement
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
      ["Rapport Crownd — Engagement", date],
      [],
      ["Indicateur", "Valeur"],
      ["Votes moyens par événement", engagement.avgVotesPerEvent],
      ["Transactions de votes total", engagement.totalVoteTransactions],
      ["Votes récents (cette semaine)", engagement.recentVotes],
    ]), "Engagement");

    // Sheet 4 — Distribution événements
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
      ["Rapport Crownd — Événements", date],
      [],
      ["Statut", "Nombre"],
      ["Actifs", overview.activeEvents],
      ["Terminés", overview.completedEvents],
      ["Brouillons", overview.draftEvents],
      ["Total", overview.totalEvents],
    ]), "Événements");

    // Sheet 5 — Revenus 7 jours
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
      ["Rapport Crownd — Revenus 7 derniers jours", date],
      [],
      ["Date", "Revenus (FCFA)"],
      ...trends.dailyRevenue.map((d) => [d.date, d.revenue]),
    ]), "Revenus 7j");

    XLSX.writeFile(wb, `crownd-rapport-complet-${date}.xlsx`);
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
        <button
          type='button'
          onClick={handleExport}
          className='px-3 md:px-4 py-2 rounded-lg bg-crownd-blue hover:bg-crownd-blue-light text-white text-[10px] md:text-xs font-bold transition-colors'
        >
          Exporter rapport complet
        </button>
      </div>

      {/* Content */}
      <div className='flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7'>
        {/* Overview Stats */}
        <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-6'>
          <StatsCard
            color='crownd-blue'
            condition={false}
            stats={{ value: formatNumber(overview.totalUsers), title: "Utilisateurs", subtitle: `+${formatNumber(overview.recentUsers)} ce mois` }}
          >
            <Users className='w-4 h-4 text-crownd-blue' />
          </StatsCard>

          <StatsCard
            color='crownd-purple'
            condition={false}
            stats={{ value: formatNumber(overview.totalOrganizers), title: "Organisateurs", subtitle: `${overview.pendingOrganizers} en attente` }}
          >
            <Briefcase className='w-4 h-4 text-crownd-purple' />
          </StatsCard>

          <StatsCard
            color='crownd-green'
            condition={false}
            stats={{ value: formatNumber(overview.totalEvents), title: "Événements", subtitle: `${overview.activeEvents} actifs, ${overview.draftEvents} brouillons` }}
          >
            <Calendar className='w-4 h-4 text-crownd-green' />
          </StatsCard>

          <StatsCard
            color='crownd-amber'
            condition={false}
            stats={{ value: formatNumber(overview.totalVotes), title: "Votes", subtitle: `+${formatNumber(overview.recentVotes)} cette semaine` }}
          >
            <Vote className='w-4 h-4 text-crownd-amber' />
          </StatsCard>
        </div>

        {/* Financial Stats */}
        <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-6'>
          <StatsCard
            color='crownd-green'
            condition={false}
            stats={{ value: formatCurrency(financial.totalRevenue), title: "Revenus Totaux", subtitle: "Toutes sources confondues" }}
          >
            <DollarSign className='w-4 h-4 text-crownd-green' />
          </StatsCard>

          <StatsCard
            color='crownd-purple'
            condition={false}
            stats={{ value: formatCurrency(financial.totalCommissions), title: "Commissions", subtitle: `${financial.avgCommissionRate} du revenu` }}
          >
            <TrendingUp className='w-4 h-4 text-crownd-purple' />
          </StatsCard>

          <StatsCard
            color='crownd-blue'
            condition={false}
            stats={{ value: formatCurrency(financial.netRevenue), title: "Revenus Nets", subtitle: "Après commissions" }}
          >
            <Activity className='w-4 h-4 text-crownd-blue' />
          </StatsCard>

          <StatsCard
            color='crownd-amber'
            condition={false}
            stats={{ value: formatCurrency(financial.creditsRevenue), title: "Ventes Crédits", subtitle: `${formatNumber(financial.totalCreditsSold)} crédits vendus` }}
          >
            <CreditCard className='w-4 h-4 text-crownd-amber' />
          </StatsCard>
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
