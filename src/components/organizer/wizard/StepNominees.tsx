import { Button } from "#/components/ui/button";
import { useFormContext } from "react-hook-form";
import type { WizardStepProps, EventFormData } from "#/types/organizer";

type StepNomineesProps = WizardStepProps;

export function StepNominees({ onNext, onBack }: StepNomineesProps) {
	const { trigger } = useFormContext<EventFormData>();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		// Step 3 is optional, so just proceed
		await trigger("step3.nominees");
		onNext();
	};

	return (
		<form onSubmit={handleSubmit} className="space-y-6">
			{/* Title */}
			<div>
				<h2 className="text-xl font-bold text-(--text-primary) mb-1">
					Nominés
				</h2>
				<p className="text-sm text-(--text-secondary)">
					Ajoutez les nominés pour chaque catégorie
				</p>
			</div>

			{/* Card */}
			<div className="rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-12 shadow-sm text-center">
				<p className="text-(--text-secondary)">
					Cette étape sera implémentée prochainement
				</p>
				<p className="text-xs text-(--text-tertiary) mt-2">
					Vous pourrez ajouter les nominés par catégorie, importer un CSV, etc.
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
