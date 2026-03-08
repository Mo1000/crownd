import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { authClient } from "#/lib/auth-client";
import { notify } from "#/utils/toast/toast";
import Logo from "#/components/ui/Logo";
import { CheckCircle, Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/auth/reset-password")({
	component: ResetPasswordPage,
});

function ResetPasswordPage() {
	const navigate = useNavigate();
	const [password, setPassword] = useState("");
	const [confirm, setConfirm] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [done, setDone] = useState(false);
  const {token}:Record<string, string>=Route.useSearch()


	const { mutate: resetPassword, isPending } = useMutation({
		mutationFn: async () => {
			const result = await authClient.resetPassword({ newPassword: password ,token});
			if (result.error) throw result.error;
			return result.data;
		},
		onSuccess: () => {
			setDone(true);
			setTimeout(() => navigate({ to: "/auth/login" }), 3000);
		},
		onError: () => {
			notify("Lien invalide ou expiré. Veuillez faire une nouvelle demande.", { type: "error" });
		},
	});

	const onSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (password.length < 8) {
			notify("Le mot de passe doit contenir au moins 8 caractères.", { type: "error" });
			return;
		}
		if (password !== confirm) {
			notify("Les mots de passe ne correspondent pas.", { type: "error" });
			return;
		}
		resetPassword();
	};

	return (
		<div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#0A0A0A] py-12 px-4">
			<div className="w-full max-w-md p-8 bg-gray-50 dark:bg-[#141414] border border-gray-200 dark:border-[#1E1E1E] rounded-lg shadow-lg">
				<div className="mb-8 text-center">
					<Logo />
					<p className="text-sm text-gray-600 dark:text-[#A8A8A8]">
						Définir un nouveau mot de passe
					</p>
				</div>

				{done ? (
					<div className="flex flex-col items-center gap-3 py-6 text-center">
						<div className="w-12 h-12 rounded-full bg-crownd-green-dim flex items-center justify-center">
							<CheckCircle className="w-5 h-5 text-crownd-green" />
						</div>
						<p className="text-sm font-semibold text-content">Mot de passe mis à jour !</p>
						<p className="text-xs text-gray-500 dark:text-[#6B6B6B]">
							Vous allez être redirigé vers la connexion...
						</p>
					</div>
				) : (
					<form onSubmit={onSubmit} className="space-y-5">
						<div>
							<label className="block text-sm font-medium text-gray-900 dark:text-[#FAFAFA] mb-1.5">
								Nouveau mot de passe
							</label>
							<div className="relative">
								<input
									type={showPassword ? "text" : "password"}
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									placeholder="••••••••"
									required
									minLength={8}
									className="w-full pl-3 pr-10 py-2.5 rounded-lg border border-gray-200 dark:border-[#2E2E2E] bg-white dark:bg-[#1E1E1E] text-sm text-gray-900 dark:text-[#FAFAFA] placeholder:text-gray-400 dark:placeholder:text-[#6B6B6B] focus:border-[#1A6BFF] focus:outline-none focus:ring-1 focus:ring-[#1A6BFF]"
								/>
								<button
									type="button"
									onClick={() => setShowPassword(!showPassword)}
									className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-[#A8A8A8] transition-colors"
								>
									{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
								</button>
							</div>
							<p className="mt-1 text-xs text-gray-500 dark:text-[#6B6B6B]">
								Minimum 8 caractères
							</p>
						</div>

						<div>
							<label className="block text-sm font-medium text-gray-900 dark:text-[#FAFAFA] mb-1.5">
								Confirmer le mot de passe
							</label>
							<input
								type={showPassword ? "text" : "password"}
								value={confirm}
								onChange={(e) => setConfirm(e.target.value)}
								placeholder="••••••••"
								required
								className="w-full px-3 py-2.5 rounded-lg border border-gray-200 dark:border-[#2E2E2E] bg-white dark:bg-[#1E1E1E] text-sm text-gray-900 dark:text-[#FAFAFA] placeholder:text-gray-400 dark:placeholder:text-[#6B6B6B] focus:border-[#1A6BFF] focus:outline-none focus:ring-1 focus:ring-[#1A6BFF]"
							/>
						</div>

						<button
							type="submit"
							disabled={isPending}
							className="w-full py-2.5 rounded-lg bg-[#1A6BFF] hover:bg-[#4D8FFF] text-white text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
						>
							{isPending ? "Mise à jour..." : "Réinitialiser le mot de passe"}
						</button>
					</form>
				)}

				<div className="mt-6 text-center">
					<Link
						to="/auth/login"
						className="text-xs text-gray-500 dark:text-[#6B6B6B] hover:text-gray-700 dark:hover:text-[#A8A8A8] transition-colors inline-flex items-center gap-1"
					>
						← Retour à la connexion
					</Link>
				</div>
			</div>
		</div>
	);
}
