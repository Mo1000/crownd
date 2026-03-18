import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { X } from "lucide-react";
import { notify } from "#/utils/toast/toast";
import { useUpdateEvent } from "#/services/hook/queries/organizer.service";

const schema = z.object({
	name: z.string().min(2, "Au moins 2 caractères"),
	description: z.string().optional(),
	slug: z
		.string()
		.min(2, "Au moins 2 caractères")
		.regex(/^[a-z0-9-]+$/, "Lettres minuscules, chiffres et tirets uniquement"),
	votingOpenAt: z.string().min(1, "Date requise"),
	votingCloseAt: z.string().min(1, "Date requise"),
	ceremonyAt: z.string().optional(),
	allowPublicResults: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface EditEventSheetProps {
	open: boolean;
	onClose: () => void;
	event: {
		id: string;
		name: string;
		slug: string;
		votingOpenAt?: string;
		votingCloseAt?: string;
		ceremonyAt?: string;
		allowPublicResults?: boolean;
		description?: string;
	};
}

function toDateInput(value?: string | Date): string {
	if (!value) return "";
	return new Date(value).toISOString().slice(0, 10);
}

export function EditEventSheet({ open, onClose, event }: EditEventSheetProps) {
	const updateEvent = useUpdateEvent(event.id);

	const {
		register,
		handleSubmit,
		reset,
		watch,
		setValue,
		formState: { errors, isDirty },
	} = useForm<FormValues>({
		resolver: zodResolver(schema),
		defaultValues: {
			name: event.name,
			description: event.description ?? "",
			slug: event.slug,
			votingOpenAt: toDateInput(event.votingOpenAt),
			votingCloseAt: toDateInput(event.votingCloseAt),
			ceremonyAt: toDateInput(event.ceremonyAt),
			allowPublicResults: event.allowPublicResults ?? false,
		},
	});

	// Sync form when event data changes
	useEffect(() => {
		reset({
			name: event.name,
			description: event.description ?? "",
			slug: event.slug,
			votingOpenAt: toDateInput(event.votingOpenAt),
			votingCloseAt: toDateInput(event.votingCloseAt),
			ceremonyAt: toDateInput(event.ceremonyAt),
			allowPublicResults: event.allowPublicResults ?? false,
		});
	}, [event.id]);

	const name = watch("name");
	const allowPublicResults = watch("allowPublicResults");

	const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const val = e.target.value;
		setValue("name", val, { shouldDirty: true });
		setValue(
			"slug",
			val
				.toLowerCase()
				.normalize("NFD")
				.replace(/[\u0300-\u036f]/g, "")
				.replace(/[^a-z0-9]+/g, "-")
				.replace(/(^-|-$)/g, ""),
			{ shouldDirty: true },
		);
	};

	const onSubmit = async (values: FormValues) => {
		try {
			await updateEvent.mutateAsync({ eventId: event.id, ...values });
			notify("Événement mis à jour !");
			onClose();
		} catch (err: any) {
			notify(err?.message ?? "Une erreur est survenue.", { type: "error" });
		}
	};

	if (!open) return null;

	return (
		<>
			{/* Backdrop */}
			<div
				className="fixed inset-0 bg-black/40 z-40"
				onClick={onClose}
			/>

			{/* Sheet */}
			<div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-surface border-l border-divider flex flex-col shadow-2xl">
				{/* Header */}
				<div className="flex items-center justify-between px-5 py-4 border-b border-divider shrink-0">
					<div>
						<h2 className="text-sm font-bold text-content">Modifier l'événement</h2>
						<p className="text-xs text-content-secondary mt-0.5">{event.name}</p>
					</div>
					<button
						type="button"
						onClick={onClose}
						className="p-1.5 rounded-lg hover:bg-hover transition-colors text-content-subtle"
					>
						<X className="w-4 h-4" />
					</button>
				</div>

				{/* Form */}
				<form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto">
					<div className="px-5 py-5 space-y-5">
						{/* Name */}
						<div className="space-y-1.5">
							<label className="text-sm font-medium text-content-secondary">
								Nom <span className="text-crownd-red">*</span>
							</label>
							<input
								{...register("name")}
								onChange={handleNameChange}
								className="w-full px-3.5 py-2.5 rounded-lg border border-divider bg-surface-alt text-sm text-content placeholder:text-content-subtle focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue-border transition-colors"
								placeholder="Nom de l'événement"
							/>
							{errors.name && <p className="text-xs text-crownd-red">{errors.name.message}</p>}
						</div>

						{/* Description */}
						<div className="space-y-1.5">
							<label className="text-sm font-medium text-content-secondary">Description</label>
							<textarea
								{...register("description")}
								rows={3}
								className="w-full px-3.5 py-2.5 rounded-lg border border-divider bg-surface-alt text-sm text-content placeholder:text-content-subtle focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue-border transition-colors resize-none"
								placeholder="Description de l'événement..."
							/>
						</div>

						{/* Slug */}
						<div className="space-y-1.5">
							<label className="text-sm font-medium text-content-secondary">URL</label>
							<div className="flex items-center rounded-lg border border-divider bg-surface-alt overflow-hidden">
								<span className="px-3 text-sm text-content-subtle whitespace-nowrap border-r border-divider py-2.5">
									crownd.io/
								</span>
								<input
									{...register("slug")}
									className="flex-1 px-3 py-2.5 bg-transparent text-sm text-content placeholder:text-content-subtle focus:outline-none"
									placeholder="mon-evenement"
								/>
							</div>
							{errors.slug && <p className="text-xs text-crownd-red">{errors.slug.message}</p>}
						</div>

						{/* Dates */}
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div className="space-y-1.5">
								<label className="text-sm font-medium text-content-secondary">
									Ouverture <span className="text-crownd-red">*</span>
								</label>
								<input
									{...register("votingOpenAt")}
									type="date"
									className="w-full px-3.5 py-2.5 rounded-lg border border-divider bg-surface-alt text-sm text-content focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue-border transition-colors"
								/>
								{errors.votingOpenAt && <p className="text-xs text-crownd-red">{errors.votingOpenAt.message}</p>}
							</div>
							<div className="space-y-1.5">
								<label className="text-sm font-medium text-content-secondary">
									Clôture <span className="text-crownd-red">*</span>
								</label>
								<input
									{...register("votingCloseAt")}
									type="date"
									className="w-full px-3.5 py-2.5 rounded-lg border border-divider bg-surface-alt text-sm text-content focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue-border transition-colors"
								/>
								{errors.votingCloseAt && <p className="text-xs text-crownd-red">{errors.votingCloseAt.message}</p>}
							</div>
						</div>

						<div className="space-y-1.5">
							<label className="text-sm font-medium text-content-secondary">Date de cérémonie</label>
							<input
								{...register("ceremonyAt")}
								type="date"
								className="w-full px-3.5 py-2.5 rounded-lg border border-divider bg-surface-alt text-sm text-content focus:outline-none focus:border-crownd-blue focus:ring-1 focus:ring-crownd-blue-border transition-colors"
							/>
						</div>

						{/* Public results toggle */}
						<div className="flex items-center justify-between py-3.5 px-4 rounded-lg border border-divider bg-surface-alt">
							<div>
								<p className="text-sm font-semibold text-content">Résultats publics</p>
								<p className="text-xs text-content-secondary mt-0.5">
									Afficher le classement en temps réel
								</p>
							</div>
							<button
								type="button"
								onClick={() => setValue("allowPublicResults", !allowPublicResults, { shouldDirty: true })}
								className={`w-10 h-[22px] rounded-full relative transition-colors shrink-0 ${
									allowPublicResults ? "bg-crownd-blue" : "bg-surface-elevated"
								}`}
							>
								<div
									className={`absolute top-0.5 w-[18px] h-[18px] rounded-full bg-white transition-all shadow-sm ${
										allowPublicResults ? "left-[20px]" : "left-0.5"
									}`}
								/>
							</button>
						</div>
					</div>

					{/* Footer */}
					<div className="px-5 py-4 border-t border-divider bg-surface shrink-0 flex items-center justify-between gap-3">
						<button
							type="button"
							onClick={onClose}
							className="px-4 py-2 rounded-lg border border-divider text-sm font-semibold text-content hover:bg-surface-alt transition-colors"
						>
							Annuler
						</button>
						<button
							type="submit"
							disabled={!isDirty || updateEvent.isPending}
							className="px-5 py-2 rounded-lg bg-crownd-blue text-white text-sm font-semibold hover:bg-crownd-blue-light transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
						>
							{updateEvent.isPending ? "Enregistrement…" : "Enregistrer"}
						</button>
					</div>
				</form>
			</div>
		</>
	);
}
