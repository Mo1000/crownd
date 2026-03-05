import { createFileRoute } from "@tanstack/react-router";
import {
  Users,
  Calendar,
  Vote,
  DollarSign,
  CreditCard,
  AlertCircle,
} from "lucide-react";

export const Route = createFileRoute("/_authed/admin/")({
  component: RouteComponent,
});

// Mock data - will be replaced with real data from API
const mockKPIs = {
  organizers: { value: 24, trend: "+3 ce mois", trendUp: true },
  activeEvents: { value: 18, trend: "+5 ce mois", trendUp: true },
  totalVotes: { value: "48 210", trend: "+6 800 cette semaine", trendUp: true },
  revenue: { value: "2.4M", trend: "FCFA ce mois", trendUp: true },
  creditsSold: { value: "1 840", trend: "+240 cette semaine", trendUp: true },
};

const mockRevenue = {
  total: "2 384 000",
  creditsSales: "1 840 000",
  commissions: "384 000",
  commissionRate: "10%",
  paidVotes: "3 840",
};

const mockOrganizers = [
  {
    id: 1,
    name: "Bénin Music Awards",
    registeredDate: "12 Jan 2026",
    status: "active" as const,
    credits: 38,
    events: 2,
  },
  {
    id: 2,
    name: "Festival Cotonou",
    registeredDate: "28 Jan 2026",
    status: "new" as const,
    credits: 8,
    events: 1,
  },
  {
    id: 3,
    name: "Talent Awards Lomé",
    registeredDate: "05 Fév 2026",
    status: "active" as const,
    credits: 22,
    events: 1,
  },
  {
    id: 4,
    name: "Miss Abomey 2026",
    registeredDate: "14 Fév 2026",
    status: "suspended" as const,
    credits: 0,
    events: 0,
  },
];

function RouteComponent() {
  return (
    <div className='flex flex-col h-full'>
      {/* Topbar */}
      <div className='flex-shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-(--border-primary) bg-(--bg-primary)'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='text-sm md:text-base font-bold text-(--text-primary)'>
            Vue Globale Plateforme
          </h1>
          <p className='text-[10px] md:text-[11px] text-(--text-tertiary) hidden sm:block'>
            Crownd · 24 organisateurs · 18 événements actifs · Mise à jour il y
            a 2 min
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <button
            type='button'
            className='px-3 md:px-4 py-2 rounded-lg bg-crownd-purple hover:bg-crownd-purple/90 text-white text-[10px] md:text-xs font-bold transition-colors hidden sm:block'
          >
            + Créer Organisateur
          </button>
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
        {/* Alert */}
        <div className='flex items-center gap-3 p-3 mb-4 rounded-lg border border-crownd-amber/25 bg-crownd-amber-dim'>
          <AlertCircle className='w-4 h-4 text-crownd-amber flex-shrink-0' />
          <div className='flex-1 text-xs text-crownd-amber leading-relaxed'>
            <strong className='font-bold block mb-0.5'>
              3 organisateurs ont un solde de crédits insuffisant
            </strong>
            Ils ne pourront pas créer de nouveaux événements sans recharger leur
            compte.
          </div>
          <button
            type='button'
            className='text-[10px] font-bold text-crownd-amber opacity-60 hover:opacity-100 transition-opacity'
          >
            Voir →
          </button>
        </div>

        {/* KPIs */}
        <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-6'>
          {/* Organisateurs */}
          <div className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-[18px] shadow-sm'>
            <div className='flex items-start justify-between mb-2.5'>
              <span className='text-[11px] font-medium text-(--text-secondary)'>
                Organisateurs
              </span>
              <div className='w-7 h-7 rounded-[7px] bg-crownd-blue-dim flex items-center justify-center'>
                <Users className='w-[13px] h-[13px] text-crownd-blue' />
              </div>
            </div>
            <div className='text-[26px] font-extrabold leading-none mb-1 text-crownd-blue'>
              {mockKPIs.organizers.value}
            </div>
            <div className='text-[11px] font-semibold text-crownd-green'>
              ↗ {mockKPIs.organizers.trend}
            </div>
          </div>

          {/* Événements actifs */}
          <div className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-[18px] shadow-sm'>
            <div className='flex items-start justify-between mb-2.5'>
              <span className='text-[11px] font-medium text-(--text-secondary)'>
                Événements actifs
              </span>
              <div className='w-7 h-7 rounded-[7px] bg-crownd-green-dim flex items-center justify-center'>
                <Calendar className='w-[13px] h-[13px] text-crownd-green' />
              </div>
            </div>
            <div className='text-[26px] font-extrabold leading-none mb-1 text-crownd-green'>
              {mockKPIs.activeEvents.value}
            </div>
            <div className='text-[11px] font-semibold text-crownd-green'>
              ↗ {mockKPIs.activeEvents.trend}
            </div>
          </div>

          {/* Votes totaux */}
          <div className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-[18px] shadow-sm'>
            <div className='flex items-start justify-between mb-2.5'>
              <span className='text-[11px] font-medium text-(--text-secondary)'>
                Votes totaux
              </span>
              <div className='w-7 h-7 rounded-[7px] bg-crownd-blue-dim flex items-center justify-center'>
                <Vote className='w-[13px] h-[13px] text-crownd-blue' />
              </div>
            </div>
            <div className='text-[26px] font-extrabold leading-none mb-1 text-(--text-primary)'>
              {mockKPIs.totalVotes.value}
            </div>
            <div className='text-[11px] font-semibold text-crownd-green'>
              ↗ {mockKPIs.totalVotes.trend}
            </div>
          </div>

          {/* Revenus Crownd */}
          <div className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-[18px] shadow-sm'>
            <div className='flex items-start justify-between mb-2.5'>
              <span className='text-[11px] font-medium text-(--text-secondary)'>
                Revenus Crownd
              </span>
              <div className='w-7 h-7 rounded-[7px] bg-crownd-green-dim flex items-center justify-center'>
                <DollarSign className='w-[13px] h-[13px] text-crownd-green' />
              </div>
            </div>
            <div className='text-[26px] font-extrabold leading-none mb-1 text-crownd-green'>
              {mockKPIs.revenue.value}
            </div>
            <div className='text-[11px] font-semibold text-crownd-green'>
              {mockKPIs.revenue.trend}
            </div>
          </div>

          {/* Crédits vendus */}
          <div className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-[18px] shadow-sm'>
            <div className='flex items-start justify-between mb-2.5'>
              <span className='text-[11px] font-medium text-(--text-secondary)'>
                Crédits vendus
              </span>
              <div className='w-7 h-7 rounded-[7px] bg-crownd-purple-dim flex items-center justify-center'>
                <CreditCard className='w-[13px] h-[13px] text-crownd-purple' />
              </div>
            </div>
            <div className='text-[26px] font-extrabold leading-none mb-1 text-crownd-purple'>
              {mockKPIs.creditsSold.value}
            </div>
            <div className='text-[11px] font-semibold text-crownd-green'>
              ↗ {mockKPIs.creditsSold.trend}
            </div>
          </div>
        </div>

        {/* Revenue Panel */}
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4'>
          <div className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) overflow-hidden shadow-sm'>
            <div className='flex items-center justify-between px-5 py-4 border-b border-(--border-primary)'>
              <span className='text-[13px] font-bold text-(--text-primary)'>
                Revenus Crownd
              </span>
              <button
                type='button'
                className='text-[11px] font-semibold text-crownd-blue hover:underline'
              >
                Détails →
              </button>
            </div>
            <div className='p-5'>
              <div className='pb-4 mb-4 border-b border-(--border-primary)'>
                <div className='text-[10px] tracking-[2px] uppercase font-semibold text-(--text-secondary) mb-1'>
                  Total ce mois
                </div>
                <div className='text-[34px] font-extrabold leading-none text-crownd-green'>
                  {mockRevenue.total}
                </div>
                <div className='text-[11px] text-(--text-tertiary) mt-1'>
                  FCFA · Smarttco
                </div>
              </div>
              <div className='space-y-2.5 text-xs'>
                <div className='flex items-center justify-between'>
                  <span className='text-(--text-secondary)'>
                    Ventes crédits
                  </span>
                  <span className='font-bold text-crownd-purple'>
                    {mockRevenue.creditsSales}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-(--text-secondary)'>
                    Commissions votes
                  </span>
                  <span className='font-bold text-crownd-green'>
                    {mockRevenue.commissions}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-(--text-secondary)'>
                    Taux commission
                  </span>
                  <span className='font-bold text-(--text-primary)'>
                    {mockRevenue.commissionRate}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-(--text-secondary)'>Votes payants</span>
                  <span className='font-bold text-crownd-blue'>
                    {mockRevenue.paidVotes}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Placeholder panels */}
          <div className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-5 shadow-sm flex items-center justify-center'>
            <p className='text-sm text-(--text-tertiary)'>
              Répartition Revenus (à implémenter)
            </p>
          </div>
          <div className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-5 shadow-sm flex items-center justify-center'>
            <p className='text-sm text-(--text-tertiary)'>
              Stats Plateforme (à implémenter)
            </p>
          </div>
        </div>

        {/* Organisateurs Table */}
        <div className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) overflow-hidden shadow-sm'>
          <div className='flex items-center justify-between px-4 md:px-5 py-4 border-b border-(--border-primary)'>
            <span className='text-xs md:text-[13px] font-bold text-(--text-primary)'>
              Organisateurs
            </span>
            <button
              type='button'
              className='text-[10px] md:text-[11px] font-semibold text-crownd-blue hover:underline'
            >
              Tout voir →
            </button>
          </div>

          {/* Table Header - hidden on mobile */}
          <div className='hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 px-5 py-2.5 bg-(--bg-tertiary) border-b border-(--border-primary)'>
            <div className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary)'>
              Organisateur
            </div>
            <div className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary)'>
              Statut
            </div>
            <div className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary)'>
              Crédits
            </div>
            <div className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary)'>
              Événements
            </div>
            <div className='text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary)'>
              Actions
            </div>
          </div>

          {/* Table Rows */}
          {mockOrganizers.map((org) => (
            <div
              key={org.id}
              className='px-4 md:px-5 py-3 border-b border-(--border-primary) last:border-0 hover:bg-(--bg-tertiary) transition-colors cursor-pointer'
            >
              {/* Mobile Card Layout */}
              <div className='md:hidden space-y-3'>
                <div className='flex items-start justify-between'>
                  <div className='flex-1'>
                    <div className='text-[13px] font-medium text-(--text-primary)'>
                      {org.name}
                    </div>
                    <div className='text-[11px] text-(--text-tertiary) mt-0.5'>
                      Inscrit {org.registeredDate}
                    </div>
                  </div>
                  <div>
                    {org.status === "active" && (
                      <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-green-dim text-crownd-green text-[10px] font-bold tracking-wide uppercase'>
                        <span className='w-1.5 h-1.5 rounded-full bg-crownd-green' />
                        Actif
                      </span>
                    )}
                    {org.status === "new" && (
                      <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-blue-dim text-crownd-blue text-[10px] font-bold tracking-wide uppercase'>
                        <span className='w-1.5 h-1.5 rounded-full bg-crownd-blue' />
                        Nouveau
                      </span>
                    )}
                    {org.status === "suspended" && (
                      <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-red-dim text-crownd-red text-[10px] font-bold tracking-wide uppercase'>
                        <span className='w-1.5 h-1.5 rounded-full bg-crownd-red' />
                        Suspendu
                      </span>
                    )}
                  </div>
                </div>
                <div className='flex items-center gap-4 text-xs'>
                  <div>
                    <span className='text-(--text-tertiary)'>Crédits: </span>
                    <span
                      className={`font-bold ${
                        org.credits > 20
                          ? "text-crownd-green"
                          : org.credits > 0
                            ? "text-crownd-amber"
                            : "text-(--text-tertiary)"
                      }`}
                    >
                      {org.credits}
                    </span>
                  </div>
                  <div>
                    <span className='text-(--text-tertiary)'>Événements: </span>
                    <span className='font-bold text-(--text-primary)'>
                      {org.events}
                    </span>
                  </div>
                </div>
                <div className='flex items-center gap-1.5'>
                  <button
                    type='button'
                    className='flex-1 px-2.5 py-1.5 rounded border border-crownd-blue-border text-crownd-blue text-[10px] font-bold hover:bg-crownd-blue-dim transition-colors'
                  >
                    Voir
                  </button>
                  {org.status === "suspended" ? (
                    <button
                      type='button'
                      className='flex-1 px-2.5 py-1.5 rounded border border-crownd-green/20 text-crownd-green text-[10px] font-bold hover:bg-crownd-green-dim transition-colors'
                    >
                      Réactiver
                    </button>
                  ) : (
                    <button
                      type='button'
                      className='flex-1 px-2.5 py-1.5 rounded border border-crownd-green/20 text-crownd-green text-[10px] font-bold hover:bg-crownd-green-dim transition-colors'
                    >
                      + Crédits
                    </button>
                  )}
                </div>
              </div>

              {/* Desktop Grid Layout */}
              <div className='hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 items-center'>
                <div>
                  <div className='text-[13px] font-medium text-(--text-primary)'>
                    {org.name}
                  </div>
                  <div className='text-[11px] text-(--text-tertiary) mt-0.5'>
                    Inscrit {org.registeredDate}
                  </div>
                </div>
                <div>
                  {org.status === "active" && (
                    <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-green-dim text-crownd-green text-[10px] font-bold tracking-wide uppercase'>
                      <span className='w-1.5 h-1.5 rounded-full bg-crownd-green' />
                      Actif
                    </span>
                  )}
                  {org.status === "new" && (
                    <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-blue-dim text-crownd-blue text-[10px] font-bold tracking-wide uppercase'>
                      <span className='w-1.5 h-1.5 rounded-full bg-crownd-blue' />
                      Nouveau
                    </span>
                  )}
                  {org.status === "suspended" && (
                    <span className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-red-dim text-crownd-red text-[10px] font-bold tracking-wide uppercase'>
                      <span className='w-1.5 h-1.5 rounded-full bg-crownd-red' />
                      Suspendu
                    </span>
                  )}
                </div>
                <div
                  className={`text-[13px] font-bold ${
                    org.credits > 20
                      ? "text-crownd-green"
                      : org.credits > 0
                        ? "text-crownd-amber"
                        : "text-(--text-tertiary)"
                  }`}
                >
                  {org.credits}
                </div>
                <div className='text-[13px] font-bold text-(--text-primary)'>
                  {org.events}
                </div>
                <div className='flex items-center gap-1.5'>
                  <button
                    type='button'
                    className='px-2.5 py-1 rounded border border-crownd-blue-border text-crownd-blue text-[10px] font-bold hover:bg-crownd-blue-dim transition-colors'
                  >
                    Voir
                  </button>
                  {org.status === "suspended" ? (
                    <button
                      type='button'
                      className='px-2.5 py-1 rounded border border-crownd-green/20 text-crownd-green text-[10px] font-bold hover:bg-crownd-green-dim transition-colors'
                    >
                      Réactiver
                    </button>
                  ) : (
                    <button
                      type='button'
                      className='px-2.5 py-1 rounded border border-crownd-green/20 text-crownd-green text-[10px] font-bold hover:bg-crownd-green-dim transition-colors'
                    >
                      + Crédits
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
