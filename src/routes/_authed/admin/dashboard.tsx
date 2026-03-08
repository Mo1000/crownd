import {createFileRoute, Link as RouterLink, redirect, useNavigate} from "@tanstack/react-router";
import {useAdminKPIs, useAdminOrganizers, useAdminRevenue,} from "#/services/hook/queries/admin.service";
import {
  AlertCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  DollarSign,
  Loader2,
  Users,
  Vote,
} from "lucide-react";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "#/components/ui/table";
import {useState} from "react";
import {OrganizerStatusEnum} from "#/enums/user.enum";
import {Link} from "#/ui/navigation";

export const Route = createFileRoute("/_authed/admin/dashboard")({
  loader: async ({context}) => {
    const session = context?.session;

    return {user: session.user};
  },
  component: AdminDashboard,
});

// Type definitions
interface OrganizerData {
  id: string;
  name: string;
  email: string;
  registeredDate: string;
  status: OrganizerStatusEnum;
  credits: number;
  events: number;
}

function AdminDashboard() {
  const {user} = Route.useLoaderData();
  const navigate = useNavigate();
  // Fetch real data from database
  const {data: kpis, isLoading: kpisLoading} = useAdminKPIs();
  const {data: revenue, isLoading: revenueLoading} = useAdminRevenue();
  const {data: organizers, isLoading: organizersLoading} =
    useAdminOrganizers();

  // Pagination state - limit to 10 per page
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Show loading state
  if (kpisLoading || revenueLoading || organizersLoading) {
    return (
      <div className='flex items-center justify-center h-full'>
        <Loader2 className='w-8 h-8 text-crownd-blue animate-spin'/>
      </div>
    );
  }

  // Format numbers
  const formatNumber = (num: number) =>
    new Intl.NumberFormat("fr-FR").format(num);

  // Calculate low credit organizers
  const lowCreditOrganizers = (organizers?.data || []).filter(
    (org: OrganizerData) => org.credits < 15
  ).length;

  // Pagination logic
  const totalOrganizers = organizers?.pagination.totalCount || 0;
  const totalPages = 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedOrganizers = (organizers?.data || []).slice(
    startIndex,
    endIndex
  );

  if (!user) {
    throw redirect({to: "/auth/login"});
  }

  return (
    <div className='flex flex-col h-full'>
      {/* Topbar */}
      <div
        className='flex-shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-divider bg-surface'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='text-sm md:text-base font-bold text-content'>
            Vue Globale Plateforme
          </h1>
          <p className='text-[10px] md:text-[11px] text-content-subtle hidden sm:block'>
            Crownd · {kpis?.organizers || 0} organisateurs ·{" "}
            {kpis?.activeEvents || 0} événements actifs · Mise à jour il y a 2
            min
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
      <div className='flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7'>
        {/* Alert - Only show if there are low credit organizers */}
        {lowCreditOrganizers > 0 && (
          <div
            className='flex items-center gap-3 p-3 mb-4 rounded-lg border border-crownd-amber/25 bg-crownd-amber-dim'>
            <AlertCircle className='w-4 h-4 text-crownd-amber flex-shrink-0'/>
            <div className='flex-1 text-xs text-crownd-amber leading-relaxed'>
              <strong className='font-bold block mb-0.5'>
                {lowCreditOrganizers} organisateur
                {lowCreditOrganizers > 1 ? "s ont" : " a"} un solde de crédits
                insuffisant
              </strong>
              Ils ne pourront pas créer de nouveaux événements sans recharger
              leur compte.
            </div>
            <RouterLink
              to='/admin/organizers'
              search={{ status: OrganizerStatusEnum.LOW_CREDIT }}
              className='text-[10px] font-bold text-crownd-amber opacity-60 hover:opacity-100 transition-opacity'
            >
              Voir →
            </RouterLink>
          </div>
        )}

        {/* KPIs */}
        <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-6'>
          {/* Organisateurs */}
          <div className='rounded-[10px] border border-divider bg-surface p-[18px] shadow-sm'>
            <div className='flex items-start justify-between mb-2.5'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Organisateurs
              </span>
              <div className='w-7 h-7 rounded-[7px] bg-crownd-blue-dim flex items-center justify-center'>
                <Users className='w-[13px] h-[13px] text-crownd-blue'/>
              </div>
            </div>
            <div className='text-[26px] font-extrabold leading-none mb-1 text-crownd-blue'>
              {kpis?.organizers || 0}
            </div>
            <div className='text-[11px] font-semibold text-content-secondary'>
              Total inscrits
            </div>
          </div>

          {/* Événements actifs */}
          <div className='rounded-[10px] border border-divider bg-surface p-[18px] shadow-sm'>
            <div className='flex items-start justify-between mb-2.5'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Événements actifs
              </span>
              <div className='w-7 h-7 rounded-[7px] bg-crownd-green-dim flex items-center justify-center'>
                <Calendar className='w-[13px] h-[13px] text-crownd-green'/>
              </div>
            </div>
            <div className='text-[26px] font-extrabold leading-none mb-1 text-crownd-green'>
              {kpis?.activeEvents || 0}
            </div>
            <div className='text-[11px] font-semibold text-crownd-green'>
              En cours
            </div>
          </div>

          {/* Votes totaux */}
          <div className='rounded-[10px] border border-divider bg-surface p-[18px] shadow-sm'>
            <div className='flex items-start justify-between mb-2.5'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Votes totaux
              </span>
              <div className='w-7 h-7 rounded-[7px] bg-crownd-blue-dim flex items-center justify-center'>
                <Vote className='w-[13px] h-[13px] text-crownd-blue'/>
              </div>
            </div>
            <div className='text-[26px] font-extrabold leading-none mb-1 text-content'>
              {formatNumber(kpis?.totalVotes || 0)}
            </div>
            <div className='text-[11px] font-semibold text-content-secondary'>
              Tous événements
            </div>
          </div>

          {/* Revenus Crownd */}
          <div className='rounded-[10px] border border-divider bg-surface p-[18px] shadow-sm'>
            <div className='flex items-start justify-between mb-2.5'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Revenus Crownd
              </span>
              <div className='w-7 h-7 rounded-[7px] bg-crownd-green-dim flex items-center justify-center'>
                <DollarSign className='w-[13px] h-[13px] text-crownd-green'/>
              </div>
            </div>
            <div className='text-[26px] font-extrabold leading-none mb-1 text-crownd-green'>
              {formatNumber(revenue?.total || 0)}
            </div>
            <div className='text-[11px] font-semibold text-content-secondary'>
              FCFA total
            </div>
          </div>

          {/* Crédits vendus */}
          <div className='rounded-[10px] border border-divider bg-surface p-[18px] shadow-sm'>
            <div className='flex items-start justify-between mb-2.5'>
              <span className='text-[11px] font-medium text-content-secondary'>
                Crédits vendus
              </span>
              <div className='w-7 h-7 rounded-[7px] bg-crownd-purple-dim flex items-center justify-center'>
                <CreditCard className='w-[13px] h-[13px] text-crownd-purple'/>
              </div>
            </div>
            <div className='text-[26px] font-extrabold leading-none mb-1 text-crownd-purple'>
              {formatNumber(kpis?.creditsSold || 0)}
            </div>
            <div className='text-[11px] font-semibold text-content-secondary'>
              Crédits actifs
            </div>
          </div>
        </div>

        {/* Revenue Panel */}
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4'>
          <div className='rounded-[10px] border border-divider bg-surface overflow-hidden shadow-sm'>
            <div className='flex items-center justify-between px-5 py-4 border-b border-divider'>
              <span className='text-[13px] font-bold text-content'>
                Revenus Crownd
              </span>
              <Link
                className='text-[11px] font-semibold text-crownd-blue hover:underline'
                to="/admin/revenue"
              >
                Détails →
              </Link>
            </div>
            <div className='p-5'>
              <div className='pb-4 mb-4 border-b border-divider'>
                <div className='text-[10px] tracking-[2px] uppercase font-semibold text-content-secondary mb-1'>
                  Total ce mois
                </div>
                <div className='text-[34px] font-extrabold leading-none text-crownd-green'>
                  {formatNumber(revenue?.total || 0)}
                </div>
                <div className='text-[11px] text-content-subtle mt-1'>
                  FCFA · Smarttco
                </div>
              </div>
              <div className='space-y-2.5 text-xs'>
                <div className='flex items-center justify-between'>
                  <span className='text-content-secondary'>
                    Ventes crédits
                  </span>
                  <span className='font-bold text-crownd-purple'>
                    {formatNumber(revenue?.creditsSales || 0)}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-content-secondary'>
                    Commissions votes
                  </span>
                  <span className='font-bold text-crownd-green'>
                    {formatNumber(revenue?.commissions || 0)}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-content-secondary'>
                    Taux commission
                  </span>
                  <span className='font-bold text-content'>
                    {revenue?.commissionRate || "0%"}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-content-secondary'>Votes payants</span>
                  <span className='font-bold text-crownd-blue'>
                    {formatNumber(revenue?.paidVotes || 0)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Répartition Revenus */}
          <div className='rounded-[10px] border border-divider bg-surface overflow-hidden shadow-sm'>
            <div className='flex items-center justify-between px-5 py-4 border-b border-divider'>
              <span className='text-[13px] font-bold text-content'>
                Répartition Revenus
              </span>
            </div>
            <div className='p-5'>
              {(() => {
                const creditsAmount = revenue?.creditsSales || 0;
                const commissionsAmount = revenue?.commissions || 0;
                const total = creditsAmount + commissionsAmount || 1;
                const creditsPercent = Math.round((creditsAmount / total) * 100);
                const commissionsPercent = 100 - creditsPercent;

                return (
                  <>
                    {/* Stacked bar */}
                    <div className='flex h-2.5 rounded-full overflow-hidden mb-4 bg-surface-alt'>
                      <div
                        className='bg-crownd-purple transition-all duration-500'
                        style={{ width: `${creditsPercent}%` }}
                      />
                      <div
                        className='bg-crownd-green transition-all duration-500'
                        style={{ width: `${commissionsPercent}%` }}
                      />
                    </div>

                    {/* Legend */}
                    <div className='space-y-2.5'>
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-2'>
                          <div className='w-2.5 h-2.5 rounded-sm bg-crownd-purple shrink-0' />
                          <span className='text-xs text-content-secondary'>
                            Ventes crédits
                          </span>
                        </div>
                        <div className='text-right'>
                          <span className='text-xs font-bold text-crownd-purple'>
                            {formatNumber(creditsAmount)}
                          </span>
                          <span className='text-[10px] text-content-subtle ml-1'>
                            ({creditsPercent}%)
                          </span>
                        </div>
                      </div>
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-2'>
                          <div className='w-2.5 h-2.5 rounded-sm bg-crownd-green shrink-0' />
                          <span className='text-xs text-content-secondary'>
                            Commissions votes
                          </span>
                        </div>
                        <div className='text-right'>
                          <span className='text-xs font-bold text-crownd-green'>
                            {formatNumber(commissionsAmount)}
                          </span>
                          <span className='text-[10px] text-content-subtle ml-1'>
                            ({commissionsPercent}%)
                          </span>
                        </div>
                      </div>
                      <div className='pt-2 mt-2 border-t border-divider flex items-center justify-between'>
                        <span className='text-xs text-content-secondary'>Total</span>
                        <span className='text-xs font-extrabold text-content'>
                          {formatNumber(revenue?.total || 0)} FCFA
                        </span>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Stats Plateforme */}
          <div className='rounded-[10px] border border-divider bg-surface overflow-hidden shadow-sm'>
            <div className='flex items-center justify-between px-5 py-4 border-b border-divider'>
              <span className='text-[13px] font-bold text-content'>
                Stats Plateforme
              </span>
            </div>
            <div className='p-5 space-y-3'>
              {/* Votes payants ratio */}
              {(() => {
                const paid = revenue?.paidVotes || 0;
                const total = kpis?.totalVotes || 0;
                const free = total - paid;
                const paidPercent = total > 0 ? Math.round((paid / total) * 100) : 0;

                return (
                  <>
                    <div>
                      <div className='flex items-center justify-between mb-1.5'>
                        <span className='text-[11px] text-content-secondary'>
                          Votes payants
                        </span>
                        <span className='text-[11px] font-bold text-crownd-amber'>
                          {paidPercent}%
                        </span>
                      </div>
                      <div className='h-1.5 rounded-full bg-surface-alt overflow-hidden'>
                        <div
                          className='h-full bg-crownd-amber rounded-full transition-all duration-500'
                          style={{ width: `${paidPercent}%` }}
                        />
                      </div>
                      <div className='flex justify-between mt-1'>
                        <span className='text-[10px] text-content-subtle'>
                          {formatNumber(paid)} payants
                        </span>
                        <span className='text-[10px] text-content-subtle'>
                          {formatNumber(free)} gratuits
                        </span>
                      </div>
                    </div>

                    <div className='border-t border-divider pt-3 space-y-2'>
                      <div className='flex items-center justify-between'>
                        <span className='text-[11px] text-content-secondary'>
                          Crédits vendus
                        </span>
                        <span className='text-[11px] font-bold text-crownd-purple'>
                          {formatNumber(kpis?.creditsSold || 0)}
                        </span>
                      </div>
                      <div className='flex items-center justify-between'>
                        <span className='text-[11px] text-content-secondary'>
                          Taux commission moy.
                        </span>
                        <span className='text-[11px] font-bold text-crownd-green'>
                          {revenue?.commissionRate || "0%"}
                        </span>
                      </div>
                      <div className='flex items-center justify-between'>
                        <span className='text-[11px] text-content-secondary'>
                          Votes / organisateur
                        </span>
                        <span className='text-[11px] font-bold text-content'>
                          {kpis?.organizers
                            ? formatNumber(Math.round((kpis.totalVotes || 0) / kpis.organizers))
                            : "0"}
                        </span>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Organisateurs Table */}
        <div className='rounded-[10px] border border-divider bg-surface overflow-hidden shadow-sm'>
          <div className='flex items-center justify-between px-4 md:px-5 py-4 border-b border-divider'>
            <div className='flex items-center gap-2'>
              <span className='text-xs md:text-[13px] font-bold text-content'>
                Organisateurs
              </span>
              <span className='text-[10px] text-content-subtle'>
                ({totalOrganizers} au total)
              </span>
            </div>
            <button
              type='button'
              className='text-[10px] md:text-[11px] font-semibold text-crownd-blue hover:underline'
              onClick={() => navigate({to: "/admin/organizers"})}
            >
              Tout voir →
            </button>
          </div>

          {/* Desktop Table */}
          <div className='hidden md:block'>
            <Table>
              <TableHeader>
                <TableRow className='bg-surface-elevated hover:bg-surface-elevated'>
                  <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle w-[35%]'>
                    Organisateur
                  </TableHead>
                  <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle'>
                    Statut
                  </TableHead>
                  <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle'>
                    Crédits
                  </TableHead>
                  <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle'>
                    Événements
                  </TableHead>
                  <TableHead className='text-[10px] font-semibold tracking-[2px] uppercase text-content-subtle'>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedOrganizers.map((org: OrganizerData) => (
                  <TableRow key={org.id} className='cursor-pointer'>
                    <TableCell>
                      <div className='text-[13px] font-medium text-content'>
                        {org.name}
                      </div>
                      <div className='text-[11px] text-content-subtle mt-0.5'>
                        Inscrit {org.registeredDate}
                      </div>
                    </TableCell>
                    <TableCell>
                      {org.status === OrganizerStatusEnum.ACTIVE && (
                        <span
                          className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-green-dim text-crownd-green text-[10px] font-bold tracking-wide uppercase'>
                          <span className='w-1.5 h-1.5 rounded-full bg-crownd-green'/>
                          Actif
                        </span>
                      )}
                      {org.status === OrganizerStatusEnum.NEW && (
                        <span
                          className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-blue-dim text-crownd-blue text-[10px] font-bold tracking-wide uppercase'>
                          <span className='w-1.5 h-1.5 rounded-full bg-crownd-blue'/>
                          Nouveau
                        </span>
                      )}
                      {org.status === OrganizerStatusEnum.SUSPENDED && (
                        <span
                          className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-red-dim text-crownd-red text-[10px] font-bold tracking-wide uppercase'>
                          <span className='w-1.5 h-1.5 rounded-full bg-crownd-red'/>
                          Suspendu
                        </span>
                      )}
                    </TableCell>
                    <TableCell
                      className={`text-[13px] font-bold ${
                        org.credits > 20
                          ? "text-crownd-green"
                          : org.credits > 0
                            ? "text-crownd-amber"
                            : "text-content-subtle"
                      }`}
                    >
                      {org.credits}
                    </TableCell>
                    <TableCell className='text-[13px] font-bold text-content'>
                      {org.events}
                    </TableCell>
                    <TableCell>
                      <div className='flex items-center gap-1.5'>
                        <RouterLink
                          to='/admin/organizers/$organizerId'
                          params={{ organizerId: String(org.id) }}
                          className='px-2.5 py-1 rounded border border-crownd-blue-border text-crownd-blue text-[10px] font-bold hover:bg-crownd-blue-dim transition-colors'
                        >
                          Voir
                        </RouterLink>
                        {org.status === OrganizerStatusEnum.SUSPENDED ? (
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
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card Layout */}
          <div className='md:hidden'>
            {paginatedOrganizers.map((org: OrganizerData) => (
              <div
                key={org.id}
                className='px-4 py-3 border-b border-divider last:border-0 hover:bg-surface-elevated transition-colors cursor-pointer'
              >
                <div className='space-y-3'>
                  <div className='flex items-start justify-between'>
                    <div className='flex-1'>
                      <div className='text-[13px] font-medium text-content'>
                        {org.name}
                      </div>
                      <div className='text-[11px] text-content-subtle mt-0.5'>
                        Inscrit {org.registeredDate}
                      </div>
                    </div>
                    <div>
                      {org.status === OrganizerStatusEnum.ACTIVE && (
                        <span
                          className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-green-dim text-crownd-green text-[10px] font-bold tracking-wide uppercase'>
                          <span className='w-1.5 h-1.5 rounded-full bg-crownd-green'/>
                          Actif
                        </span>
                      )}
                      {org.status === OrganizerStatusEnum.NEW && (
                        <span
                          className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-blue-dim text-crownd-blue text-[10px] font-bold tracking-wide uppercase'>
                          <span className='w-1.5 h-1.5 rounded-full bg-crownd-blue'/>
                          Nouveau
                        </span>
                      )}
                      {org.status === OrganizerStatusEnum.SUSPENDED && (
                        <span
                          className='inline-flex items-center gap-1.5 px-2 py-1 rounded bg-crownd-red-dim text-crownd-red text-[10px] font-bold tracking-wide uppercase'>
                          <span className='w-1.5 h-1.5 rounded-full bg-crownd-red'/>
                          Suspendu
                        </span>
                      )}
                    </div>
                  </div>
                  <div className='flex items-center gap-4 text-xs'>
                    <div>
                      <span className='text-content-subtle'>Crédits: </span>
                      <span
                        className={`font-bold ${
                          org.credits > 20
                            ? "text-crownd-green"
                            : org.credits > 0
                              ? "text-crownd-amber"
                              : "text-content-subtle"
                        }`}
                      >
                        {org.credits}
                      </span>
                    </div>
                    <div>
                      <span className='text-content-subtle'>
                        Événements:{" "}
                      </span>
                      <span className='font-bold text-content'>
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
                    {org.status === OrganizerStatusEnum.SUSPENDED ? (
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
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className='flex items-center justify-between px-4 md:px-5 py-3 border-t border-divider bg-surface-alt'>
              <div className='text-[11px] text-content-secondary'>
                Page {currentPage} sur {totalPages}
              </div>
              <div className='flex items-center gap-2'>
                <button
                  type='button'
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className='px-3 py-1.5 rounded border border-divider text-content-secondary hover:bg-surface-elevated disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 text-[11px] font-medium'
                >
                  <ChevronLeft className='w-3.5 h-3.5'/>
                  Précédent
                </button>
                <button
                  type='button'
                  onClick={() =>
                    setCurrentPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                  className='px-3 py-1.5 rounded border border-divider text-content-secondary hover:bg-surface-elevated disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 text-[11px] font-medium'
                >
                  Suivant
                  <ChevronRight className='w-3.5 h-3.5'/>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
