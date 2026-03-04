import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ErrorState, LoadingState, NotFoundState } from "#/components/states";
import ThemeToggle from "#/components/ThemeToggle";
import {
  Crown,
  TrendingUp,
  Search,
  ArrowRight,
  Calendar,
  Users,
} from "lucide-react";
import { createServerFn } from "@tanstack/react-start";
import { getEm } from "#/lib/db";
import { Event } from "#/lib/db/entities";
import { EventStatus } from "#/enums/event.enum";
import { Button } from "#/ui/inputs/Button";
import { useRootStore } from "#/stores/root.store";
import { UserRoleEnum } from "#/enums/user.enum";

// Server function to fetch active events
const getActiveEvents = createServerFn({ method: "GET" }).handler(async () => {
  const em = await getEm();
  const events = await em.find(
    Event,
    {
      status: { $in: [EventStatus.ACTIVE, EventStatus.CLOSED] },
    },
    {
      orderBy: { votingOpenAt: "DESC" },
      limit: 50,
    },
  );
  return events.map((event) => ({
    id: event.id,
    name: event.name,
    slug: event.slug,
    description: event.description,
    bannerUrl: event.bannerUrl,
    logoUrl: event.logoUrl,
    status: event.status,
    votingOpenAt: event.votingOpenAt.toISOString(),
    votingCloseAt: event.votingCloseAt.toISOString(),
    ceremonyAt: event.ceremonyAt?.toISOString(),
  }));
});

export const Route = createFileRoute("/")({
  component: Home,
  loader: async () => {
    try {
      const events = await getActiveEvents();
      return { events };
    } catch (error) {
      console.error(error);
      throw error;
    }
  },
  errorComponent: ErrorState,
  pendingComponent: LoadingState,
  notFoundComponent() {
    return <NotFoundState />;
  },
});

function Home() {
  const { events } = Route.useLoaderData();
  const user = useRootStore.use.user();
  const navigate = useNavigate();

  const getEventStatus = (event: (typeof events)[0]) => {
    const now = new Date();
    const openAt = new Date(event.votingOpenAt);
    const closeAt = new Date(event.votingCloseAt);

    if (now < openAt) return { label: "Bientôt", color: "amber" };
    if (now >= openAt && now <= closeAt)
      return { label: "En cours", color: "green" };
    return { label: "Terminé", color: "grey" };
  };

  const handleDashboardClick = () => {
    if (user?.role === UserRoleEnum.ADMIN) {
      navigate({ to: "/admin/dashboard" });
    } else {
      navigate({ to: "/organizer/dashboard" });
    }
  };

  return (
    <div className='min-h-screen bg-white dark:bg-[#0A0A0A] text-gray-900 dark:text-[#FAFAFA]'>
      {/* Header */}
      <header className='border-b border-gray-200 dark:border-[#1E1E1E] sticky top-0 bg-white/95 dark:bg-[#0A0A0A]/95 backdrop-blur-sm z-50'>
        <div className='max-w-7xl mx-auto px-6 py-4 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <Crown className='w-8 h-8 text-[#1A6BFF]' />
            <h1 className="text-2xl font-light tracking-tight font-['Cormorant_Garamond'] text-gray-900 dark:text-[#FAFAFA]">
              Crow
              <em className='not-italic font-semibold text-[#1A6BFF]'>nd</em>
            </h1>
          </div>
          <nav className='flex items-center gap-4'>
            <ThemeToggle variant='circle-blur' start='top-right' />
            {user ? (
              <>
                <div className='text-right'>
                  <p className='text-sm font-medium text-gray-900 dark:text-[#FAFAFA]'>
                    {user.name}
                  </p>
                  <p className='text-xs text-gray-500 dark:text-[#6B6B6B]'>
                    {user.email}
                  </p>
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
                  className='px-4 py-2 text-sm text-gray-700 dark:text-[#FAFAFA] hover:text-[#1A6BFF] transition-colors'
                >
                  Se connecter
                </Link>
                <Link
                  to='/auth/register'
                  className='px-4 py-2 text-sm bg-[#1A6BFF] text-white! rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5'
                >
                  Commencer
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Banner */}
      <section className='bg-gradient-to-br from-[#1A6BFF]/10 via-white dark:via-[#0A0A0A] to-[#A855F7]/5 border-b border-gray-200 dark:border-[#1E1E1E]'>
        <div className='max-w-7xl mx-auto px-6 py-16 text-center'>
          <div className='inline-flex items-center gap-2 px-4 py-2 bg-[#1A6BFF]/10 border border-[#1A6BFF]/20 rounded-full text-sm text-[#1A6BFF] mb-6'>
            <TrendingUp className='w-4 h-4' />
            <span>Plateforme de vote pour l'Afrique de l'Ouest</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-light tracking-tight font-['Cormorant_Garamond'] mb-4 text-gray-900 dark:text-[#FAFAFA]">
            Couronnez vos{" "}
            <em className='not-italic font-semibold text-[#1A6BFF]'>
              champions
            </em>
          </h2>

          <p className='text-lg text-gray-600 dark:text-[#A8A8A8] max-w-2xl mx-auto mb-8'>
            Découvrez les événements de vote en cours et participez pour
            soutenir vos favoris
          </p>

          {/* Search Bar */}
          <div className='max-w-xl mx-auto'>
            <div className='relative'>
              <Search className='absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-[#6B6B6B]' />
              <input
                type='text'
                placeholder='Rechercher un événement...'
                className='w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#2E2E2E] rounded-lg text-gray-900 dark:text-[#FAFAFA] placeholder:text-gray-400 dark:placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors'
              />
            </div>
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className='max-w-7xl mx-auto px-6 py-16'>
        <div className='flex items-center justify-between mb-8'>
          <div>
            <h3 className="text-2xl font-light tracking-tight font-['Cormorant_Garamond'] mb-2 text-gray-900 dark:text-[#FAFAFA]">
              Événements de vote
            </h3>
            <p className='text-gray-600 dark:text-[#A8A8A8]'>
              {events.length} événement{events.length > 1 ? "s" : ""} disponible
              {events.length > 1 ? "s" : ""}
            </p>
          </div>

          <Link
            to='/auth/register'
            className='px-6 py-2.5 bg-[#1A6BFF] text-white! text-sm font-medium rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5 inline-flex items-center gap-2'
          >
            <Crown className='w-4 h-4' />
            Créer un événement
          </Link>
        </div>

        {events.length === 0 ? (
          <div className='text-center py-24'>
            <Crown className='w-16 h-16 text-gray-200 dark:text-[#2E2E2E] mx-auto mb-4' />
            <p className='text-gray-500 dark:text-[#6B6B6B] text-lg mb-2'>
              Aucun événement disponible pour le moment
            </p>
            <p className='text-gray-500 dark:text-[#6B6B6B] text-sm mb-6'>
              Soyez le premier à créer un événement de vote !
            </p>
            <Link
              to='/auth/register'
              className='inline-flex items-center gap-2 px-6 py-3 bg-[#1A6BFF] text-white! font-medium rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5'
            >
              Créer mon événement
              <ArrowRight className='w-4 h-4' />
            </Link>
          </div>
        ) : (
          <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {events.map((event) => {
              const status = getEventStatus(event);
              return (
                <Link
                  key={event.id}
                  to={`/${event.slug}` as any}
                  className='group bg-white dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg overflow-hidden hover:border-[#1A6BFF]/30 transition-all duration-150 hover:-translate-y-1 shadow-sm'
                >
                  {/* Event Banner */}
                  <div className='relative aspect-video bg-gradient-to-br from-[#1A6BFF]/20 to-[#A855F7]/10'>
                    {event.bannerUrl ? (
                      <img
                        src={event.bannerUrl}
                        alt={event.name}
                        className='w-full h-full object-cover'
                      />
                    ) : (
                      <div className='w-full h-full flex items-center justify-center'>
                        <Crown className='w-12 h-12 text-[#1A6BFF]/40' />
                      </div>
                    )}

                    {/* Status Badge */}
                    <div className='absolute top-3 right-3'>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm ${
                          status.color === "green"
                            ? "bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/30"
                            : status.color === "amber"
                              ? "bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30"
                              : "bg-white/10 text-[#A8A8A8] border border-white/20"
                        }`}
                      >
                        <span className='w-1.5 h-1.5 rounded-full bg-current' />
                        {status.label}
                      </span>
                    </div>
                  </div>

                  {/* Event Info */}
                  <div className='p-5'>
                    <div className='flex items-start gap-3 mb-3'>
                      {event.logoUrl && (
                        <img
                          src={event.logoUrl}
                          alt=''
                          className='w-10 h-10 rounded-lg object-cover border border-[#2E2E2E]'
                        />
                      )}
                      <div className='flex-1 min-w-0'>
                        <h4 className='font-semibold text-[#FAFAFA] mb-1 group-hover:text-[#1A6BFF] transition-colors line-clamp-1'>
                          {event.name}
                        </h4>
                        {event.description && (
                          <p className='text-sm text-[#A8A8A8] line-clamp-2'>
                            {event.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Event Meta */}
                    <div className='flex items-center gap-4 text-xs text-[#6B6B6B] mb-4'>
                      <div className='flex items-center gap-1.5'>
                        <Calendar className='w-3.5 h-3.5' />
                        <span>
                          {new Date(event.votingOpenAt).toLocaleDateString(
                            "fr-FR",
                            {
                              day: "numeric",
                              month: "short",
                            },
                          )}
                        </span>
                      </div>
                      {event.ceremonyAt && (
                        <div className='flex items-center gap-1.5'>
                          <Users className='w-3.5 h-3.5' />
                          <span>
                            Cérémonie:{" "}
                            {new Date(event.ceremonyAt).toLocaleDateString(
                              "fr-FR",
                              {
                                day: "numeric",
                                month: "short",
                              },
                            )}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* CTA Button */}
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
            })}
          </div>
        )}
      </section>

      {/* Trust Section */}
      <section className='border-t border-gray-200 dark:border-[#1E1E1E] bg-gray-50 dark:bg-[#0A0A0A]'>
        <div className='max-w-7xl mx-auto px-6 py-16 text-center'>
          <p className='text-sm font-medium text-gray-500 dark:text-[#6B6B6B] mb-8 uppercase tracking-wider'>
            Ils nous font confiance
          </p>
          <div className='grid grid-cols-2 md:grid-cols-4 gap-8 items-center'>
            {/* Placeholder for partner logos */}
            <div className='h-12 bg-gray-200 dark:bg-[#1E1E1E] rounded opacity-40 hover:opacity-60 transition-opacity' />
            <div className='h-12 bg-gray-200 dark:bg-[#1E1E1E] rounded opacity-40 hover:opacity-60 transition-opacity' />
            <div className='h-12 bg-gray-200 dark:bg-[#1E1E1E] rounded opacity-40 hover:opacity-60 transition-opacity' />
            <div className='h-12 bg-gray-200 dark:bg-[#1E1E1E] rounded opacity-40 hover:opacity-60 transition-opacity' />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className='border-t border-gray-200 dark:border-[#1E1E1E] bg-white dark:bg-[#0A0A0A]'>
        <div className='max-w-7xl mx-auto px-6 py-12'>
          <div className='grid md:grid-cols-4 gap-8 mb-12'>
            {/* Crownd Info */}
            <div className='md:col-span-2'>
              <div className='flex items-center gap-2 mb-4'>
                <Crown className='w-6 h-6 text-[#1A6BFF]' />
                <span className="text-lg font-light tracking-tight font-['Cormorant_Garamond'] text-gray-900 dark:text-[#FAFAFA]">
                  Crow
                  <em className='not-italic font-semibold text-[#1A6BFF]'>
                    nd
                  </em>
                </span>
              </div>
              <p className='text-sm text-gray-600 dark:text-[#6B6B6B] max-w-sm'>
                Plateforme de vote en ligne pour vos événements, awards et
                concours en Afrique de l'Ouest.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className='font-semibold text-sm mb-4 text-gray-900 dark:text-[#FAFAFA]'>
                Liens rapides
              </h4>
              <ul className='space-y-2 text-sm text-gray-600 dark:text-[#6B6B6B]'>
                <li>
                  <Link
                    to='/auth/register'
                    className='hover:text-[#1A6BFF] transition-colors'
                  >
                    Créer un événement
                  </Link>
                </li>
                <li>
                  <a
                    href='#'
                    className='hover:text-[#1A6BFF] transition-colors'
                  >
                    Documentation
                  </a>
                </li>
                <li>
                  <a
                    href='#'
                    className='hover:text-[#1A6BFF] transition-colors'
                  >
                    Tarifs
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className='font-semibold text-sm mb-4 text-gray-900 dark:text-[#FAFAFA]'>
                Contact
              </h4>
              <ul className='space-y-2 text-sm text-gray-600 dark:text-[#6B6B6B]'>
                <li>Bénin: +229 XX XX XX XX</li>
                <li>Togo: +228 XX XX XX XX</li>
                <li>
                  <a
                    href='mailto:contact@crownd.io'
                    className='hover:text-[#1A6BFF] transition-colors'
                  >
                    contact@crownd.io
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className='pt-8 border-t border-gray-200 dark:border-[#1E1E1E] flex flex-col md:flex-row items-center justify-between gap-4'>
            <div className='text-sm text-gray-600 dark:text-[#6B6B6B]'>
              © 2026 Crownd by Smarttco. Tous droits réservés.
            </div>
            <div className='flex items-center gap-6 text-sm text-gray-600 dark:text-[#6B6B6B]'>
              <a href='#' className='hover:text-[#1A6BFF] transition-colors'>
                Confidentialité
              </a>
              <a href='#' className='hover:text-[#1A6BFF] transition-colors'>
                Conditions
              </a>
              <a href='#' className='hover:text-[#1A6BFF] transition-colors'>
                Mentions légales
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
