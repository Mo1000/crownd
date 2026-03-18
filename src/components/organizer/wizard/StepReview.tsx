import { Button } from "#/components/ui/button";
import { Calendar, MapPin, CreditCard, Check, AlertCircle } from "lucide-react";
import { useFormContext } from "react-hook-form";
import type { WizardStepProps, EventFormData } from "#/types/organizer";
import { useEventCosts } from "#/services/hook/queries/organizer.service";

type StepReviewProps = WizardStepProps & {
  userCredits: number;
  onSubmit: () => void;
  isSubmitting: boolean;
  mode?: "create" | "edit";
};

export function StepReview({ onBack, userCredits, onSubmit, isSubmitting, mode = "create" }: StepReviewProps) {
  const { watch } = useFormContext<EventFormData>();
  const step1 = watch("step1");
  const step2 = watch("step2");
  const step4 = watch("step4");
  const { data: costs } = useEventCosts();

  const baseCost = costs?.base ?? 10;
  const paidVotesCost = step4.voteType === "paid" ? (costs?.paidVotes ?? 5) : 0;
  const juryCost = step4.juryEnabled ? (costs?.jury ?? 3) : 0;
  const totalCost = baseCost + paidVotesCost + juryCost;
  const hasEnoughCredits = userCredits >= totalCost;

  const formatDate = (dateString: string) => {
    if (!dateString) return "Non définie";
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className='space-y-6'>
      {/* Title */}
      <div>
        <h2 className='text-xl font-bold text-content mb-1'>Récapitulatif</h2>
        <p className='text-sm text-content-secondary'>
          Vérifiez les informations avant de créer votre événement
        </p>
      </div>

      {/* Event preview */}
      <div className='rounded-[10px] border border-divider bg-surface overflow-hidden shadow-sm'>
        {/* Hero */}
        <div
          className='h-24 relative flex items-end p-4'
          style={{
            background:
              "linear-gradient(135deg, #0D1117 0%, #1a2040 60%, #0d2040 100%)",
          }}
        >
          <div
            className='absolute inset-0 opacity-[0.05]'
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
            }}
          />
          <div className='relative z-10 flex items-center gap-3 min-w-0'>
            <div className='w-12 h-12 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-2xl shrink-0'>
              {step1.emoji}
            </div>
            <div className='min-w-0'>
              <h3 className='font-display text-lg font-semibold text-white truncate'>
                {step1.name || "Nom de l'événement"}
              </h3>
              <p className='text-xs text-white/50 truncate'>
                crownd.io/{step1.slug || "url"}
              </p>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className='p-4 md:p-5 space-y-4'>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <div>
              <div className='text-xs text-content-subtle mb-1'>Ouverture</div>
              <div className='flex items-center gap-2 text-sm font-medium text-content'>
                <Calendar className='w-4 h-4 text-crownd-blue shrink-0' />
                <span className='truncate'>{formatDate(step1.votingOpenAt)}</span>
              </div>
            </div>
            <div>
              <div className='text-xs text-content-subtle mb-1'>Clôture</div>
              <div className='flex items-center gap-2 text-sm font-medium text-content'>
                <Calendar className='w-4 h-4 text-crownd-blue shrink-0' />
                <span className='truncate'>{formatDate(step1.votingCloseAt)}</span>
              </div>
            </div>
          </div>

          {step1.location && (
            <div>
              <div className='text-xs text-content-subtle mb-1'>Lieu</div>
              <div className='flex items-center gap-2 text-sm font-medium text-content'>
                <MapPin className='w-4 h-4 text-crownd-blue shrink-0' />
                {step1.location}
              </div>
            </div>
          )}

          <div className='pt-3 border-t border-divider'>
            <div className='text-xs font-semibold text-content-secondary mb-2'>
              Configuration
            </div>
            <div className='space-y-1.5'>
              <div className='flex items-center gap-2 text-sm'>
                <Check className='w-4 h-4 text-crownd-green shrink-0' />
                <span className='text-content'>
                  {step2.categories.length} catégorie{step2.categories.length > 1 ? "s" : ""}
                </span>
              </div>
              <div className='flex items-center gap-2 text-sm'>
                <Check className='w-4 h-4 text-crownd-green shrink-0' />
                <span className='text-content'>
                  Votes {step4.voteType === "paid" ? "payants" : "gratuits"}
                  {step4.voteType === "paid" && ` (${step4.pricePerVote} FCFA/vote)`}
                </span>
              </div>
              {step4.juryEnabled && (
                <div className='flex items-center gap-2 text-sm'>
                  <Check className='w-4 h-4 text-crownd-green shrink-0' />
                  <span className='text-content'>
                    Jury {step4.juryWeight}% / Public {100 - step4.juryWeight}%
                  </span>
                </div>
              )}
              <div className='flex items-center gap-2 text-sm'>
                <Check className='w-4 h-4 text-crownd-green shrink-0' />
                <span className='text-content'>
                  Résultats{" "}
                  {step4.publicResults ? "publics en temps réel" : "masqués"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cost breakdown — create mode only */}
      {mode === "create" && (
        <div className='rounded-[10px] border border-divider bg-surface p-4 md:p-5 space-y-3 shadow-sm'>
          <div className='flex items-center gap-2 text-sm font-semibold text-content mb-2'>
            <CreditCard className='w-4 h-4 text-crownd-blue' />
            Coût en crédits
          </div>

          <div className='space-y-2 text-sm'>
            <div className='flex items-center justify-between'>
              <span className='text-content-secondary'>Création de l'événement</span>
              <span className='font-semibold text-content'>{baseCost} crédits</span>
            </div>
            {step4.voteType === "paid" && (
              <div className='flex items-center justify-between'>
                <span className='text-content-secondary'>Votes payants</span>
                <span className='font-semibold text-content'>+{paidVotesCost} crédits</span>
              </div>
            )}
            {step4.juryEnabled && (
              <div className='flex items-center justify-between'>
                <span className='text-content-secondary'>Système jury</span>
                <span className='font-semibold text-content'>+{juryCost} crédits</span>
              </div>
            )}

            <div className='pt-2 border-t border-divider flex items-center justify-between'>
              <span className='font-bold text-content'>Total requis</span>
              <span className='text-xl font-extrabold text-crownd-blue'>
                {totalCost} crédits
              </span>
            </div>

            <div className='flex items-center justify-between text-xs'>
              <span className='text-content-subtle'>Votre solde</span>
              <span
                className={`font-semibold ${
                  hasEnoughCredits ? "text-crownd-green" : "text-crownd-red"
                }`}
              >
                {userCredits} crédits
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Warning if not enough credits — create mode only */}
      {mode === "create" && !hasEnoughCredits && (
        <div className='rounded-lg border border-crownd-red/20 bg-crownd-red-dim p-4 flex items-start gap-3'>
          <AlertCircle className='w-5 h-5 text-crownd-red shrink-0 mt-0.5' />
          <div>
            <div className='text-sm font-semibold text-crownd-red mb-1'>
              Crédits insuffisants
            </div>
            <p className='text-xs text-content-secondary'>
              Vous avez besoin de {totalCost - userCredits} crédit{totalCost - userCredits > 1 ? "s" : ""} supplémentaire{totalCost - userCredits > 1 ? "s" : ""} pour créer cet événement.
            </p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className='flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4'>
        <Button
          type='button'
          onClick={onBack}
          variant='outline'
          className='font-semibold'
        >
          ← Retour
        </Button>
        <div className='flex flex-col sm:flex-row gap-3'>
          {mode === "create" && !hasEnoughCredits && (
            <Button
              type='button'
              variant='outline'
              className='font-semibold border-crownd-blue text-crownd-blue hover:bg-crownd-blue-dim'
            >
              Recharger des crédits
            </Button>
          )}
          <Button
            type='button'
            disabled={(mode === "create" && !hasEnoughCredits) || isSubmitting}
            onClick={onSubmit}
            className='bg-crownd-blue hover:bg-crownd-blue-light text-white font-semibold px-8'
          >
            {isSubmitting
              ? mode === "edit"
                ? "Enregistrement..."
                : "Création en cours..."
              : mode === "edit"
                ? "Mettre à jour l'événement"
                : hasEnoughCredits
                  ? "Créer l'événement"
                  : "Crédits insuffisants"}
          </Button>
        </div>
      </div>
    </div>
  );
}
