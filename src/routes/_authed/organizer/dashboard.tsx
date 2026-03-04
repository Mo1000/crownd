import { createFileRoute } from "@tanstack/react-router";
import { Button } from "#/ui/inputs/Button";
import { hasPermission } from "#/utils/auth";
import { UserRole } from "#/enums/user.enum";
import { redirect } from "@tanstack/react-router";
import { KpiGrid } from "#/components/dashboard/KpiGrid";
import { VotesChart } from "#/components/dashboard/VotesChart";
import { RevenuePanel } from "#/components/dashboard/RevenuePanel";
import { Leaderboard } from "#/components/dashboard/Leaderboard";
import { CategoriesConfig } from "#/components/dashboard/CategoriesConfig";
import { EventsTable } from "#/components/dashboard/EventsTable";

export const Route = createFileRoute("/_authed/organizer/dashboard")({
  beforeLoad: async ({ context }) => {
    const session = context?.session;

    if (session) {
      if (!hasPermission(session.user.role ?? "", UserRole.ORGANIZER)) {
        throw redirect({ to: "/unauthorized" });
      }
    }
  },

  loader: async ({ context }) => {
    const session = context?.session;

    return { user: session.user };
  },

  component: OrganizerDashboard,
});

function OrganizerDashboard() {
  const { user } = Route.useLoaderData();

  // Mock data - to be replaced with real data later
  const mockKpiData = {
    totalVotes: 12458,
    votesToday: 342,
    revenueNet: 145000,
    activeCategories: 8,
    totalCategories: 10,
    daysRemaining: 12,
    closingDate: "15 mars",
  };

  const mockCategoryVotes = [
    { name: "Artiste", votes: 3200, isHighlighted: true },
    { name: "Album", votes: 2800 },
    { name: "Single", votes: 2100 },
    { name: "Clip", votes: 1900 },
    { name: "DJ", votes: 1400 },
    { name: "Prod", votes: 1058 },
  ];

  const mockRevenueData = {
    totalGross: 180500,
    commissionRate: 10,
    commissionAmount: 18050,
    netAmount: 162450,
    paidVotes: 8420,
    averagePackPrice: 21.4,
  };

  const mockLeaderboard = [
    {
      rank: 1,
      nomineeId: 1,
      nomineeName: "Angélique Kidjo",
      nomineeEmoji: "🎤",
      categoryName: "Artiste de l'année",
      votes: 3245,
      percentage: 28.5,
    },
    {
      rank: 2,
      nomineeId: 2,
      nomineeName: "Davido",
      nomineeEmoji: "🎵",
      categoryName: "Meilleur album",
      votes: 2890,
      percentage: 25.4,
    },
    {
      rank: 3,
      nomineeId: 3,
      nomineeName: "Burna Boy",
      nomineeEmoji: "🔥",
      categoryName: "Single de l'année",
      votes: 2456,
      percentage: 21.6,
    },
    {
      rank: 4,
      nomineeId: 4,
      nomineeName: "Wizkid",
      categoryName: "Clip de l'année",
      votes: 1823,
      percentage: 16.0,
    },
    {
      rank: 5,
      nomineeId: 5,
      nomineeName: "Tems",
      categoryName: "Révélation",
      votes: 982,
      percentage: 8.6,
    },
  ];

  const mockCategories = [
    {
      categoryId: 1,
      name: "Artiste de l'année",
      emoji: "🎤",
      nomineeCount: 12,
      isActive: true,
    },
    {
      categoryId: 2,
      name: "Meilleur album",
      emoji: "💿",
      nomineeCount: 8,
      isActive: true,
    },
    {
      categoryId: 3,
      name: "Single de l'année",
      emoji: "🎵",
      nomineeCount: 15,
      isActive: true,
    },
    {
      categoryId: 4,
      name: "Clip de l'année",
      emoji: "🎬",
      nomineeCount: 10,
      isActive: false,
    },
  ];

  const mockEvents = [
    {
      eventId: 1,
      name: "Benin Music Awards 2026",
      slug: "benin-music-awards-2026",
      status: "active" as const,
      votingOpenAt: new Date("2026-02-01"),
      votingCloseAt: new Date("2026-03-15"),
      totalVotes: 12458,
    },
    {
      eventId: 2,
      name: "Togo Culture Festival",
      slug: "togo-culture-festival",
      status: "draft" as const,
      votingOpenAt: new Date("2026-04-01"),
      votingCloseAt: new Date("2026-05-15"),
      totalVotes: 0,
    },
  ];

  const handleToggleCategory = (categoryId: number, isActive: boolean) => {
    console.log(`Toggle category ${categoryId} to ${isActive}`);
    // TODO: Implement API call
  };

  const handleViewEvent = (eventId: number) => {
    console.log(`View event ${eventId}`);
    // TODO: Navigate to event public page
  };

  const handleEditEvent = (eventId: number) => {
    console.log(`Edit event ${eventId}`);
    // TODO: Navigate to event management page
  };

  const handleViewDetails = () => {
    console.log("View category details");
    // TODO: Navigate to detailed analytics
  };

  return (
    <div className='max-w-7xl mx-auto px-6 py-8'>
        {/* Credit balance banner */}
        <div className='mb-8 p-6 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-gray-600 dark:text-[#A8A8A8] mb-1'>
                Solde de crédits
              </p>
              <p className='text-3xl font-semibold text-gray-900 dark:text-[#FAFAFA]'>
                {user.creditBalance}
              </p>
            </div>
            <Button type='button' variant='filled' className='px-6 py-2.5'>
              Recharger
            </Button>
          </div>
          {(user?.creditBalance ?? 0) < 15 && (
            <div className='mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded text-sm text-amber-500'>
              ⚠️ Votre solde est faible. Rechargez pour créer de nouveaux
              événements.
            </div>
          )}
        </div>

        {/* Welcome section */}
        <div className='mb-6'>
          <h2 className='text-2xl font-semibold text-gray-900 dark:text-[#FAFAFA] mb-2'>
            Bienvenue, {user.name}
          </h2>
          <p className='text-gray-600 dark:text-[#A8A8A8]'>
            Gérez vos événements de vote et suivez les résultats en temps réel.
          </p>
        </div>

        {/* KPI Grid */}
        <div className='mb-6'>
          <KpiGrid {...mockKpiData} />
        </div>

        {/* Two-column layout */}
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6'>
          {/* Left column (2/3) */}
          <div className='lg:col-span-2 space-y-6'>
            <VotesChart
              categories={mockCategoryVotes}
              onViewDetails={handleViewDetails}
            />
            <Leaderboard items={mockLeaderboard} maxRank={5} />
          </div>

          {/* Right column (1/3) */}
          <div className='space-y-6'>
            <RevenuePanel {...mockRevenueData} />
            <CategoriesConfig
              categories={mockCategories}
              onToggleCategory={handleToggleCategory}
            />
          </div>
        </div>

        {/* Events Table */}
        <div className='mb-6'>
          <EventsTable
            events={mockEvents}
            onViewEvent={handleViewEvent}
            onEditEvent={handleEditEvent}
          />
        </div>
      </div>
  );
}
