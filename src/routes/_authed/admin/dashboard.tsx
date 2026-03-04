import { createFileRoute, redirect } from "@tanstack/react-router";
import { authClient } from "#/lib/auth-client";
import { Button } from "#/ui/inputs/Button";
import ThemeToggle from "#/components/ThemeToggle";
import { hasPermission } from "#/utils/auth";
import { UserRoleEnum } from "#/enums/user.enum";

export const Route = createFileRoute("/_authed/admin/dashboard")({
  beforeLoad: async ({ context }) => {
    const session = context?.session;

    if (session) {
      if (!hasPermission(session.user.role ?? "", UserRoleEnum.ADMIN)) {
        throw redirect({ to: "/unauthorized" });
      }
    }
  },
  loader: async ({ context }) => {
    const session = context?.session;

    return { user: session.user };
  },
  component: AdminDashboard,
});

function AdminDashboard() {
  const { user } = Route.useLoaderData();

  if (!user) {
    throw redirect({ to: "/auth/login" });
  }

  return (
    <div className='min-h-screen bg-white dark:bg-[#0A0A0A]'>
      {/* Header */}
      <header className='border-b border-gray-200 dark:border-[#1E1E1E] bg-gray-50 dark:bg-[#141414]'>
        <div className='max-w-7xl mx-auto px-6 py-4 flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            <h1 className="text-2xl font-light tracking-tight font-['Cormorant_Garamond'] text-gray-900 dark:text-[#FAFAFA]">
              Crow
              <em className='not-italic font-semibold text-[#1A6BFF]'>nd</em>
            </h1>
            <span className='px-3 py-1 bg-purple-500/10 text-purple-500 border border-purple-500/25 text-xs font-medium rounded-sm'>
              ⚡ Super Admin
            </span>
          </div>
          <div className='flex items-center gap-4'>
            <ThemeToggle variant='circle-blur' start='top-right' />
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
              onClick={() => authClient.signOut()}
              variant='outlined'
              className='px-4 py-2 text-sm'
            >
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className='max-w-7xl mx-auto px-6 py-8'>
        {/* Welcome section */}
        <div className='mb-8'>
          <h2 className='text-2xl font-semibold text-gray-900 dark:text-[#FAFAFA] mb-2'>
            Tableau de bord Super Admin
          </h2>
          <p className='text-gray-600 dark:text-[#A8A8A8]'>
            Vue d'ensemble complète de la plateforme Crownd
          </p>
        </div>

        {/* Platform stats */}
        <div className='grid grid-cols-1 md:grid-cols-4 gap-6 mb-8'>
          <div className='p-6 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg'>
            <p className='text-sm text-gray-600 dark:text-[#A8A8A8] mb-1'>
              Organisateurs
            </p>
            <p className='text-3xl font-semibold text-gray-900 dark:text-[#FAFAFA]'>
              0
            </p>
            <p className='text-xs text-[#22C55E] mt-2'>↑ Actifs</p>
          </div>
          <div className='p-6 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg'>
            <p className='text-sm text-gray-600 dark:text-[#A8A8A8] mb-1'>
              Événements totaux
            </p>
            <p className='text-3xl font-semibold text-gray-900 dark:text-[#FAFAFA]'>
              0
            </p>
            <p className='text-xs text-[#1A6BFF] mt-2'>● Live</p>
          </div>
          <div className='p-6 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg'>
            <p className='text-sm text-gray-600 dark:text-[#A8A8A8] mb-1'>
              Votes totaux
            </p>
            <p className='text-3xl font-semibold text-gray-900 dark:text-[#FAFAFA]'>
              0
            </p>
            <p className='text-xs text-gray-500 dark:text-[#6B6B6B] mt-2'>
              Toute plateforme
            </p>
          </div>
          <div className='p-6 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg'>
            <p className='text-sm text-gray-600 dark:text-[#A8A8A8] mb-1'>
              Revenus Crownd
            </p>
            <p className='text-3xl font-semibold text-[#22C55E]'>0 FCFA</p>
            <p className='text-xs text-gray-500 dark:text-[#6B6B6B] mt-2'>
              Commissions + Crédits
            </p>
          </div>
        </div>

        {/* Quick actions */}
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <div className='p-6 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg'>
            <h3 className='text-lg font-semibold text-gray-900 dark:text-[#FAFAFA] mb-4'>
              Gestion des organisateurs
            </h3>
            <p className='text-sm text-gray-600 dark:text-[#A8A8A8] mb-4'>
              Voir, activer ou suspendre les comptes organisateurs
            </p>
            <Button type='button' variant='filled' className='px-4 py-2'>
              Gérer les organisateurs
            </Button>
          </div>

          <div className='p-6 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg'>
            <h3 className='text-lg font-semibold text-gray-900 dark:text-[#FAFAFA] mb-4'>
              Configuration des crédits
            </h3>
            <p className='text-sm text-gray-600 dark:text-[#A8A8A8] mb-4'>
              Configurer les prix des packs et le taux de commission
            </p>
            <Button type='button' variant='filled' className='px-4 py-2'>
              Configurer
            </Button>
          </div>

          <div className='p-6 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg'>
            <h3 className='text-lg font-semibold text-gray-900 dark:text-[#FAFAFA] mb-4'>
              Tous les événements
            </h3>
            <p className='text-sm text-gray-600 dark:text-[#A8A8A8] mb-4'>
              Vue complète de tous les événements sur la plateforme
            </p>
            <Button type='button' variant='filled' className='px-4 py-2'>
              Voir les événements
            </Button>
          </div>

          <div className='p-6 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg'>
            <h3 className='text-lg font-semibold text-gray-900 dark:text-[#FAFAFA] mb-4'>
              Rapports et analytics
            </h3>
            <p className='text-sm text-gray-600 dark:text-[#A8A8A8] mb-4'>
              Exporter les données de transactions et revenus
            </p>
            <Button type='button' variant='filled' className='px-4 py-2'>
              Exporter
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
