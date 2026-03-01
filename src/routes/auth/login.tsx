import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { authClient } from "#/lib/auth-client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "#/utils/form/validator/auth.validator";
import type { ILoginFormValues } from "#/interfaces/auth";
import ErrorMessageField from "#/components/ErrorMessageField";
import { useLogin } from "#/services/hook/mutates/auth.service";
import { Crown } from "lucide-react";
import { PasswordInput } from "#/components/ui/PasswordInput";

export const Route = createFileRoute("/auth/login")({
	beforeLoad: async ({ context: _context }) => {
		const session = await authClient.getSession();

		if (session.data?.session) {
			throw redirect({ to: "/dashboard" });
		}
	},
	component: LoginPage,
});

function LoginPage() {
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<ILoginFormValues>({
		resolver: zodResolver(loginSchema),
		defaultValues: {
			email: "",
			password: "",
		},
	});

	const loginMutate = useLogin();

	const onSubmit = async (data: ILoginFormValues) => {
		loginMutate.login(data);
	};

	return (
		<div className="min-h-screen flex items-center justify-center bg-[#0A0A0A] py-12">
			<div className="w-full max-w-md p-8 bg-[#141414] border border-[#1E1E1E] rounded-lg">
				{/* Logo */}
				<div className="mb-8 text-center">
					<div className="flex items-center justify-center gap-2 mb-3">
						<Crown className="w-8 h-8 text-[#1A6BFF]" />
						<h1 className="text-3xl font-light tracking-tight font-['Cormorant_Garamond']">
							Crow<em className="not-italic font-semibold text-[#1A6BFF]">nd</em>
						</h1>
					</div>
					<p className="text-sm text-[#A8A8A8]">Connectez-vous à votre compte</p>
				</div>

				{/* Login form */}
				<form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
					<div>
						<label
							htmlFor="email"
							className="block text-sm font-medium text-[#FAFAFA] mb-1.5"
						>
							Email
						</label>
						<input
							type="email"
							id="email"
							{...register("email")}
							autoComplete="email"
							className="w-full px-4 py-2.5 bg-[#1E1E1E] border border-[#2E2E2E] rounded-sm text-[#FAFAFA] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors"
							placeholder="vous@exemple.com"
						/>
						<ErrorMessageField error={errors.email} />
					</div>

					<div>
						<div className="flex items-center justify-between mb-1.5">
							<label
								htmlFor="password"
								className="block text-sm font-medium text-[#FAFAFA]"
							>
								Mot de passe
							</label>
							<a
								href="#"
								className="text-xs text-[#1A6BFF] hover:text-[#4D8FFF] transition-colors"
							>
								Mot de passe oublié ?
							</a>
						</div>
						<PasswordInput
							id="password"
							{...register("password")}
							autoComplete="current-password"
							placeholder="••••••••"
							error={!!errors.password}
						/>
						<ErrorMessageField error={errors.password} />
					</div>

					<button
						type="submit"
						disabled={loginMutate.isLoading}
						className="w-full py-2.5 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 hover:-translate-y-0.5 disabled:hover:translate-y-0"
					>
						{loginMutate.isLoading ? "Connexion..." : "Se connecter"}
					</button>
				</form>

				{/* Divider */}
				<div className="relative my-6">
					<div className="absolute inset-0 flex items-center">
						<div className="w-full border-t border-[#2E2E2E]" />
					</div>
					<div className="relative flex justify-center text-xs">
						<span className="bg-[#141414] px-2 text-[#6B6B6B]">ou</span>
					</div>
				</div>

				{/* Register link */}
				<div className="text-center text-sm">
					<span className="text-[#A8A8A8]">Pas encore de compte ? </span>
					<Link
						to="/auth/register"
						className="text-[#1A6BFF] hover:text-[#4D8FFF] font-medium transition-colors"
					>
						Créer un compte
					</Link>
				</div>

				{/* Back to home */}
				<div className="mt-6 text-center">
					<Link
						to="/"
						className="text-xs text-[#6B6B6B] hover:text-[#A8A8A8] transition-colors inline-flex items-center gap-1"
					>
						← Retour à l'accueil
					</Link>
				</div>
			</div>
		</div>
	);
}
