import { createFileRoute } from "@tanstack/react-router";
import { UserX, Mail, LogOut } from "lucide-react";
import { Button } from "#/ui/inputs/Button";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/account-suspended")({
	component: AccountSuspendedPage,
});

function AccountSuspendedPage() {
	const handleLogout = async () => {
		await authClient.signOut();
		window.location.href = "/";
	};

	return (
		<div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#0A0A0A] px-4">
			<div className="text-center max-w-md">
				{/* Icon */}
				<div className="mb-8">
					<div className="relative">
						<div className="w-24 h-24 mx-auto bg-[#F59E0B]/10 rounded-full flex items-center justify-center">
							<UserX className="w-12 h-12 text-[#F59E0B]" />
						</div>
					</div>
				</div>

				{/* Status Badge */}
				<div className="mb-4">
					<span className="inline-block px-4 py-1.5 bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20 rounded-full text-sm font-medium">
						Compte suspendu
					</span>
				</div>

				{/* Title */}
				<h1 className="text-3xl font-light tracking-tight font-['Cormorant_Garamond'] text-gray-900 dark:text-[#FAFAFA] mb-3">
					Votre compte a été suspendu
				</h1>

				{/* Message */}
				<p className="text-gray-600 dark:text-[#A8A8A8] mb-8 leading-relaxed">
					Votre compte organisateur a été temporairement désactivé. Pour plus
					d'informations ou pour réactiver votre compte, veuillez contacter
					notre équipe.
				</p>

				{/* Info Box */}
				<div className="mb-8 p-4 bg-[#F59E0B]/5 border border-[#F59E0B]/20 rounded-lg text-left">
					<h3 className="text-sm font-semibold text-gray-900 dark:text-[#FAFAFA] mb-2">
						Raisons possibles :
					</h3>
					<ul className="text-sm text-gray-600 dark:text-[#A8A8A8] space-y-1">
						<li>• Violation des conditions d'utilisation</li>
						<li>• Activité suspecte détectée</li>
						<li>• Impayés ou problèmes de facturation</li>
						<li>• Demande de vérification en cours</li>
					</ul>
				</div>

				{/* Action Buttons */}
				<div className="flex flex-col gap-3 mb-8">
					<a
						href="mailto:contact@crownd.io?subject=Compte%20Suspendu%20-%20Demande%20de%20Réactivation"
						className="w-full"
					>
						<Button type="button" variant="filled" className="w-full">
							<Mail className="w-4 h-4" />
							Contacter le support
						</Button>
					</a>

					<Button
						type="button"
						onClick={handleLogout}
						variant="outlined"
						className="w-full"
					>
						<LogOut className="w-4 h-4" />
						Se déconnecter
					</Button>
				</div>

				{/* Help Text */}
				<div className="pt-8 border-t border-gray-200 dark:border-[#1E1E1E]">
					<p className="text-sm text-gray-500 dark:text-[#6B6B6B]">
						Temps de réponse moyen : <strong>24-48 heures</strong>
					</p>
					<p className="text-xs text-gray-400 dark:text-[#6B6B6B] mt-2">
						Email: contact@crownd.io
					</p>
				</div>
			</div>
		</div>
	);
}
