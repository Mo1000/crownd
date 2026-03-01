import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { authClient } from "#/lib/auth-client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "#/utils/form/validator/auth.validator";
import type { IRegisterFormValues } from "#/interfaces/auth";
import ErrorMessageField from "#/components/ErrorMessageField";
import { useRegister } from "#/services/hook/mutates/auth.service";
import { Crown } from "lucide-react";
import { PasswordInput } from "#/components/ui/PasswordInput";

export const Route = createFileRoute("/auth/register")({
	beforeLoad: async ({ context: _context }) => {
		const session = await authClient.getSession();

		if (session.data?.session) {
			throw redirect({ to: "/dashboard" });
		}
	},
	component: RegisterPage,
});

function RegisterPage() {
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<IRegisterFormValues>({
		resolver: zodResolver(registerSchema),
		defaultValues: {
			name: "",
			email: "",
			password: "",
			confirmPassword: "",
		},
	});

	const registerMutate = useRegister();
	const onSubmit = async (data: IRegisterFormValues) => {
		registerMutate.register(data);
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
					<p className="text-sm text-[#A8A8A8]">
						Créez votre compte organisateur
					</p>
				</div>

				{/* Register form */}
				<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
					<div>
						<label
							htmlFor="name"
							className="block text-sm font-medium text-[#FAFAFA] mb-1.5"
						>
							Nom complet
						</label>
						<input
							type="text"
							id="name"
							{...register("name")}
							autoComplete="name"
							className="w-full px-4 py-2.5 bg-[#1E1E1E] border border-[#2E2E2E] rounded-sm text-[#FAFAFA] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors"
							placeholder="John Doe"
						/>
						<ErrorMessageField error={errors.name} />
					</div>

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
						<label
							htmlFor="password"
							className="block text-sm font-medium text-[#FAFAFA] mb-1.5"
						>
							Mot de passe
						</label>
						<PasswordInput
							id="password"
							{...register("password")}
							autoComplete="new-password"
							placeholder="••••••••"
							error={!!errors.password}
						/>
						<p className="mt-1 text-xs text-[#6B6B6B]">Minimum 8 caractères</p>
						<ErrorMessageField error={errors.password} />
					</div>

					<div>
						<label
							htmlFor="confirmPassword"
							className="block text-sm font-medium text-[#FAFAFA] mb-1.5"
						>
							Confirmer le mot de passe
						</label>
						<PasswordInput
							id="confirmPassword"
							{...register("confirmPassword")}
							autoComplete="new-password"
							placeholder="••••••••"
							error={!!errors.confirmPassword}
						/>
						<ErrorMessageField error={errors.confirmPassword} />
					</div>

					<button
						type="submit"
						disabled={registerMutate.isLoading}
						className="w-full py-2.5 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 hover:-translate-y-0.5 disabled:hover:translate-y-0"
					>
						{registerMutate.isLoading
							? "Création du compte..."
							: "Créer mon compte"}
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

				{/* Login link */}
				<div className="text-center text-sm">
					<span className="text-[#A8A8A8]">Déjà un compte ? </span>
					<Link
						to="/auth/login"
						className="text-[#1A6BFF] hover:text-[#4D8FFF] font-medium transition-colors"
					>
						Se connecter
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
