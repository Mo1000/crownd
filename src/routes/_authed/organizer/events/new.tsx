import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check } from "lucide-react";
import { StepGeneralInfo } from "#/components/organizer/wizard/StepGeneralInfo";
import { StepCategories } from "#/components/organizer/wizard/StepCategories";
import { StepNominees } from "#/components/organizer/wizard/StepNominees";
import { StepVoteSettings } from "#/components/organizer/wizard/StepVoteSettings";
import { StepReview } from "#/components/organizer/wizard/StepReview";
import type { EventFormData } from "#/types/organizer";

export const Route = createFileRoute("/_authed/organizer/events/new")({
  component: RouteComponent,
});

const steps = [
  { id: 1, name: "Infos générales", component: StepGeneralInfo },
  { id: 2, name: "Catégories", component: StepCategories },
  { id: 3, name: "Nominés", component: StepNominees },
  { id: 4, name: "Paramètres", component: StepVoteSettings },
  { id: 5, name: "Récapitulatif", component: StepReview },
];

function RouteComponent() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<EventFormData>({
    // Step 1: General info
    name: "",
    description: "",
    slug: "",
    emoji: "🎵",
    votingOpenAt: "",
    votingCloseAt: "",
    ceremonyAt: "",
    location: "",
    // Step 2: Categories
    categories: [],
    // Step 3: Nominees
    nominees: [],
    // Step 4: Vote settings
    voteType: "free",
    pricePerVote: 100,
    requireAccount: false,
    identificationMethod: "email",
    juryEnabled: false,
    juryWeight: 50,
    publicResults: true,
    // Costs
    totalCost: 10,
  });

  const CurrentStepComponent = steps[currentStep - 1].component;

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleUpdateData = (data: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  return (
    <div className='h-full flex flex-col bg-(--bg-app)'>
      {/* Header */}
      <div className='flex-shrink-0 px-6 py-4 border-b border-(--border-primary) bg-(--bg-primary)'>
        <h1 className='text-lg font-bold text-(--text-primary) mb-1'>
          Créer un événement
        </h1>
        <p className='text-xs text-(--text-secondary)'>
          Suivez les 5 étapes pour configurer votre événement
        </p>
      </div>

      {/* Stepper */}
      <div className='flex-shrink-0 px-6 py-6 bg-(--bg-primary) border-b border-(--border-primary)'>
        <div className='flex items-center justify-between max-w-4xl mx-auto'>
          {steps.map((step, index) => (
            <div key={step.id} className='flex items-center flex-1'>
              {/* Step circle */}
              <div className='flex flex-col items-center'>
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                    currentStep > step.id
                      ? "bg-crownd-blue text-white"
                      : currentStep === step.id
                        ? "bg-crownd-blue text-white ring-4 ring-crownd-blue-dim"
                        : "bg-(--bg-tertiary) text-(--text-tertiary)"
                  }`}
                >
                  {currentStep > step.id ? (
                    <Check className='w-5 h-5' />
                  ) : (
                    step.id
                  )}
                </div>
                <span
                  className={`mt-2 text-xs font-semibold whitespace-nowrap ${
                    currentStep === step.id
                      ? "text-(--text-primary)"
                      : "text-(--text-tertiary)"
                  }`}
                >
                  {step.name}
                </span>
              </div>

              {/* Connector line */}
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-4 transition-all ${
                    currentStep > step.id
                      ? "bg-crownd-blue"
                      : "bg-(--border-primary)"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 overflow-y-auto px-6 py-6'>
        <div className='max-w-4xl mx-auto'>
          <CurrentStepComponent
            data={formData}
            onUpdate={handleUpdateData}
            onNext={handleNext}
            onBack={handleBack}
            isFirstStep={currentStep === 1}
            isLastStep={currentStep === steps.length}
          />
        </div>
      </div>
    </div>
  );
}
