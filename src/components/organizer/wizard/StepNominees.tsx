import { Button } from "#/components/ui/button";
import { Label } from "#/components/ui/label";
import { useFormContext, useFieldArray } from "react-hook-form";
import { Plus, Trash2, Upload, User } from "lucide-react";
import InputField from "#/ui/inputs/InputField";
import Textarea from "#/ui/inputs/Textarea";
import type { WizardStepProps, EventFormData } from "#/types/organizer";
import { useRef, useState } from "react";
import { uploadFileToCloudinary } from "#/services/api/upload/upload.api";
import { notify } from "#/utils/toast/toast";

type StepNomineesProps = WizardStepProps;

export function StepNominees({ onNext, onBack }: StepNomineesProps) {
	const { control, watch, trigger, setValue } = useFormContext<EventFormData>();
	const { fields, append, remove } = useFieldArray({
		control,
		name: "step3.nominees",
	});

	const categories = watch("step2.categories");
	const nominees = watch("step3.nominees") || [];
	const [selectedCategory, setSelectedCategory] = useState<string>(
		categories[0]?.id || "",
	);
	const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
	const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});

	const handlePhotoUpload = async (index: number, file: File) => {
		setUploadingIndex(index);
		try {
			const url = await uploadFileToCloudinary(file);
			setValue(`step3.nominees.${index}.photoUrl` as const, url);
		} catch (err: any) {
			notify(err?.message ?? "Erreur lors de l'upload.", { type: "error" });
		} finally {
			setUploadingIndex(null);
		}
	};

	const handleAddNominee = (categoryId: string) => {
		append({
			id: crypto.randomUUID(),
			categoryId,
			name: "",
			bio: "",
			photoUrl: "",
			active: true,
		});
	};

	const getNomineesByCategory = (categoryId: string) => {
		return fields
			.map((field, index) => ({ ...field, index }))
			.filter((_, idx) => {
				const nominee = nominees[idx];
				return nominee && nominee.categoryId === categoryId;
			});
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		// Step 3 is optional, so just proceed even if validation fails
		await trigger("step3.nominees");
		onNext();
	};

	const getName = (index: number, field: string) => {
		return `step3.nominees.${index}.${field}` as const;
	};

	if (categories.length === 0) {
		return (
			<div className="space-y-6">
				<div>
					<h2 className="text-xl font-bold text-(--text-primary) mb-1">
						Nominés
					</h2>
					<p className="text-sm text-(--text-secondary)">
						Ajoutez les nominés pour chaque catégorie
					</p>
				</div>

				<div className="rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-12 shadow-sm text-center">
					<p className="text-(--text-secondary)">
						Aucune catégorie créée. Retournez à l'étape précédente pour ajouter
						des catégories.
					</p>
				</div>

				<div className="flex items-center justify-between pt-4">
					<Button
						type="button"
						onClick={onBack}
						variant="outline"
						className="font-semibold"
					>
						← Retour
					</Button>
				</div>
			</div>
		);
	}

	return (
		<form onSubmit={handleSubmit} className="space-y-6">
			{/* Title */}
			<div>
				<h2 className="text-xl font-bold text-(--text-primary) mb-1">
					Nominés
				</h2>
				<p className="text-sm text-(--text-secondary)">
					Ajoutez les nominés pour chaque catégorie (optionnel - vous pourrez le
					faire plus tard)
				</p>
			</div>

			{/* Category tabs */}
			<div className="flex gap-2 overflow-x-auto pb-2">
				{categories.map((category) => {
					const nomineesCount = getNomineesByCategory(category.id).length;
					return (
						<button
							key={category.id}
							type="button"
							onClick={() => setSelectedCategory(category.id)}
							className={`px-4 py-2 rounded-lg border-2 whitespace-nowrap text-sm font-medium transition-all flex items-center gap-2 ${
								selectedCategory === category.id
									? "border-crownd-blue bg-crownd-blue-dim text-crownd-blue"
									: "border-(--border-primary) text-(--text-secondary) hover:border-(--border-secondary)"
							}`}
						>
							<span>{category.emoji}</span>
							<span>{category.name}</span>
							{nomineesCount > 0 && (
								<span
									className={`px-1.5 py-0.5 rounded text-xs font-bold ${
										selectedCategory === category.id
											? "bg-crownd-blue text-white"
											: "bg-(--bg-tertiary) text-(--text-tertiary)"
									}`}
								>
									{nomineesCount}
								</span>
							)}
						</button>
					);
				})}
			</div>

			{/* Nominees list for selected category */}
			<div className="space-y-4">
				{getNomineesByCategory(selectedCategory).length === 0 ? (
					<div className="rounded-[10px] border border-dashed border-(--border-secondary) bg-(--bg-secondary) p-8 text-center">
						<User className="w-12 h-12 text-(--text-tertiary) mx-auto mb-3" />
						<p className="text-sm text-(--text-secondary) mb-1">
							Aucun nominé pour cette catégorie
						</p>
						<p className="text-xs text-(--text-tertiary)">
							Cliquez sur "Ajouter un nominé" pour commencer
						</p>
					</div>
				) : (
					getNomineesByCategory(selectedCategory).map(({ index }) => {
						const nominee = nominees[index];
						return (
							<div
								key={index}
								className="rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-5 shadow-sm"
							>
								<div className="flex items-start gap-4">
									{/* Photo preview */}
									<div className="flex-shrink-0">
										<div className="w-20 h-20 rounded-lg border-2 border-dashed border-(--border-primary) bg-(--bg-secondary) flex items-center justify-center overflow-hidden">
											{nominee?.photoUrl ? (
												<img
													src={nominee.photoUrl}
													alt={nominee.name}
													className="w-full h-full object-cover"
												/>
											) : uploadingIndex === index ? (
												<div className="w-5 h-5 border-2 border-crownd-blue border-t-transparent rounded-full animate-spin" />
											) : (
												<User className="w-8 h-8 text-(--text-tertiary)" />
											)}
										</div>
										<input
											ref={(el) => { fileInputRefs.current[index] = el; }}
											type="file"
											accept="image/*"
											className="hidden"
											onChange={(e) => {
												const file = e.target.files?.[0];
												if (file) handlePhotoUpload(index, file);
												e.target.value = "";
											}}
										/>
										<button
											type="button"
											disabled={uploadingIndex === index}
											onClick={() => fileInputRefs.current[index]?.click()}
											className="mt-2 w-full text-xs font-semibold text-crownd-blue hover:underline flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
										>
											<Upload className="w-3 h-3" />
											{uploadingIndex === index ? "Upload..." : "Upload"}
										</button>
									</div>

									{/* Form fields */}
									<div className="flex-1 space-y-4">
										<div className="flex items-center justify-between">
											<span className="text-xs font-bold text-(--text-tertiary)">
												Nominé {getNomineesByCategory(selectedCategory).findIndex((n) => n.index === index) + 1}
											</span>
											<button
												type="button"
												onClick={() => remove(index)}
												className="p-1.5 rounded-md hover:bg-(--hover-bg) text-(--text-tertiary) hover:text-crownd-red transition-colors"
											>
												<Trash2 className="w-4 h-4" />
											</button>
										</div>

										{/* Name */}
										<InputField
											name={getName(index, "name")}
											type="text"
											label="Nom du nominé"
											placeholder="Ex: King Zaza"
											isRequired
										/>

										{/* Bio */}
										<div className="space-y-2">
											<Label className="text-sm font-semibold">
												Biographie (optionnel)
											</Label>
											<Textarea
												name={getName(index, "bio")}
												placeholder="Courte description du nominé..."
												rows={3}
												className="resize-none"
											/>
										</div>
									</div>
								</div>
							</div>
						);
					})
				)}
			</div>

			{/* Add nominee button */}
			<button
				type="button"
				onClick={() => handleAddNominee(selectedCategory)}
				className="w-full rounded-[10px] border-2 border-dashed border-(--border-secondary) bg-transparent p-4 flex items-center justify-center gap-2 text-sm font-semibold text-(--text-tertiary) hover:border-crownd-blue-border hover:bg-crownd-blue-dim hover:text-crownd-blue transition-all"
			>
				<Plus className="w-4 h-4" />
				Ajouter un nominé à cette catégorie
			</button>

			{/* Info message */}
			<div className="rounded-lg border border-(--border-primary) bg-(--bg-secondary) p-4">
				<p className="text-xs text-(--text-tertiary)">
					💡 <strong>Astuce :</strong> Cette étape est optionnelle. Vous pouvez
					ajouter les nominés maintenant ou plus tard depuis la page de gestion
					de l'événement.
				</p>
			</div>

			{/* Actions */}
			<div className="flex items-center justify-between pt-4">
				<Button
					type="button"
					onClick={onBack}
					variant="outline"
					className="font-semibold"
				>
					← Retour
				</Button>
				<Button
					type="submit"
					className="bg-crownd-blue hover:bg-crownd-blue-light text-white font-semibold px-6"
				>
					Suivant →
				</Button>
			</div>
		</form>
	);
}
