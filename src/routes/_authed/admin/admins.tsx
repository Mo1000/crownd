import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
	ShieldCheck,
	Plus,
	RefreshCw,
	Mail,
	CheckCircle,
	XCircle,
	Eye,
	EyeOff,
	Copy,
	Check,
} from "lucide-react";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetDescription,
} from "#/components/ui/sheet";
import { useAdminAdmins, useCreateAdminAccount } from "#/services/hook/queries/admin.service";
import { ErrorState, LoadingState } from "#/components/states";

export const Route = createFileRoute("/_authed/admin/admins")({
	component: AdminsPage,
});

interface CreateAdminForm {
	name: string;
	email: string;
	tempPassword: string;
}

function generatePassword(): string {
	const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$";
	return Array.from(
		{ length: 12 },
		() => chars[Math.floor(Math.random() * chars.length)],
	).join("");
}

function AdminsPage() {
	const [sheetOpen, setSheetOpen] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [copied, setCopied] = useState(false);
	const [successEmail, setSuccessEmail] = useState<string | null>(null);

	const { data: admins, isLoading, error } = useAdminAdmins();
	const { mutate: createAdmin, isPending } = useCreateAdminAccount();

	const {
		register,
		handleSubmit,
		setValue,
		watch,
		reset,
		formState: { errors },
	} = useForm<CreateAdminForm>({
		defaultValues: { tempPassword: generatePassword() },
	})

	const password = watch("tempPassword");

	const copyPassword = () => {
		navigator.clipboard.writeText(password);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	}

	const onSubmit = (values: CreateAdminForm) => {
		createAdmin(values, {
			onSuccess: () => {
				setSuccessEmail(values.email);
				reset({ tempPassword: generatePassword() });
				setSheetOpen(false);
			},
		})
	}

	if (isLoading) return <LoadingState />;
	if (error) return <ErrorState />;

	return (
        <div className="flex flex-col h-full">
            {/* Topbar */}
            <div className="shrink-0 flex items-center justify-between px-4 md:px-7 py-4 border-b border-divider bg-surface">
				<div className="flex flex-col gap-0.5">
					<h1 className="text-sm md:text-base font-bold text-content">
						Administrateurs
					</h1>
					<p className="text-[10px] md:text-[11px] text-content-subtle hidden sm:block">
						Gestion des comptes Super Admin de la plateforme
					</p>
				</div>
				<button
					type="button"
					onClick={() => { setSuccessEmail(null); setSheetOpen(true); }}
					className="flex items-center gap-1.5 px-3 md:px-4 py-2 rounded-lg bg-crownd-purple hover:bg-crownd-purple/90 text-white text-[10px] md:text-xs font-bold transition-colors"
				>
					<Plus className="w-3.5 h-3.5" />
					Créer un admin
				</button>
			</div>
            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 md:p-7 bg-app pb-20 md:pb-7">
				{/* Success banner */}
				{successEmail && (
					<div className="flex items-center gap-3 p-3 mb-4 rounded-lg border border-crownd-green/25 bg-crownd-green-dim">
						<CheckCircle className="w-4 h-4 text-crownd-green shrink-0" />
						<p className="text-xs text-crownd-green flex-1">
							Compte créé et identifiants envoyés à{" "}
							<strong>{successEmail}</strong>
						</p>
						<button
							type="button"
							onClick={() => setSuccessEmail(null)}
							className="text-crownd-green opacity-60 hover:opacity-100"
						>
							<XCircle className="w-4 h-4" />
						</button>
					</div>
				)}

				{/* Admins list */}
				<div className="rounded-[10px] border border-divider bg-surface overflow-hidden shadow-sm">
					<div className="flex items-center justify-between px-5 py-4 border-b border-divider">
						<div className="flex items-center gap-2">
							<ShieldCheck className="w-4 h-4 text-crownd-purple" />
							<span className="text-[13px] font-bold text-content">
								Comptes administrateurs
							</span>
							<span className="text-[10px] text-content-subtle">
								({admins?.length ?? 0})
							</span>
						</div>
					</div>

					{!admins || admins.length === 0 ? (
						<div className="flex flex-col items-center justify-center py-16 gap-3">
							<ShieldCheck className="w-8 h-8 text-content-subtle opacity-40" />
							<p className="text-sm text-content-subtle">Aucun administrateur</p>
						</div>
					) : (
						<div className="divide-y divide-divider">
							{admins.map((admin) => (
								<div
									key={admin.id}
									className="flex items-center justify-between px-5 py-4 hover:bg-surface-elevated transition-colors"
								>
									<div className="flex items-center gap-3">
										{/* Avatar */}
										<div className="w-9 h-9 rounded-full bg-crownd-purple-dim border border-crownd-purple/20 flex items-center justify-center shrink-0">
											<span className="text-[13px] font-bold text-crownd-purple">
												{admin.name.charAt(0).toUpperCase()}
											</span>
										</div>
										<div>
											<div className="text-[13px] font-bold text-content">
												{admin.name}
											</div>
											<div className="flex items-center gap-1.5 mt-0.5">
												<Mail className="w-3 h-3 text-content-subtle" />
												<span className="text-[11px] text-content-subtle">
													{admin.email}
												</span>
											</div>
										</div>
									</div>

									<div className="flex items-center gap-3">
										{/* Email verified badge */}
										<span
											className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
												admin.emailVerified
													? "bg-crownd-green-dim text-crownd-green"
													: "bg-crownd-amber-dim text-crownd-amber"
											}`}
										>
											{admin.emailVerified ? (
												<CheckCircle className="w-3 h-3" />
											) : (
												<RefreshCw className="w-3 h-3" />
											)}
											{admin.emailVerified ? "Vérifié" : "En attente"}
										</span>

										{/* Super Admin badge */}
										<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-crownd-purple-dim border border-crownd-purple/20 text-[10px] font-bold text-crownd-purple">
											<ShieldCheck className="w-3 h-3" />
											Super Admin
										</span>

										<span className="text-[11px] text-content-subtle hidden md:block">
											{admin.createdAt}
										</span>
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			</div>
            {/* Create Admin Sheet */}
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
				<SheetContent className="w-full sm:max-w-md bg-surface border-divider">
					<SheetHeader className="pb-6 border-b border-divider">
						<SheetTitle className="text-base font-bold text-content flex items-center gap-2">
							<ShieldCheck className="w-4 h-4 text-crownd-purple" />
							Créer un administrateur
						</SheetTitle>
						<SheetDescription className="text-[12px] text-content-subtle">
							Le compte sera créé et les identifiants envoyés par email.
						</SheetDescription>
					</SheetHeader>

					<form onSubmit={handleSubmit(onSubmit)} className="pt-6 space-y-5">
						{/* Name */}
						<div>
							<label className="block text-[11px] font-semibold text-content-secondary mb-1.5 uppercase tracking-wide">
								Nom complet
							</label>
							<input
								{...register("name", { required: "Nom requis", minLength: { value: 2, message: "Minimum 2 caractères" } })}
								placeholder="Ex: John Doe"
								className="w-full px-3 py-2.5 rounded-lg border border-divider bg-surface text-sm text-content placeholder:text-content-subtle focus:border-crownd-purple focus:outline-none focus:ring-1 focus:ring-crownd-purple"
							/>
							{errors.name && (
								<p className="text-[11px] text-crownd-red mt-1">{errors.name.message}</p>
							)}
						</div>

						{/* Email */}
						<div>
							<label className="block text-[11px] font-semibold text-content-secondary mb-1.5 uppercase tracking-wide">
								Adresse email
							</label>
							<input
								{...register("email", {
									required: "Email requis",
									pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Email invalide" },
								})}
								type="email"
								placeholder="admin@crownd.io"
								className="w-full px-3 py-2.5 rounded-lg border border-divider bg-surface text-sm text-content placeholder:text-content-subtle focus:border-crownd-purple focus:outline-none focus:ring-1 focus:ring-crownd-purple"
							/>
							{errors.email && (
								<p className="text-[11px] text-crownd-red mt-1">{errors.email.message}</p>
							)}
						</div>

						{/* Temp Password */}
						<div>
							<div className="flex items-center justify-between mb-1.5">
								<label className="text-[11px] font-semibold text-content-secondary uppercase tracking-wide">
									Mot de passe temporaire
								</label>
								<button
									type="button"
									onClick={() => setValue("tempPassword", generatePassword())}
									className="text-[10px] font-semibold text-crownd-purple hover:underline flex items-center gap-1"
								>
									<RefreshCw className="w-3 h-3" />
									Générer
								</button>
							</div>
							<div className="relative">
								<input
									{...register("tempPassword", { required: "Mot de passe requis", minLength: { value: 8, message: "Minimum 8 caractères" } })}
									type={showPassword ? "text" : "password"}
									className="w-full pl-3 pr-20 py-2.5 rounded-lg border border-divider bg-surface text-sm text-content font-mono focus:border-crownd-purple focus:outline-none focus:ring-1 focus:ring-crownd-purple"
								/>
								<div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
									<button
										type="button"
										onClick={copyPassword}
										className="p-1.5 rounded text-content-subtle hover:text-content transition-colors"
										title="Copier"
									>
										{copied ? <Check className="w-3.5 h-3.5 text-crownd-green" /> : <Copy className="w-3.5 h-3.5" />}
									</button>
									<button
										type="button"
										onClick={() => setShowPassword(!showPassword)}
										className="p-1.5 rounded text-content-subtle hover:text-content transition-colors"
									>
										{showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
									</button>
								</div>
							</div>
							{errors.tempPassword && (
								<p className="text-[11px] text-crownd-red mt-1">{errors.tempPassword.message}</p>
							)}
							<p className="text-[11px] text-content-subtle mt-1.5">
								L'admin devra changer ce mot de passe à la première connexion.
							</p>
						</div>

						{/* Info box */}
						<div className="rounded-lg bg-crownd-purple-dim border border-crownd-purple/15 p-3">
							<p className="text-[11px] text-crownd-purple leading-relaxed">
								<strong>Un email sera envoyé</strong> à l'adresse indiquée avec les identifiants d'accès et un lien vers le tableau de bord admin.
							</p>
						</div>

						{/* Submit */}
						<div className="flex gap-3 pt-2">
							<button
								type="button"
								onClick={() => setSheetOpen(false)}
								className="flex-1 px-4 py-2.5 rounded-lg border border-divider text-content text-sm font-semibold hover:bg-surface-elevated transition-colors"
							>
								Annuler
							</button>
							<button
								type="submit"
								disabled={isPending}
								className="flex-1 px-4 py-2.5 rounded-lg bg-crownd-purple hover:bg-crownd-purple/90 text-white text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
							>
								{isPending ? (
									<>
										<RefreshCw className="w-3.5 h-3.5 animate-spin" />
										Création...
									</>
								) : (
									<>
										<ShieldCheck className="w-3.5 h-3.5" />
										Créer & Envoyer
									</>
								)}
							</button>
						</div>
					</form>
				</SheetContent>
			</Sheet>
        </div>
    )
}
