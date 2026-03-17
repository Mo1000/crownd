import {createFileRoute, useNavigate} from "@tanstack/react-router";
import {useState} from "react";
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
import {useCreateEvent, useOrganizerCreditBalance} from "#/services/hook/queries/organizer.service";
import {notify} from "#/utils/toast/toast";
import moment from "moment";

export const Route = createFileRoute("/_authed/organizer/events/new")({
  component: RouteComponent,
});

const steps = [
  {id: 1, name: "Infos générales", component: StepGeneralInfo},
  {id: 2, name: "Catégories", component: StepCategories},
  {id: 3, name: "Nominés", component: StepNominees},
  {id: 4, name: "Paramètres", component: StepVoteSettings},
  {id: 5, name: "Récapitulatif", component: StepReview},
];

function RouteComponent() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const createEvent = useCreateEvent();
  const {data: creditData} = useOrganizerCreditBalance();

  const formMethods = useForm<EventFormData>({
    // Use the complete validator - individual steps handle their own validation via trigger()
    resolver: zodResolver(newEventValidator),
    defaultValues: {
      // Step 1: General info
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
      step2: {
        categories: [],
      },
      step3: {
        nominees: [],
      },
      step4: {
        voteType: VoteTypeEnum.FREE,
        pricePerVote: 100,
        requireAccount: false,
        identificationMethod: IdentificationMethodEnum.EMAIL,
        juryEnabled: false,
        juryWeight: 50,
        publicResults: true,
      },

      // Costs
      totalCost: 10,
    },
  });

  const CurrentStepComponent = steps[currentStep - 1].component;

  const handleNext = () => {
    // Navigation is handled by individual step components via trigger()
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCreate = () => {
    const values = formMethods.getValues();
    createEvent.mutate(
      {
        step1: values.step1,
        step2: values.step2,
        step3: values.step3,
        step4: values.step4,
      },
      {
        onSuccess: ({eventId}) => {
          notify("Événement créé avec succès !");
          void navigate({to: "/organizer/events/details/$eventId", params: {eventId}});
        },
        onError: (err: any) => {
          notify(err?.message ?? "Une erreur est survenue.", {type: "error"});
        },
      },
    );
  };

  return (
    <div className='h-full flex flex-col bg-app'>
      {/* Header */}
      <div className='shrink-0 px-6 py-4 border-b border-divider bg-surface'>
        <h1 className='text-lg font-bold text-content mb-1'>
          Créer un événement
        </h1>
        <p className='text-xs text-content-secondary'>
          Suivez les 5 étapes pour configurer votre événement
        </p>
      </div>

      {/* Stepper */}
      <div className='shrink-0 px-4 md:px-6 py-4 bg-surface border-b border-divider overflow-x-auto scrollbar-none'>
        <div className='flex items-center min-w-max max-w-4xl mx-auto'>
          {steps.map((step, index) => (
            <div key={step.id} className='flex items-center'>
              {/* Step circle */}
              <div className='flex flex-col items-center'>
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
                    <Check className='w-4 h-4 md:w-5 md:h-5'/>
                  ) : (
                    step.id
                  )}
                </div>
                <span
                  className={`mt-1.5 text-[10px] md:text-xs font-semibold whitespace-nowrap ${
                    currentStep === step.id
                      ? "text-content"
                      : "text-content-subtle"
                  }`}
                >
                  {step.name}
                </span>
              </div>

              {/* Connector line */}
              {index < steps.length - 1 && (
                <div
                  className={`w-8 md:w-16 h-0.5 mx-2 md:mx-3 transition-all ${
                    currentStep > step.id
                      ? "bg-crownd-blue"
                      : "bg-divider"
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
          <FormProvider {...formMethods}>
            <CurrentStepComponent
              onNext={handleNext}
              onBack={handleBack}
              isFirstStep={currentStep === 1}
              isLastStep={currentStep === steps.length}
              // StepReview-specific props
              userCredits={creditData?.creditBalance ?? 0}
              onSubmit={handleCreate}
              isSubmitting={createEvent.isPending}
            />
          </FormProvider>
        </div>
      </div>
    </div>
  );
}
