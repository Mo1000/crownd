import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";
import { Button } from "#/ui/inputs/Button";

export const Route = createFileRoute("/unauthorized")({
	component: UnauthorizedPage,
});

function UnauthorizedPage() {
	const navigate = useNavigate();

	return (
		<div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#0A0A0A] px-4">
			<div className="text-center max-w-md">
				{/* Icon */}
				<div className="mb-8">
					<div className="relative">
						<div className="w-24 h-24 mx-auto bg-[#EF4444]/10 rounded-full flex items-center justify-center">
							<ShieldAlert className="w-12 h-12 text-[#EF4444]" />
						</div>
					</div>
				</div>

				{/* Error Code */}
				<div className="mb-4">
					<span className="inline-block px-4 py-1.5 bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20 rounded-full text-sm font-medium">
						403 - Accès refusé
					</span>
				</div>

				{/* Title */}
				<h1 className="text-3xl font-light tracking-tight font-['Cormorant_Garamond'] text-gray-900 dark:text-[#FAFAFA] mb-3">
					Accès non autorisé
				</h1>

				{/* Message */}
				<p className="text-gray-600 dark:text-[#A8A8A8] mb-8 leading-relaxed">
					Vous n'avez pas les permissions nécessaires pour accéder à cette page.
					Veuillez vous connecter avec un compte approprié.
				</p>

				{/* Action Buttons */}
				<div className="flex flex-col sm:flex-row items-center justify-center gap-3">
					<Button
						type="button"
						onClick={() => navigate({ to: -1 as any })}
						variant="outlined"
						className="w-full sm:w-auto"
					>
						<ArrowLeft className="w-4 h-4" />
						Retour
					</Button>

					<Link to="/" className="w-full sm:w-auto">
						<Button type="button" variant="filled" className="w-full">
							<Home className="w-4 h-4" />
							Accueil
						</Button>
					</Link>
				</div>

				{/* Help Text */}
				<div className="mt-8 pt-8 border-t border-gray-200 dark:border-[#1E1E1E]">
					<p className="text-sm text-gray-500 dark:text-[#6B6B6B]">
						Besoin d'aide ?{" "}
						<a
							href="mailto:contact@crownd.io"
							className="text-[#1A6BFF] hover:text-[#4D8FFF] transition-colors"
						>
							Contactez le support
						</a>
					</p>
				</div>
			</div>
		</div>
	);
}
