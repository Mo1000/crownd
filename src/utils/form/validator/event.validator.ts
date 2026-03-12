import { IdentificationMethodEnum, VoteTypeEnum } from "#/enums/user.enum";
import z from "zod";
import moment from "moment";

/**
 * Complete form validator (all steps combined)
 * Used for final form validation before submission
 */
export const newEventValidator = z.object({
  // Step 1: General info
  step1: z.object({
    name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
    description: z
      .string()
      .min(3, "La description doit contenir au moins 3 caractères"),
    slug: z.string().min(3, "Le slug doit contenir au moins 3 caractères"),
    emoji: z.string().min(1, "L'emoji doit contenir au moins 1 caractère"),
    location: z.string().min(3, "Le lieu doit contenir au moins 3 caractères"),
    votingOpenAt: z
      .string()
      .min(
        1,
        "La date d'ouverture des votes doit contenir au moins 1 caractère",
      ),
    votingCloseAt: z
      .string()
      .min(
        1,
        "La date de clôture des votes doit contenir au moins 1 caractère",
      ),
    ceremonyAt: z.string().optional(),
  })
    .superRefine((data,ctx)=>{
      if(moment(data.votingOpenAt).isAfter(data.votingCloseAt)){
        ctx.addIssue({
          code:z.ZodIssueCode.custom,
          message:"La date de clôture des votes ne peut pas etre inférieur à celle d'ouverture des votes",
          path:["votingCloseAt"],
        })
      }
    })
  ,
  // Step 2: Categories
  step2: z.object({
    categories: z
      .array(
        z.object({
          id: z.string(),
          name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
          description: z.string().optional(),
          emoji: z
            .string()
            .min(1, "L'emoji doit contenir au moins 1 caractère"),
          active: z.boolean(),
          order: z.number().optional(),
        }),
      )
      .min(1, "Vous devez ajouter au moins une catégorie"),
  }),
  // Step 3: Nominees
  step3: z.object({
    nominees: z
      .array(
        z.object({
          id: z.string(),
          categoryId: z.string(),
          name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
          bio: z.string().optional(),
          photoUrl: z.string().optional(),
          active: z.boolean(),
        }),
      )
      .optional(),
  }),
  // Step 4: Vote settings
  step4: z.object({
    voteType: z.enum(Object.values(VoteTypeEnum), {
      error: "Type de vote invalide",
    }),
    pricePerVote: z.number().min(50, "Le prix minimum est 100 FCFA").multipleOf(50),
    requireAccount: z.boolean(),
    identificationMethod: z.enum(Object.values(IdentificationMethodEnum), {
      error: "Méthode d'identification invalide",
    }),
    juryEnabled: z.boolean(),
    juryWeight: z
      .number()
      .min(0, "Le poids doit être entre 0 et 100")
      .max(100, "Le poids doit être entre 0 et 100"),
    publicResults: z.boolean(),
  }),
  // Computed
  totalCost: z.number().optional(),
});
