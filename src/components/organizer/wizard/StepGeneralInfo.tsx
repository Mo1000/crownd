import { MapPin, Link as LinkIcon } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { Button } from "#/components/ui/button";
import { Label } from "#/components/ui/label";
import InputField from "#/ui/inputs/InputField";
import Textarea from "#/ui/inputs/Textarea";
import type { WizardStepProps, EventFormData } from "#/types/organizer";
import ErrorMessageField from "#/components/ErrorMessageField";
import { get } from "es-toolkit/compat";

type StepGeneralInfoProps = WizardStepProps;

const emojiOptions = [
  "🎵",
  "🎭",
  "👗",
  "🎬",
  "🏆",
  "⚽",
  "🎨",
  "📚",
  "🎪",
  "🎸",
];

export function StepGeneralInfo({ onNext }: StepGeneralInfoProps) {
  const {
    watch,
    setValue,
    register,
    trigger,
    formState: { errors },
  } = useFormContext<EventFormData>();
  const getName = (name: keyof EventFormData["step1"]) => {
    return `step1.${name}` as `step1.${keyof EventFormData["step1"]}`;
  };
  const slug = watch(getName("slug"));
  const emoji = watch(getName("emoji"));
  const description = watch(getName("description"));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Validate step 1 fields before proceeding
    const isValid = await trigger([
      getName("name"),
      getName("description"),
      getName("slug"),
      getName("emoji"),
      getName("location"),
      getName("votingOpenAt"),
      getName("votingCloseAt"),
      getName("ceremonyAt"),
    ]);
    if (isValid) {
      onNext();
    }
  };

  // Auto-generate slug from name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    console.log(newName);
    setValue(getName("name"), newName);
    if (!slug) {
      const generatedSlug = newName
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setValue(getName("slug"), generatedSlug);
    }
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      {/* Title */}
      <div>
        <h2 className='text-xl font-bold text-(--text-primary) mb-1'>
          Informations générales
        </h2>
        <p className='text-sm text-(--text-secondary)'>
          Définissez les détails principaux de votre événement
        </p>
      </div>

      {/* Card */}
      <div className='rounded-[10px] border border-(--border-primary) bg-(--bg-primary) p-6 space-y-5 shadow-sm'>
        {/* Emoji picker */}
        <div className='space-y-2'>
          <Label className='text-sm font-semibold'>Icône de l'événement</Label>
          <div className='flex gap-2'>
            {emojiOptions.map((option) => (
              <button
                key={option}
                type='button'
                onClick={() => setValue(getName("emoji"), option)}
                className={`w-12 h-12 rounded-lg text-2xl flex items-center justify-center transition-all ${
                  emoji === option
                    ? "bg-crownd-blue-dim ring-2 ring-crownd-blue"
                    : "bg-(--bg-secondary) hover:bg-(--bg-tertiary)"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Event name */}
        <InputField
          name={getName("name")}
          type='text'
          label="Nom de l'événement"
          placeholder='Ex: Bénin Music Awards 2026'
          isRequired
          onChange={handleNameChange}
        />

        {/* Description */}
        <div className='space-y-2'>
          <Label className='text-sm font-semibold'>Description</Label>
          <Textarea
            name={getName("description")}
            placeholder='Décrivez votre événement en quelques lignes...'
            rows={4}
            className='resize-none'
          />
          <p className='text-xs text-(--text-tertiary)'>
            {description.length}/500 caractères
          </p>
        </div>

        {/* Location */}
        <div className='space-y-2'>
          <Label className='text-sm font-semibold'>Lieu</Label>
          <div className='relative'>
            <MapPin className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-(--text-tertiary)' />
            <InputField
              name={getName("location")}
              type='text'
              placeholder='Ex: Cotonou, Bénin'
              className='pl-10'
            />
          </div>
        </div>

        {/* URL slug */}
        <div className='space-y-2'>
          <Label className='text-sm font-semibold'>URL personnalisée</Label>
          <div className='flex items-center gap-2'>
            <div className='flex items-center flex-1 rounded-lg border border-(--border-primary) bg-(--bg-secondary) overflow-hidden'>
              <span className='px-3 text-sm text-(--text-tertiary) whitespace-nowrap'>
                crownd.io/
              </span>
              <input
                type='text'
                placeholder='benin-music-awards-2026'
                value={slug}
                {...register(getName("slug"))}
                onChange={(e) =>
                  setValue(
                    getName("slug"),
                    e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                  )
                }
                pattern='[a-z0-9-]+'
                className='flex-1 px-3 py-2 bg-transparent border-none outline-none text-sm font-medium text-(--text-primary) placeholder:text-(--text-tertiary)'
              />
            </div>
            <LinkIcon className='w-4 h-4 text-(--text-tertiary)' />
          </div>
          <ErrorMessageField error={get(errors, getName("slug"))} />
          <p className='text-xs text-(--text-tertiary)'>
            Lettres minuscules, chiffres et tirets uniquement
          </p>
        </div>

        {/* Dates */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          <InputField
            name={getName("votingOpenAt")}
            type='date'
            label='Ouverture des votes'
            isRequired
          />

          <InputField
            name={getName("votingCloseAt")}
            type='date'
            label='Clôture des votes'
            isRequired
          />

          <InputField
            name={getName("ceremonyAt")}
            type='date'
            label='Date de cérémonie'
          />
        </div>
      </div>

      {/* Actions */}
      <div className='flex items-center justify-between pt-4'>
        <div className='text-xs text-(--text-tertiary)'>
          * Champs obligatoires
        </div>
        <div className='flex gap-3'>
          <Button
            type='submit'
            className='bg-crownd-blue hover:bg-crownd-blue-light text-white font-semibold px-6'
          >
            Suivant →
          </Button>
        </div>
      </div>
    </form>
  );
}
