import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { User, Mail, Lock, ShieldCheck, LogOut } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { LoadingState, ErrorState } from "#/components/states";
import { useOrganizerProfile, useUpdateOrganizerProfile } from "#/services/hook/queries/organizer.service";
import { authClient } from "#/lib/auth-client";
import { notify } from "#/utils/toast/toast";
import moment from "moment";

export const Route = createFileRoute("/_authed/organizer/settings")({
	component: SettingsPage,
});

// ── Schemas ──────────────────────────────────────────────────────────────────

const profileSchema = z.object({
	name: z.string().min(2, "Au moins 2 caractères"),
});

const passwordSchema = z
	.object({
		currentPassword: z.string().min(1, "Mot de passe actuel requis"),
		newPassword: z.string().min(8, "Au moins 8 caractères"),
		confirmPassword: z.string().min(1, "Confirmation requise"),
	})
	.refine((d) => d.newPassword === d.confirmPassword, {
		message: "Les mots de passe ne correspondent pas",
		path: ["confirmPassword"],
	});

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

// ── Page ─────────────────────────────────────────────────────────────────────

function SettingsPage() {
	const { data: profile, isLoading, isError, refetch } = useOrganizerProfile();

	if (isLoading) return <LoadingState />;
	if (isError) return <ErrorState onRetry={refetch} />;

	return (
		<div className="p-6 space-y-8 max-w-2xl mx-auto">
			{/* Header */}
			<div>
				<h1 className="text-2xl font-bold text-content font-sans">Paramètres</h1>
				<p className="text-sm text-content-secondary mt-1">
					Gérez votre profil et la sécurité de votre compte
				</p>
			</div>

			{/* Account info strip */}
			<div className="rounded-xl border border-divider bg-surface p-5 flex items-center gap-4">
				<div className="w-12 h-12 rounded-full bg-crownd-blue-dim border border-crownd-blue-border flex items-center justify-center shrink-0">
					<span className="text-crownd-blue font-bold text-lg">
						{profile!.name.charAt(0).toUpperCase()}
					</span>
				</div>
				<div className="flex-1 min-w-0">
					<p className="font-semibold text-content truncate">{profile!.name}</p>
					<p className="text-sm text-content-subtle truncate">{profile!.email}</p>
				</div>
				<div className="text-right shrink-0">
					<p className="text-xs text-content-subtle">Membre depuis</p>
					<p className="text-sm font-medium text-content">{moment(profile!.createdAt).format("MMM YYYY")}</p>
				</div>
			</div>

			{/* Profile section */}
			<Section icon={User} title="Profil">
				<ProfileForm profile={profile!} />
			</Section>

			{/* Password section */}
			<Section icon={Lock} title="Mot de passe">
				<PasswordForm />
			</Section>

			{/* Account section */}
			<Section icon={ShieldCheck} title="Compte">
				<div className="space-y-4">
					{/* Email (read-only) */}
					<div className="space-y-1.5">
						<label className="text-sm font-medium text-content-secondary flex items-center gap-2">
							<Mail className="w-3.5 h-3.5" />
							Adresse email
						</label>
						<div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-divider bg-surface-alt">
							<span className="text-sm text-content flex-1">{profile!.email}</span>
							{profile!.emailVerified ? (
								<span className="text-xs font-medium text-crownd-green bg-crownd-green-dim px-2 py-0.5 rounded-full">
									Vérifiée
								</span>
							) : (
								<span className="text-xs font-medium text-crownd-amber bg-crownd-amber-dim px-2 py-0.5 rounded-full">
									Non vérifiée
								</span>
							)}
						</div>
						<p className="text-xs text-content-subtle">L'adresse email ne peut pas être modifiée.</p>
					</div>

					{/* Sign out */}
					<div className="pt-2 border-t border-divider">
						<button
							type="button"
							onClick={async () => {
								await authClient.signOut();
								window.location.href = "/auth/login";
							}}
							className="flex items-center gap-2 text-sm font-medium text-crownd-red hover:underline"
						>
							<LogOut className="w-4 h-4" />
							Se déconnecter
						</button>
					</div>
				</div>
			</Section>
		</div>
	);
}

// ── Profile form ──────────────────────────────────────────────────────────────

function ProfileForm({ profile }: { profile: { name: string } }) {
	const updateProfile = useUpdateOrganizerProfile();
	const {
		register,
		handleSubmit,
		formState: { errors, isDirty },
	} = useForm<ProfileForm>({
		resolver: zodResolver(profileSchema),
		defaultValues: { name: profile.name },
	});

	const onSubmit = async (data: ProfileForm) => {
		try {
			await updateProfile.mutateAsync(data);
			notify("Profil mis à jour !");
		} catch {
			notify("Impossible de mettre à jour le profil.", { type: "error" });
		}
	};

	return (
		<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
			<div className="space-y-1.5">
				<label className="text-sm font-medium text-content-secondary">Nom complet</label>
				<input
					{...register("name")}
					className="w-full px-4 py-2.5 rounded-lg border border-divider bg-surface text-sm text-content placeholder:text-content-subtle focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue-border transition-colors"
					placeholder="Votre nom"
				/>
				{errors.name && (
					<p className="text-xs text-crownd-red">{errors.name.message}</p>
				)}
			</div>

			<button
				type="submit"
				disabled={!isDirty || updateProfile.isPending}
				className="px-5 py-2 rounded-sm bg-crownd-blue text-white text-sm font-semibold hover:bg-crownd-blue-light transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
			>
				{updateProfile.isPending ? "Enregistrement..." : "Enregistrer"}
			</button>
		</form>
	);
}

// ── Password form ─────────────────────────────────────────────────────────────

function PasswordForm() {
	const [saving, setSaving] = useState(false);
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });

	const onSubmit = async (data: PasswordForm) => {
		setSaving(true);
		const { error } = await authClient.changePassword({
			currentPassword: data.currentPassword,
			newPassword: data.newPassword,
			revokeOtherSessions: false,
		});
		setSaving(false);
		if (error) {
			notify(error.message ?? "Impossible de changer le mot de passe.", { type: "error" });
		} else {
			notify("Mot de passe mis à jour !");
			reset();
		}
	};

	return (
		<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
			<div className="space-y-1.5">
				<label className="text-sm font-medium text-content-secondary">Mot de passe actuel</label>
				<input
					{...register("currentPassword")}
					type="password"
					className="w-full px-4 py-2.5 rounded-lg border border-divider bg-surface text-sm text-content placeholder:text-content-subtle focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue-border transition-colors"
					placeholder="••••••••"
				/>
				{errors.currentPassword && (
					<p className="text-xs text-crownd-red">{errors.currentPassword.message}</p>
				)}
			</div>

			<div className="space-y-1.5">
				<label className="text-sm font-medium text-content-secondary">Nouveau mot de passe</label>
				<input
					{...register("newPassword")}
					type="password"
					className="w-full px-4 py-2.5 rounded-lg border border-divider bg-surface text-sm text-content placeholder:text-content-subtle focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue-border transition-colors"
					placeholder="••••••••"
				/>
				{errors.newPassword && (
					<p className="text-xs text-crownd-red">{errors.newPassword.message}</p>
				)}
			</div>

			<div className="space-y-1.5">
				<label className="text-sm font-medium text-content-secondary">Confirmer le mot de passe</label>
				<input
					{...register("confirmPassword")}
					type="password"
					className="w-full px-4 py-2.5 rounded-lg border border-divider bg-surface text-sm text-content placeholder:text-content-subtle focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue-border transition-colors"
					placeholder="••••••••"
				/>
				{errors.confirmPassword && (
					<p className="text-xs text-crownd-red">{errors.confirmPassword.message}</p>
				)}
			</div>

			<button
				type="submit"
				disabled={saving}
				className="px-5 py-2 rounded-sm bg-crownd-blue text-white text-sm font-semibold hover:bg-crownd-blue-light transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
			>
				{saving ? "Enregistrement..." : "Changer le mot de passe"}
			</button>
		</form>
	);
}

// ── Section wrapper ───────────────────────────────────────────────────────────

function Section({
	icon: Icon,
	title,
	children,
}: {
	icon: React.ElementType;
	title: string;
	children: React.ReactNode;
}) {
	return (
		<div className="rounded-xl border border-divider bg-surface overflow-hidden">
			<div className="flex items-center gap-2 px-5 py-4 border-b border-divider bg-surface-alt">
				<Icon className="w-4 h-4 text-content-subtle" />
				<h2 className="text-sm font-semibold text-content">{title}</h2>
			</div>
			<div className="p-5">{children}</div>
		</div>
	);
}
