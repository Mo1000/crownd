import { createFileRoute } from "@tanstack/react-router";
import { EventBreadcrumb } from "#/components/organizer/event-detail/EventBreadcrumb";
import { EventHero } from "#/components/organizer/event-detail/EventHero";
import { EventKpiStrip } from "#/components/organizer/event-detail/EventKpiStrip";
import { LeaderboardPanel } from "#/components/organizer/event-detail/LeaderboardPanel";
import { SharePanel } from "#/components/organizer/event-detail/SharePanel";
import { SettingsSummaryPanel } from "#/components/organizer/event-detail/SettingsSummaryPanel";
import { CategoriesPanel } from "#/components/organizer/event-detail/CategoriesPanel";
import type { LeaderboardItem, CategoryWithStats } from "#/types/organizer";

export const Route = createFileRoute(
  "/_authed/organizer/events/details/$eventId",
)({
  component: RouteComponent,
});

// Mock event data - will be replaced with API call
const mockEvent = {
  id: 1,
  name: "Bénin Music Awards 2026",
  emoji: "🎵",
  status: "live" as const,
  slug: "benin-music-awards-2026",
  location: "Cotonou",
  nominees: 18,
  closingDate: "25 mars",
  categories: 5,
  daysRemaining: 12,
  votes: {
    total: 4821,
    todayIncrease: 312,
  },
  revenue: {
    net: 342900,
    trend: "up" as const,
  },
  categoriesActive: 5,
  categoriesTotal: 5,
  settings: {
    paidVotes: true,
    pricePerVote: 100,
    publicResults: true,
    jury: false,
  },
};

const mockLeaderboard: LeaderboardItem[] = [
  {
    rank: 1,
    emoji: "🎤",
    name: "King Zaza",
    category: "Artiste Masculin",
    categoryId: 1,
    votes: 2601,
    percentage: 54,
  },
  {
    rank: 2,
    emoji: "🎵",
    name: "Afro Queen",
    category: "Artiste Féminin",
    categoryId: 2,
    votes: 1248,
    percentage: 26,
  },
  {
    rank: 3,
    emoji: "🎸",
    name: "DJ Loko",
    category: "Artiste Masculin",
    categoryId: 1,
    votes: 874,
    percentage: 18,
  },
  {
    rank: 4,
    emoji: "🎼",
    name: "Startup Cotonou",
    category: "Jeune Entrepreneur",
    categoryId: 4,
    votes: 510,
    percentage: 11,
  },
];

const mockCategories: CategoryWithStats[] = [
  {
    id: 1,
    icon: "🎤",
    name: "Artiste Masculin",
    description: "Meilleur artiste masculin de l'année",
    nominees: 5,
    type: "paid",
    votes: 2601,
    active: true,
    order: 0,
  },
  {
    id: 2,
    icon: "🎵",
    name: "Artiste Féminin",
    description: "Meilleure artiste féminine de l'année",
    nominees: 4,
    type: "paid",
    votes: 1248,
    active: true,
    order: 1,
  },
  {
    id: 3,
    icon: "🎬",
    name: "Réalisateur Clip",
    description: "Meilleur réalisateur de clip vidéo",
    nominees: 3,
    type: "free",
    votes: 340,
    active: true,
    order: 2,
  },
  {
    id: 4,
    icon: "🎼",
    name: "Jeune Entrepreneur",
    description: "Jeune entrepreneur de l'année",
    nominees: 4,
    type: "free",
    votes: 510,
    active: false,
    order: 3,
  },
];

function RouteComponent() {
  const { eventId } = Route.useParams();

  return (
    <div className='h-full flex flex-col'>
      {/* Topbar */}
      <div className='flex items-center justify-between px-6 py-3.5 border-b border-(--border-primary) bg-(--bg-primary) flex-shrink-0'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='text-[15px] font-bold text-(--text-primary)'>
            {mockEvent.name}
          </h1>
          <p className='text-[11px] text-(--text-secondary)'>
            Événement {mockEvent.status} · {mockEvent.daysRemaining} jours
            restants
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <button
            type='button'
            className='px-3.5 py-2 rounded border border-(--border-primary) text-(--text-primary) text-xs font-semibold hover:bg-(--hover-bg) transition-colors'
          >
            Paramètres
          </button>
          <button
            type='button'
            className='px-4 py-2 rounded bg-crownd-blue text-white text-xs font-bold tracking-wide hover:bg-crownd-blue-light transition-colors'
          >
            Voir la page publique →
          </button>
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 overflow-y-auto px-6 py-5 bg-(--bg-app)'>
        {/* Breadcrumb */}
        <EventBreadcrumb eventName={mockEvent.name} status={mockEvent.status} />

        {/* Event Hero */}
        <EventHero event={mockEvent} />

        {/* KPIs */}
        <EventKpiStrip
          votes={mockEvent.votes}
          revenue={mockEvent.revenue}
          categoriesActive={mockEvent.categoriesActive}
          categoriesTotal={mockEvent.categoriesTotal}
          daysRemaining={mockEvent.daysRemaining}
          closingDate={mockEvent.closingDate}
        />

        {/* Main Grid: Leaderboard + Share/Settings */}
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-3.5 mb-3.5'>
          {/* Leaderboard - 2 columns */}
          <div className='lg:col-span-2'>
            <LeaderboardPanel leaderboard={mockLeaderboard} />
          </div>

          {/* Share + Settings - 1 column */}
          <div className='flex flex-col gap-3.5'>
            <SharePanel slug={mockEvent.slug} />
            <SettingsSummaryPanel settings={mockEvent.settings} />
          </div>
        </div>

        {/* Categories */}
        <CategoriesPanel categories={mockCategories} />
      </div>
    </div>
  );
}
