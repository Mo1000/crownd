import { createFileRoute, redirect } from "@tanstack/react-router";
import { authClient } from "#/lib/auth-client";
import { UserRole } from "#/enums/user.enum";
import { useLogout } from "#/services/hook/mutates/auth.service";
import { Button } from "#/ui/inputs/Button";

export const Route = createFileRoute("/dashboard")({
	beforeLoad: async ({ context: _context }) => {
		const session = await authClient.getSession();

		if (!session) {
			throw redirect({
				to: "/auth/login",
				search: { redirect: "/dashboard" },
			});
		}

		const user = session.data?.user;

		if (!user) {
			throw redirect({ to: "/auth/login" });
		}
		if (user.role !== UserRole.ORGANIZER) {
			throw redirect({ to: "/" });
		}

		// if (!user.isActive) {
		// 	throw redirect({ to: "/account-suspended" });
		// }

		return { user };
	},
	loader: async ({ context }) => {
		return { user: context.user };
	},
	component: OrganizerDashboard,
});

function OrganizerDashboard() {
	const { user } = Route.useLoaderData();
	const logout = useLogout();

	return (
		<div className="min-h-screen bg-white dark:bg-[#0A0A0A]">
			{/* Header */}
			<header className="border-b border-gray-200 dark:border-[#1E1E1E] bg-gray-50 dark:bg-[#141414]">
				<div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
					<div>
						<h1 className="text-2xl font-light tracking-tight font-['Cormorant_Garamond'] text-gray-900 dark:text-[#FAFAFA]">
							Crow
							<em className="not-italic font-semibold text-[#1A6BFF]">nd</em>
						</h1>
					</div>
					<div className="flex items-center gap-4">
						<div className="text-right">
							<p className="text-sm font-medium text-gray-900 dark:text-[#FAFAFA]">
								{user.name}
							</p>
							<p className="text-xs text-gray-500 dark:text-[#6B6B6B]">
								{user.email}
							</p>
						</div>
						<Button
							variant="outlined"
							isLoading={logout.isPending}
							type="button"
							onClick={() => {
								logout.mutate();
							}}
							className="px-4 py-2 text-sm"
						>
							Déconnexion
						</Button>
					</div>
				</div>
			</header>

			{/* Main content */}
			<main className="max-w-7xl mx-auto px-6 py-8">
				{/* Credit balance banner */}
				<div className="mb-8 p-6 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg">
					<div className="flex items-center justify-between">
						<div>
							<p className="text-sm text-gray-600 dark:text-[#A8A8A8] mb-1">
								Solde de crédits
							</p>
							<p className="text-3xl font-semibold text-gray-900 dark:text-[#FAFAFA]">
								{user.creditBalance}
							</p>
						</div>
						<Button type="button" variant="filled" className="px-6 py-2.5">
							Recharger
						</Button>
					</div>
					{(user?.creditBalance ?? 0) < 15 && (
						<div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded text-sm text-amber-500">
							⚠️ Votre solde est faible. Rechargez pour créer de nouveaux
							événements.
						</div>
					)}
				</div>

				{/* Welcome section */}
				<div className="mb-8">
					<h2 className="text-2xl font-semibold text-gray-900 dark:text-[#FAFAFA] mb-2">
						Bienvenue, {user.name}
					</h2>
					<p className="text-gray-600 dark:text-[#A8A8A8]">
						Gérez vos événements de vote et suivez les résultats en temps réel.
					</p>
				</div>

				{/* Quick stats */}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
					<div className="p-6 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg">
						<p className="text-sm text-gray-600 dark:text-[#A8A8A8] mb-1">
							Événements actifs
						</p>
						<p className="text-3xl font-semibold text-gray-900 dark:text-[#FAFAFA]">
							0
						</p>
					</div>
					<div className="p-6 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg">
						<p className="text-sm text-gray-600 dark:text-[#A8A8A8] mb-1">
							Total votes
						</p>
						<p className="text-3xl font-semibold text-gray-900 dark:text-[#FAFAFA]">
							0
						</p>
					</div>
					<div className="p-6 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg">
						<p className="text-sm text-gray-600 dark:text-[#A8A8A8] mb-1">
							Revenus
						</p>
						<p className="text-3xl font-semibold text-[#22C55E]">0 FCFA</p>
					</div>
				</div>

				{/* Create event CTA */}
				<div className="p-8 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg text-center">
					<h3 className="text-xl font-semibold text-gray-900 dark:text-[#FAFAFA] mb-2">
						Créez votre premier événement
					</h3>
					<p className="text-gray-600 dark:text-[#A8A8A8] mb-6">
						Configurez vos catégories, ajoutez vos nominés et lancez votre vote
						en quelques minutes.
					</p>
					<Button type="button" variant="filled" className="px-8 py-3">
						Créer un événement
					</Button>
				</div>
			</main>
		</div>
	);
}
