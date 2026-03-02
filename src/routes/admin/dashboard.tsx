import { createFileRoute, redirect } from "@tanstack/react-router";
import { authClient } from "#/lib/auth-client";
import { UserRole } from "#/enums/user.enum";

export const Route = createFileRoute("/admin/dashboard")({
  beforeLoad: async ({ context: _context }) => {
    const session = await authClient.getSession();

    if (!session) {
      throw redirect({
        to: "/auth/login",
        search: { redirect: "/admin/dashboard" },
      });
    }

    const user = session.data?.user;
    if (!user) {
      throw redirect({ to: "/auth/login" });
    }

    if (user.role !== UserRole.ADMIN) {
      throw redirect({ to: "/" });
    }

    return { user };
  },
  loader: async ({ context }) => {
    return { user: context.user };
  },
  component: AdminDashboard,
});

function AdminDashboard() {
  const { user } = Route.useLoaderData();

  return (
    <div className='min-h-screen bg-[#0A0A0A]'>
      {/* Header */}
      <header className='border-b border-[#1E1E1E] bg-[#141414]'>
        <div className='max-w-7xl mx-auto px-6 py-4 flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            <h1 className="text-2xl font-light tracking-tight font-['Cormorant_Garamond']">
              Crow
              <em className='not-italic font-semibold text-[#1A6BFF]'>nd</em>
            </h1>
            <span className='px-3 py-1 bg-purple-500/10 text-purple-500 border border-purple-500/25 text-xs font-medium rounded-sm'>
              ⚡ Super Admin
            </span>
          </div>
          <div className='flex items-center gap-4'>
            <div className='text-right'>
              <p className='text-sm font-medium text-[#FAFAFA]'>{user.name}</p>
              <p className='text-xs text-[#6B6B6B]'>{user.email}</p>
            </div>
            <button
              type='button'
              onClick={() => authClient.signOut()}
              className='px-4 py-2 text-sm border border-[#2E2E2E] text-[#FAFAFA] rounded-sm hover:bg-[#1E1E1E] transition-colors'
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className='max-w-7xl mx-auto px-6 py-8'>
        {/* Welcome section */}
        <div className='mb-8'>
          <h2 className='text-2xl font-semibold text-[#FAFAFA] mb-2'>
            Tableau de bord Super Admin
          </h2>
          <p className='text-[#A8A8A8]'>
            Vue d'ensemble complète de la plateforme Crownd
          </p>
        </div>

        {/* Platform stats */}
        <div className='grid grid-cols-1 md:grid-cols-4 gap-6 mb-8'>
          <div className='p-6 bg-[#141414] border border-[#1E1E1E] rounded-lg'>
            <p className='text-sm text-[#A8A8A8] mb-1'>Organisateurs</p>
            <p className='text-3xl font-semibold text-[#FAFAFA]'>0</p>
            <p className='text-xs text-[#22C55E] mt-2'>↑ Actifs</p>
          </div>
          <div className='p-6 bg-[#141414] border border-[#1E1E1E] rounded-lg'>
            <p className='text-sm text-[#A8A8A8] mb-1'>Événements totaux</p>
            <p className='text-3xl font-semibold text-[#FAFAFA]'>0</p>
            <p className='text-xs text-[#1A6BFF] mt-2'>● Live</p>
          </div>
          <div className='p-6 bg-[#141414] border border-[#1E1E1E] rounded-lg'>
            <p className='text-sm text-[#A8A8A8] mb-1'>Votes totaux</p>
            <p className='text-3xl font-semibold text-[#FAFAFA]'>0</p>
            <p className='text-xs text-[#6B6B6B] mt-2'>Toute plateforme</p>
          </div>
          <div className='p-6 bg-[#141414] border border-[#1E1E1E] rounded-lg'>
            <p className='text-sm text-[#A8A8A8] mb-1'>Revenus Crownd</p>
            <p className='text-3xl font-semibold text-[#22C55E]'>0 FCFA</p>
            <p className='text-xs text-[#6B6B6B] mt-2'>Commissions + Crédits</p>
          </div>
        </div>

        {/* Quick actions */}
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <div className='p-6 bg-[#141414] border border-[#1E1E1E] rounded-lg'>
            <h3 className='text-lg font-semibold text-[#FAFAFA] mb-4'>
              Gestion des organisateurs
            </h3>
            <p className='text-sm text-[#A8A8A8] mb-4'>
              Voir, activer ou suspendre les comptes organisateurs
            </p>
            <button
              type='button'
              className='px-4 py-2 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5'
            >
              Gérer les organisateurs
            </button>
          </div>

          <div className='p-6 bg-[#141414] border border-[#1E1E1E] rounded-lg'>
            <h3 className='text-lg font-semibold text-[#FAFAFA] mb-4'>
              Configuration des crédits
            </h3>
            <p className='text-sm text-[#A8A8A8] mb-4'>
              Configurer les prix des packs et le taux de commission
            </p>
            <button
              type='button'
              className='px-4 py-2 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5'
            >
              Configurer
            </button>
          </div>

          <div className='p-6 bg-[#141414] border border-[#1E1E1E] rounded-lg'>
            <h3 className='text-lg font-semibold text-[#FAFAFA] mb-4'>
              Tous les événements
            </h3>
            <p className='text-sm text-[#A8A8A8] mb-4'>
              Vue complète de tous les événements sur la plateforme
            </p>
            <button
              type='button'
              className='px-4 py-2 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5'
            >
              Voir les événements
            </button>
          </div>

          <div className='p-6 bg-[#141414] border border-[#1E1E1E] rounded-lg'>
            <h3 className='text-lg font-semibold text-[#FAFAFA] mb-4'>
              Rapports et analytics
            </h3>
            <p className='text-sm text-[#A8A8A8] mb-4'>
              Exporter les données de transactions et revenus
            </p>
            <button
              type='button'
              className='px-4 py-2 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5'
            >
              Exporter
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
