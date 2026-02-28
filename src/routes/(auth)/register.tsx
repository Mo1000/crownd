import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/(auth)/register")({
	beforeLoad: async ({ context: _context }) => {
		const session = await authClient.getSession();
		if (session) {
			throw redirect({ to: "/dashboard" });
		}
	},
	component: RegisterPage,
});

function RegisterPage() {
	const navigate = useNavigate();
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		password: "",
		confirmPassword: "",
	});
	const [error, setError] = useState("");
	const [isLoading, setIsLoading] = useState(false);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setFormData((prev) => ({
			...prev,
			[e.target.name]: e.target.value,
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError("");

		// Validation
		if (formData.password !== formData.confirmPassword) {
			setError("Les mots de passe ne correspondent pas");
			return;
		}

		if (formData.password.length < 8) {
			setError("Le mot de passe doit contenir au moins 8 caractères");
			return;
		}

		setIsLoading(true);

		try {
			const result = await authClient.signUp.email({
				email: formData.email,
				password: formData.password,
				name: formData.name,
			});

			if (result.error) {
				setError(result.error.message || "Registration failed");
				return;
			}

			// Redirect to dashboard after successful registration
			await navigate({ to: "/dashboard" });
		} catch (err) {
			setError("An unexpected error occurred");
			console.error(err);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="min-h-screen flex items-center justify-center bg-[#0A0A0A] py-12">
			<div className="w-full max-w-md p-8 bg-[#141414] border border-[#1E1E1E] rounded-lg">
				{/* Logo */}
				<div className="mb-8 text-center">
					<h1 className="text-3xl font-light tracking-tight font-['Cormorant_Garamond']">
						Crow<em className="not-italic font-semibold text-[#1A6BFF]">nd</em>
					</h1>
					<p className="mt-2 text-sm text-[#A8A8A8]">
						Créez votre compte organisateur
					</p>
				</div>

				{/* Error message */}
				{error && (
					<div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded text-sm text-red-500">
						{error}
					</div>
				)}

				{/* Register form */}
				<form onSubmit={handleSubmit} className="space-y-4">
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
							name="name"
							value={formData.name}
							onChange={handleChange}
							required
							className="w-full px-4 py-2.5 bg-[#1E1E1E] border border-[#2E2E2E] rounded-sm text-[#FAFAFA] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors"
							placeholder="John Doe"
						/>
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
							name="email"
							value={formData.email}
							onChange={handleChange}
							required
							className="w-full px-4 py-2.5 bg-[#1E1E1E] border border-[#2E2E2E] rounded-sm text-[#FAFAFA] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors"
							placeholder="vous@exemple.com"
						/>
					</div>

					<div>
						<label
							htmlFor="password"
							className="block text-sm font-medium text-[#FAFAFA] mb-1.5"
						>
							Mot de passe
						</label>
						<input
							type="password"
							id="password"
							name="password"
							value={formData.password}
							onChange={handleChange}
							required
							className="w-full px-4 py-2.5 bg-[#1E1E1E] border border-[#2E2E2E] rounded-sm text-[#FAFAFA] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors"
							placeholder="••••••••"
						/>
						<p className="mt-1 text-xs text-[#6B6B6B]">Minimum 8 caractères</p>
					</div>

					<div>
						<label
							htmlFor="confirmPassword"
							className="block text-sm font-medium text-[#FAFAFA] mb-1.5"
						>
							Confirmer le mot de passe
						</label>
						<input
							type="password"
							id="confirmPassword"
							name="confirmPassword"
							value={formData.confirmPassword}
							onChange={handleChange}
							required
							className="w-full px-4 py-2.5 bg-[#1E1E1E] border border-[#2E2E2E] rounded-sm text-[#FAFAFA] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors"
							placeholder="••••••••"
						/>
					</div>

					<button
						type="submit"
						disabled={isLoading}
						className="w-full py-2.5 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 hover:-translate-y-0.5"
					>
						{isLoading ? "Création du compte..." : "Créer mon compte"}
					</button>
				</form>

				{/* Login link */}
				<div className="mt-6 text-center text-sm">
					<span className="text-[#A8A8A8]">Déjà un compte ? </span>
					<a
						href="/login"
						className="text-[#1A6BFF] hover:text-[#4D8FFF] font-medium transition-colors"
					>
						Se connecter
					</a>
				</div>
			</div>
		</div>
	);
}
