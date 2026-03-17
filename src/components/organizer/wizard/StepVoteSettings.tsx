import {Button} from "#/components/ui/button";
import {Label} from "#/components/ui/label";
import {useFormContext} from "react-hook-form";
import InputField from "#/ui/inputs/InputField";
import type {EventFormData, WizardStepProps} from "#/types/organizer";
import {IdentificationMethodEnum, VoteTypeEnum} from "#/enums/user.enum";
import * as React from "react";

type StepVoteSettingsProps = WizardStepProps;

interface ToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

function Toggle({enabled, onChange}: ToggleProps) {
  return (
    <button
      type='button'
      onClick={() => onChange(!enabled)}
      className={`w-10.5 h-6 rounded-full relative transition-colors ${
        enabled ? "bg-crownd-blue" : "bg-surface-elevated"
      }`}
    >
      <div
        className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all shadow-sm ${
          enabled ? "left-5.5" : "left-0.5"
        }`}
      />
    </button>
  );
}

export function StepVoteSettings({onNext, onBack}: StepVoteSettingsProps) {
  const {watch, setValue, trigger} = useFormContext<EventFormData>();

  const getName = (field: keyof EventFormData["step4"]) => {
    return `step4.${field}` as `step4.${keyof EventFormData["step4"]}`;
  };

  const voteType = watch(getName("voteType"));
  const requireAccount = watch(getName("requireAccount"));
  const identificationMethod = watch(getName("identificationMethod"));
  const juryEnabled = watch(getName("juryEnabled"));
  const juryWeight = watch(getName("juryWeight"));
  const publicResults = watch(getName("publicResults"));
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Validate step 4 fields before proceeding
    const isValid = await trigger([
      getName("voteType"),
      getName("pricePerVote"),
      getName("requireAccount"),
      getName("identificationMethod"),
      getName("juryEnabled"),
      getName("juryWeight"),
      getName("publicResults"),
    ]);
    if (isValid) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      {/* Title */}
      <div>
        <h2 className='text-xl font-bold text-content mb-1'>
          Paramètres de vote
        </h2>
        <p className='text-sm text-content-secondary'>
          Configurez les règles et options de vote
        </p>
      </div>

      {/* Card */}
      <div className='rounded-[10px] border border-divider bg-surface p-6 space-y-6 shadow-sm'>
        {/* Vote type */}
        <div>
          <Label className='text-sm font-semibold mb-3 block'>
            Type de vote
          </Label>
          <div className='grid grid-cols-2 gap-3'>
            <button
              type='button'
              onClick={() => setValue(getName("voteType"), VoteTypeEnum.FREE)}
              className={`p-4 rounded-lg border-2 text-left transition-all ${
                voteType === VoteTypeEnum.FREE
                  ? "border-crownd-blue bg-crownd-blue-dim"
                  : "border-divider hover:border-divider-alt"
              }`}
            >
              <div className='font-semibold text-sm mb-1'>Votes gratuits</div>
              <div className='text-xs text-content-subtle'>
                Pas de paiement requis
              </div>
            </button>
            <button
              type='button'
              onClick={() => setValue(getName("voteType"), VoteTypeEnum.PAID)}
              className={`p-4 rounded-lg border-2 text-left transition-all ${
                voteType === VoteTypeEnum.PAID
                  ? "border-crownd-blue bg-crownd-blue-dim"
                  : "border-divider hover:border-divider-alt"
              }`}
            >
              <div className='font-semibold text-sm mb-1'>Votes payants</div>
              <div className='text-xs text-content-subtle'>
                Les votants achètent des packs
              </div>
            </button>
          </div>
        </div>

        {/* Price per vote (if paid) */}
        {voteType === VoteTypeEnum.PAID && (
          <InputField
            name={getName("pricePerVote")}
            type='number'
            label='Prix par vote (FCFA)'
            min={100}
            isRequired
            valueAsNumber
          />
        )}

        {/* Require account */}
        <div className='flex items-center justify-between py-3 border-t border-divider'>
          <div>
            <div className='text-sm font-semibold mb-0.5'>Compte requis</div>
            <div className='text-xs text-content-subtle'>
              Les votants doivent créer un compte
            </div>
          </div>
          <Toggle
            enabled={Boolean(requireAccount) as boolean}
            onChange={(enabled) => setValue(getName("requireAccount"), enabled)}
          />
        </div>

        {/* Identification method */}
        <div>
          <Label className='text-sm font-semibold mb-3 block'>
            Identification du votant
          </Label>
          <div className='grid grid-cols-2 gap-3'>
            {Object.values(IdentificationMethodEnum).map((method) => (
              <button
                key={method}
                type='button'
                onClick={() =>
                  setValue(getName("identificationMethod"), method)
                }
                className={`px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all ${
                  identificationMethod === method
                    ? "border-crownd-blue bg-crownd-blue-dim text-crownd-blue"
                    : "border-divider text-content-secondary hover:border-divider-alt"
                }`}
              >
                {method === IdentificationMethodEnum.EMAIL
                  ? "Email"
                  : method === IdentificationMethodEnum.PHONE
                    ? "Téléphone"
                    : method === IdentificationMethodEnum.NONE
                      ? "Aucun"
                      : "Les deux"}
              </button>
            ))}
          </div>
        </div>

        {/* Jury system */}
        <div className='space-y-4 pt-3 border-t border-divider'>
          <div className='flex items-center justify-between'>
            <div>
              <div className='text-sm font-semibold mb-0.5'>Système jury</div>
              <div className='text-xs text-content-subtle'>
                Combiner votes publics et jury professionnel
              </div>
            </div>
            <Toggle
              enabled={Boolean(juryEnabled) as boolean}
              onChange={(enabled) => setValue(getName("juryEnabled"), enabled)}
            />
          </div>

          {juryEnabled && (
            <div className='space-y-2 pl-4 border-l-2 border-crownd-blue-border'>
              <Label className='text-sm font-semibold'>
                Pondération du jury (%)
              </Label>
              <div className='flex items-center gap-3'>
                <input
                  type='range'
                  min='0'
                  max='100'
                  // step='10'
                  value={juryWeight as number}
                  onChange={(e) =>
                    setValue(getName("juryWeight"), Number(e.target.value))
                  }
                  className='flex-1'
                />
                <div className='w-12 text-right font-bold text-crownd-blue'>
                  {juryWeight}%
                </div>
              </div>
              <p className='text-xs text-content-subtle'>
                Public: {100 - (juryWeight as number)}% · Jury: {juryWeight}%
              </p>
            </div>
          )}
        </div>

        {/* Public results */}
        <div className='flex items-center justify-between py-3 border-t border-divider'>
          <div>
            <div className='text-sm font-semibold mb-0.5'>
              Résultats publics
            </div>
            <div className='text-xs text-content-subtle'>
              Afficher le classement en temps réel
            </div>
          </div>
          <Toggle
            enabled={Boolean(publicResults) as boolean}
            onChange={(enabled) => setValue(getName("publicResults"), enabled)}
          />
        </div>
      </div>

      {/* Actions */}
      <div className='flex items-center justify-between pt-4'>
        <Button
          type='button'
          onClick={onBack}
          variant='outline'
          className='font-semibold'
        >
          ← Retour
        </Button>
        <Button
          type='submit'
          className='bg-crownd-blue hover:bg-crownd-blue-light text-white font-semibold px-6'
        >
          Suivant →
        </Button>
      </div>
    </form>
  );
}
