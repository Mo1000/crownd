import {type ComponentType, useState} from "react";
import {FormProvider, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Check} from "lucide-react";
import {StepGeneralInfo} from "#/components/organizer/wizard/StepGeneralInfo";
import {StepCategories} from "#/components/organizer/wizard/StepCategories";
import {StepNominees} from "#/components/organizer/wizard/StepNominees";
import {StepVoteSettings} from "#/components/organizer/wizard/StepVoteSettings";
import {StepReview} from "#/components/organizer/wizard/StepReview";
import {newEventValidator} from "#/utils/form/validator/event.validator";
import type {EventFormData} from "#/types/organizer";
import {IdentificationMethodEnum, VoteTypeEnum} from "#/enums/user.enum";
import moment from "moment";

interface EventWizardProps {
	mode: "create" | "edit";
	initialData?: Partial<EventFormData>;
	onSubmit: (values: EventFormData) => void;
	isSubmitting: boolean;
	userCredits?: number;
	currentEventId?: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const steps: {id: number; name: string; component: ComponentType<any>}[] = [
	{id: 1, name: "Infos générales", component: StepGeneralInfo},
	{id: 2, name: "Catégories", component: StepCategories},
	{id: 3, name: "Nominés", component: StepNominees},
	{id: 4, name: "Paramètres", component: StepVoteSettings},
	{id: 5, name: "Récapitulatif", component: StepReview},
];

const defaultValues: EventFormData = {
	step1: {
		name: "",
		description: "",
		slug: "",
		emoji: "🎵",
		votingOpenAt: moment().format("YYYY-MM-DD"),
		votingCloseAt: moment().format("YYYY-MM-DD"),
		ceremonyAt: "",
		location: "",
	},
	step2: {categories: []},
	step3: {nominees: []},
	step4: {
		voteType: VoteTypeEnum.FREE,
		pricePerVote: 100,
		requireAccount: false,
		identificationMethod: IdentificationMethodEnum.EMAIL,
		juryEnabled: false,
		juryWeight: 50,
		publicResults: true,
	},
	totalCost: 10,
};

export function EventWizard({mode, initialData, onSubmit, isSubmitting, userCredits = 0, currentEventId}: EventWizardProps) {
	const [currentStep, setCurrentStep] = useState(1);

	const formMethods = useForm<EventFormData>({
		resolver: zodResolver(newEventValidator),
		defaultValues: initialData
			? {
					...defaultValues,
					...initialData,
					step1: {...defaultValues.step1, ...initialData.step1},
					step2: {...defaultValues.step2, ...initialData.step2},
					step3: {...defaultValues.step3, ...initialData.step3},
					step4: {...defaultValues.step4, ...initialData.step4},
				}
			: defaultValues,
	});

	const CurrentStepComponent = steps[currentStep - 1].component;

	const handleNext = () => {
		if (currentStep < steps.length) setCurrentStep(currentStep + 1);
	};

	const handleBack = () => {
		if (currentStep > 1) setCurrentStep(currentStep - 1);
	};

	const handleSubmit = () => {
		onSubmit(formMethods.getValues());
	};

	return (
		<div className="h-full flex flex-col bg-app">
			{/* Header */}
			<div className="shrink-0 px-6 py-4 border-b border-divider bg-surface">
				<h1 className="text-lg font-bold text-content mb-1">
					{mode === "edit" ? "Modifier l'événement" : "Créer un événement"}
				</h1>
				<p className="text-xs text-content-secondary">
					{mode === "edit"
						? "Modifiez les informations de votre événement"
						: "Suivez les 5 étapes pour configurer votre événement"}
				</p>
			</div>

			{/* Stepper */}
			<div className="shrink-0 px-4 md:px-6 py-4 bg-surface border-b border-divider overflow-x-auto scrollbar-none">
				<div className="flex items-center min-w-max max-w-4xl mx-auto">
					{steps.map((step, index) => (
						<div key={step.id} className="flex items-center">
							<div className="flex flex-col items-center">
								<div
									className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
										currentStep > step.id
											? "bg-crownd-blue text-white"
											: currentStep === step.id
												? "bg-crownd-blue text-white ring-4 ring-crownd-blue-dim"
												: "bg-surface-elevated text-content-subtle"
									}`}
								>
									{currentStep > step.id ? (
										<Check className="w-4 h-4 md:w-5 md:h-5" />
									) : (
										step.id
									)}
								</div>
								<span
									className={`mt-1.5 text-[10px] md:text-xs font-semibold whitespace-nowrap ${
										currentStep === step.id ? "text-content" : "text-content-subtle"
									}`}
								>
									{step.name}
								</span>
							</div>
							{index < steps.length - 1 && (
								<div
									className={`w-8 md:w-16 h-0.5 mx-2 md:mx-3 transition-all ${
										currentStep > step.id ? "bg-crownd-blue" : "bg-divider"
									}`}
								/>
							)}
						</div>
					))}
				</div>
			</div>

			{/* Content */}
			<div className="flex-1 overflow-y-auto px-6 py-6">
				<div className="max-w-4xl mx-auto">
					<FormProvider {...formMethods}>
						<CurrentStepComponent
							onNext={handleNext}
							onBack={handleBack}
							isFirstStep={currentStep === 1}
							isLastStep={currentStep === steps.length}
							userCredits={userCredits}
							onSubmit={handleSubmit}
							isSubmitting={isSubmitting}
							mode={mode}
							currentEventId={currentEventId}
						/>
					</FormProvider>
				</div>
			</div>
		</div>
	);
}
