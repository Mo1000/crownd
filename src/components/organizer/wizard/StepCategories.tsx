import { Button } from "#/components/ui/button";
import { Plus, GripVertical, Trash2 } from "lucide-react";
import { Label } from "#/components/ui/label";
import { useFormContext, useFieldArray } from "react-hook-form";
import InputField from "#/ui/inputs/InputField";
import Textarea from "#/ui/inputs/Textarea";
import type { WizardStepProps, EventFormData } from "#/types/organizer";
import { get } from "es-toolkit/compat";
import ErrorMessageField from "#/components/ErrorMessageField";
import { useEffect, useRef } from "react";

type StepCategoriesProps = WizardStepProps;

const emojiOptions = [
  "🎤",
  "🎵",
  "🎬",
  "👗",
  "🎨",
  "⚽",
  "🏆",
  "📚",
  "🎪",
  "🎸",
];

export function StepCategories({ onNext, onBack }: StepCategoriesProps) {
  const {
    control,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useFormContext<EventFormData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "step2.categories",
  });
  const categories = watch("step2.categories");
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      if (fields.length === 0) {
        append({
          id: crypto.randomUUID(),
          name: "",
          description: "",
          emoji: "🎤",
          active: true,
        });
      }
    }
  }, []);

  const getName = (index: number, field: string) => {
    return `step2.categories.${index}.${field}` as `step2.categories.${number}.${keyof EventFormData["step2"]["categories"][number]}`;
  };

  const handleAddCategory = () => {
    append({
      id: crypto.randomUUID(),
      name: "",
      description: "",
      emoji: emojiOptions[0],
      active: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isValid = await trigger("step2.categories");
    if (isValid) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      {/* Title */}
      <div>
        <h2 className='text-xl font-bold text-content mb-1'>
          Catégories de vote
        </h2>
        <p className='text-sm text-content-secondary'>
          Créez les catégories dans lesquelles les nominés concourront
        </p>
      </div>

      {/* Categories list */}
      <div className='space-y-4'>
        {fields.map((field, index) => {
          const categoryEmoji = categories[index]?.emoji;
          return (
            <div
              key={field.id}
              className='rounded-[10px] border border-divider bg-surface p-4 md:p-5 shadow-sm'
            >
              <div className='flex items-start gap-3'>
                {/* Drag handle — hidden on mobile to save space */}
                <div className='hidden sm:block pt-8 cursor-grab active:cursor-grabbing shrink-0'>
                  <GripVertical className='w-5 h-5 text-content-subtle' />
                </div>

                {/* Content */}
                <div className='flex-1 space-y-4'>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm font-bold text-content-subtle'>
                      Catégorie {index + 1}
                    </span>
                    {fields.length > 1 && (
                      <button
                        type='button'
                        onClick={() => remove(index)}
                        className='p-1.5 rounded-md hover:bg-hover text-content-subtle hover:text-crownd-red transition-colors'
                      >
                        <Trash2 className='w-4 h-4' />
                      </button>
                    )}
                  </div>

                  {/* Emoji picker */}
                  <div className='space-y-2'>
                    <Label className='text-xs font-semibold'>Icône</Label>
                    <div className='flex flex-wrap gap-2'>
                      {emojiOptions.map((emoji) => (
                        <button
                          key={emoji}
                          type='button'
                          onClick={() =>
                            setValue(getName(index, "emoji"), emoji)
                          }
                          className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-all ${
                            categoryEmoji === emoji
                              ? "bg-crownd-blue-dim ring-2 ring-crownd-blue"
                              : "bg-surface-alt hover:bg-surface-elevated"
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Name */}
                  <InputField
                    name={getName(index, "name")}
                    type='text'
                    label='Nom de la catégorie'
                    placeholder="Ex: Artiste Masculin de l'année"
                    isRequired
                  />

                  {/* Description */}
                  <div className='space-y-2'>
                    <Label className='text-sm font-semibold'>Description</Label>
                    <Textarea
                      name={getName(index, "description")}
                      placeholder='Description de la catégorie (optionnel)'
                      rows={2}
                      className='resize-none'
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add category button */}
      <button
        type='button'
        onClick={handleAddCategory}
        className='w-full rounded-[10px] border-2 border-dashed border-divider-alt bg-transparent p-4 flex items-center justify-center gap-2 text-sm font-semibold text-content-subtle hover:border-crownd-blue-border hover:bg-crownd-blue-dim hover:text-crownd-blue transition-all'
      >
        <Plus className='w-4 h-4' />
        Ajouter une catégorie
      </button>

      {/* Error message for categories */}
      <ErrorMessageField error={get(errors, "step2.categories")} />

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
