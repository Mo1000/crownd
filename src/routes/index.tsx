import { ErrorState } from "#/components/states";
import ThemeToggle from "#/components/ThemeToggle";
import { UserRoleEnum } from "#/enums/user.enum";
import { usePublicEvents } from "#/services/hook/queries/public.service";
import { useRootStore } from "#/stores/root.store";
import { Button } from "#/ui/inputs/Button";
import { redirectBasedOnRole } from "#/utils/auth/auth.utils";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Calendar,
  Crown,
  Loader2,
  Menu,
  Search,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import * as React from "react";
import { useInView } from "react-intersection-observer";

export const Route = createFileRoute("/")({
  component: Home,
  errorComponent: () => <ErrorState />,
});

type StatusFilter = "active" | "closed" | undefined;

function Home() {
  const user = useRootStore.use.user();
  const navigate = useNavigate();

  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [statusFilter, setStatusFilter] =
    React.useState<StatusFilter>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search]);

  const { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage } =
    usePublicEvents({ search: debouncedSearch, status: statusFilter });

  const { ref: loaderRef, inView } = useInView({ threshold: 0.1 });

  React.useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const events = data?.pages.flatMap((p) => p.events) ?? [];
  const total = data?.pages[0]?.total ?? 0;

  const handleDashboardClick = () => {
    navigate({ to: redirectBasedOnRole(user?.role as UserRoleEnum) });
  };

  return (
    <div className='min-h-screen bg-app text-content'>
      {/* Header */}
      <header className='border-b border-divider sticky top-0 bg-app/95 backdrop-blur-sm z-50'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4'>
          {/* Logo */}
          <div className='flex items-center gap-2 shrink-0'>
            <Crown className='w-7 h-7 text-crownd-blue' />
            <h1 className="text-2xl font-light tracking-tight font-['Cormorant_Garamond'] text-content">
              Crow
              <em className='not-italic font-semibold text-crownd-blue'>nd</em>
            </h1>
          </div>

          {/* Desktop Nav */}
          <nav className='hidden md:flex items-center gap-4'>
            <ThemeToggle variant='circle-blur' start='top-right' />
            {user ? (
              <>
                <div className='text-right'>
                  <p className='text-sm font-medium text-content'>
                    {user.name}
                  </p>
                  <p className='text-xs text-content-subtle'>{user.email}</p>
                </div>
                <Button
                  type='button'
                  onClick={handleDashboardClick}
                  variant='filled'
                  className='px-4 py-2 text-sm'
                >
                  Dashboard
                </Button>
              </>
            ) : (
              <>
                <Link
                  to='/auth/login'
                  className='px-4 py-2 text-sm text-content hover:text-crownd-blue transition-colors'
                >
                  Se connecter
                </Link>
                <Link
                  to='/auth/register'
                  className='px-4 py-2 text-sm bg-crownd-blue text-white! rounded-sm hover:bg-crownd-blue-light transition-all duration-150 hover:-translate-y-0.5'
                >
                  Commencer
                </Link>
              </>
            )}
          </nav>

          {/* Mobile: theme toggle + hamburger */}
          <div className='flex md:hidden items-center gap-2'>
            <ThemeToggle variant='circle-blur' start='top-right' />
            <button
              type='button'
              onClick={() => setMobileMenuOpen((v) => !v)}
              className='p-2 rounded-lg bg-surface-alt border border-divider text-content'
              aria-label='Menu'
            >
              {mobileMenuOpen ? (
                <X className='w-5 h-5' />
              ) : (
                <Menu className='w-5 h-5' />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu drawer */}
        {mobileMenuOpen && (
          <div className='md:hidden border-t border-divider bg-surface px-4 py-4 flex flex-col gap-3'>
            {user ? (
              <>
                <div>
                  <p className='text-sm font-medium text-content'>
                    {user.name}
                  </p>
                  <p className='text-xs text-content-subtle'>{user.email}</p>
                </div>
                <Button
                  type='button'
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleDashboardClick();
                  }}
                  variant='filled'
                  className='w-full py-2.5 text-sm'
                >
                  Dashboard
                </Button>
              </>
            ) : (
              <>
                <Link
                  to='/auth/login'
                  onClick={() => setMobileMenuOpen(false)}
                  className='block px-4 py-2.5 text-sm text-center text-content border border-divider rounded-sm hover:text-crownd-blue transition-colors'
                >
                  Se connecter
                </Link>
                <Link
                  to='/auth/register'
                  onClick={() => setMobileMenuOpen(false)}
                  className='block px-4 py-2.5 text-sm text-center bg-crownd-blue text-white! rounded-sm hover:bg-crownd-blue-light transition-colors'
                >
                  Commencer
                </Link>
              </>
            )}
          </div>
        )}
      </header>

      {/* Hero Banner */}
      <section className='bg-linear-to-br from-crownd-blue/10 via-surface to-crownd-purple/5 border-b border-divider'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16 text-center'>
          <div className='inline-flex items-center gap-2 px-4 py-2 bg-crownd-blue-dim border border-crownd-blue-border rounded-full text-sm text-crownd-blue mb-6'>
            <TrendingUp className='w-4 h-4' />
            <span>Plateforme de vote pour l'Afrique de l'Ouest</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-light tracking-tight font-['Cormorant_Garamond'] mb-4 text-content">
            Couronnez vos{" "}
            <em className='not-italic font-semibold text-crownd-blue'>
              champions
            </em>
          </h2>

          <p className='text-base md:text-lg text-content-secondary max-w-2xl mx-auto mb-8'>
            Découvrez les événements de vote en cours et participez pour
            soutenir vos favoris
          </p>

          {/* Search Bar */}
          <div className='max-w-xl mx-auto'>
            <div className='relative'>
              <Search className='absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-content-subtle' />
              <input
                type='text'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder='Rechercher un événement...'
                className='w-full pl-12 pr-4 py-3 bg-surface-alt border border-divider rounded-lg text-content placeholder:text-content-subtle focus:outline-none focus:border-crownd-blue transition-colors'
              />
            </div>
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section className='max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-16'>
        {/* Toolbar: title + tabs + CTA */}
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8'>
          <div>
            <h3 className="text-2xl font-light tracking-tight font-['Cormorant_Garamond'] mb-1 text-content">
              Événements de vote
            </h3>
            {!isLoading && (
              <p className='text-sm text-content-secondary'>
                {total} événement{total !== 1 ? "s" : ""}
                {statusFilter === "active"
                  ? " en cours"
                  : statusFilter === "closed"
                    ? " terminé(s)"
                    : ""}
              </p>
            )}
          </div>

          <Link
            to='/auth/register'
            className='hidden sm:inline-flex items-center gap-2 px-5 py-2.5 bg-crownd-blue text-white! text-sm font-medium rounded-sm hover:bg-crownd-blue-light transition-all duration-150 hover:-translate-y-0.5'
          >
            <Crown className='w-4 h-4' />
            Créer un événement
          </Link>
        </div>

        {/* Status Tabs */}
        <div className='flex items-center gap-2 mb-8 border-b border-divider'>
          {(
            [
              { label: "Tous", value: undefined },
              { label: "En cours", value: "active" },
              { label: "Terminés", value: "closed" },
            ] as { label: string; value: StatusFilter }[]
          ).map((tab) => (
            <button
              key={tab.label}
              type='button'
              onClick={() => setStatusFilter(tab.value)}
              className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors -mb-px ${
                statusFilter === tab.value
                  ? "border-crownd-blue text-crownd-blue"
                  : "border-transparent text-content-subtle hover:text-content"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Loading skeleton */}
        {isLoading && (
          <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                key={i}
                className='bg-surface border border-divider rounded-lg overflow-hidden animate-pulse'
              >
                <div className='aspect-video bg-surface-elevated' />
                <div className='p-5 space-y-3'>
                  <div className='h-4 bg-surface-elevated rounded w-3/4' />
                  <div className='h-3 bg-surface-elevated rounded w-full' />
                  <div className='h-3 bg-surface-elevated rounded w-2/3' />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && events.length === 0 && (
          <div className='text-center py-24'>
            <Crown className='w-16 h-16 text-divider mx-auto mb-4' />
            <p className='text-content-subtle text-lg mb-2'>
              {debouncedSearch
                ? `Aucun résultat pour « ${debouncedSearch} »`
                : "Aucun événement disponible pour le moment"}
            </p>
            <p className='text-content-subtle text-sm mb-6'>
              Soyez le premier à créer un événement de vote !
            </p>
            <Link
              to='/auth/register'
              className='inline-flex items-center gap-2 px-6 py-3 bg-crownd-blue text-white! font-medium rounded-sm hover:bg-crownd-blue-light transition-all duration-150 hover:-translate-y-0.5'
            >
              Créer mon événement
              <ArrowRight className='w-4 h-4' />
            </Link>
          </div>
        )}

        {/* Event Grid */}
        {!isLoading && events.length > 0 && (
          <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}

        {/* Infinite scroll trigger */}
        <div ref={loaderRef} className='flex justify-center pt-10'>
          {isFetchingNextPage && (
            <Loader2 className='w-6 h-6 text-crownd-blue animate-spin' />
          )}
        </div>
      </section>

      {/* Trust Section */}
      <section className='border-t border-divider bg-surface-alt'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center'>
          <p className='text-sm font-medium text-content-subtle mb-8 uppercase tracking-wider'>
            Ils nous font confiance
          </p>
          <div className='grid grid-cols-2 md:grid-cols-4 gap-8 items-center'>
            <div className='h-12 bg-surface-elevated rounded opacity-40 hover:opacity-60 transition-opacity' />
            <div className='h-12 bg-surface-elevated rounded opacity-40 hover:opacity-60 transition-opacity' />
            <div className='h-12 bg-surface-elevated rounded opacity-40 hover:opacity-60 transition-opacity' />
            <div className='h-12 bg-surface-elevated rounded opacity-40 hover:opacity-60 transition-opacity' />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className='border-t border-divider bg-surface'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 py-12'>
          <div className='grid md:grid-cols-4 gap-8 mb-12'>
            <div className='md:col-span-2'>
              <div className='flex items-center gap-2 mb-4'>
                <Crown className='w-6 h-6 text-crownd-blue' />
                <span className="text-lg font-light tracking-tight font-['Cormorant_Garamond'] text-content">
                  Crow
                  <em className='not-italic font-semibold text-crownd-blue'>
                    nd
                  </em>
                </span>
              </div>
              <p className='text-sm text-content-subtle max-w-sm'>
                Plateforme de vote en ligne pour vos événements, awards et
                concours en Afrique de l'Ouest.
              </p>
            </div>

            <div>
              <h4 className='font-semibold text-sm mb-4 text-content'>
                Liens rapides
              </h4>
              <ul className='space-y-2 text-sm text-content-subtle'>
                <li>
                  <Link
                    to='/auth/register'
                    className='hover:text-crownd-blue transition-colors'
                  >
                    Créer un événement
                  </Link>
                </li>
                <li>
                  <a
                    href='#'
                    className='hover:text-crownd-blue transition-colors'
                  >
                    Documentation
                  </a>
                </li>
                <li>
                  <a
                    href='#'
                    className='hover:text-crownd-blue transition-colors'
                  >
                    Tarifs
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className='font-semibold text-sm mb-4 text-content'>
                Contact
              </h4>
              <ul className='space-y-2 text-sm text-content-subtle'>
                <li>Bénin: +229 XX XX XX XX</li>
                <li>Togo: +228 XX XX XX XX</li>
                <li>
                  <a
                    href='mailto:contact@crownd.io'
                    className='hover:text-crownd-blue transition-colors'
                  >
                    contact@crownd.io
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className='pt-8 border-t border-divider flex flex-col md:flex-row items-center justify-between gap-4'>
            <div className='text-sm text-content-subtle'>
              © 2026 Crownd by Smarttco. Tous droits réservés.
            </div>
            <div className='flex items-center gap-6 text-sm text-content-subtle'>
              <a href='#' className='hover:text-crownd-blue transition-colors'>
                Confidentialité
              </a>
              <a href='#' className='hover:text-crownd-blue transition-colors'>
                Conditions
              </a>
              <a href='#' className='hover:text-crownd-blue transition-colors'>
                Mentions légales
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

type EventItem = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  bannerUrl?: string | null;
  logoUrl?: string | null;
  emoji?: string | null;
  status: "active" | "closed";
  votingOpenAt: string;
  votingCloseAt: string;
  ceremonyAt?: string | null;
};

function EventCard({ event }: { event: EventItem }) {
  const isActive = event.status === "active";

  return (
    <Link
      to={`/${event.slug}` as never}
      className='group bg-surface border border-divider rounded-lg overflow-hidden hover:border-crownd-blue/30 transition-all duration-150 hover:-translate-y-1 shadow-sm'
    >
      {/* Banner */}
      <div className='relative aspect-video bg-linear-to-br from-crownd-blue/20 to-crownd-purple/10'>
        {event.bannerUrl ? (
          <img
            src={event.bannerUrl}
            alt={event.name}
            className='w-full h-full object-cover'
          />
        ) : (
          <div className='w-full h-full flex items-center justify-center text-4xl'>
            {event.emoji ?? <Crown className='w-12 h-12 text-crownd-blue/40' />}
          </div>
        )}

        {/* Status badge */}
        <div className='absolute top-3 right-3'>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm ${
              isActive
                ? "bg-crownd-green/20 text-crownd-green border border-crownd-green/30"
                : "bg-surface/60 text-content-subtle border border-divider"
            }`}
          >
            <span className='w-1.5 h-1.5 rounded-full bg-current' />
            {isActive ? "En cours" : "Terminé"}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className='p-5'>
        <div className='flex items-start gap-3 mb-3'>
          {event.logoUrl && (
            <img
              src={event.logoUrl}
              alt=''
              className='w-10 h-10 rounded-lg object-cover border border-divider shrink-0'
            />
          )}
          <div className='flex-1 min-w-0'>
            <h4 className='font-semibold text-content mb-1 group-hover:text-crownd-blue transition-colors line-clamp-1'>
              {event.name}
            </h4>
            {event.description && (
              <p className='text-sm text-content-secondary line-clamp-2'>
                {event.description}
              </p>
            )}
          </div>
        </div>

        {/* Meta */}
        <div className='flex items-center gap-4 text-xs text-content-subtle mb-4'>
          <div className='flex items-center gap-1.5'>
            <Calendar className='w-3.5 h-3.5' />
            <span>
              {new Date(event.votingOpenAt).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "short",
              })}
            </span>
          </div>
          {event.ceremonyAt && (
            <div className='flex items-center gap-1.5'>
              <Users className='w-3.5 h-3.5' />
              <span>
                Cérémonie :{" "}
                {new Date(event.ceremonyAt).toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
            </div>
          )}
        </div>

        <Button
          type='button'
          variant='toned'
          className='w-full py-2.5 px-4 text-sm justify-center'
        >
          Voir les nominé(e)s
          <ArrowRight className='w-4 h-4' />
        </Button>
      </div>
    </Link>
  );
}
