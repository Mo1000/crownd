import z from "zod";

const newEventValidator = z.object({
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
    ceremonyAt: z
      .string()
      .min(1, "La date de la cérémonie doit contenir au moins 1 caractère"),
  }),
  step2: z.object({
    categories: z.array(
      z.object({
        name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
        description: z
          .string()
          .min(3, "La description doit contenir au moins 3 caractères"),
        emoji: z.string().min(1, "L'emoji doit contenir au moins 1 caractère"),
        active: z.boolean(),
        order: z.number(),
      }),
    ),
  }),
  step3: z.object({
    nominees: z.array(
      z.object({
        name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
        bio: z
          .string()
          .min(3, "La biographie doit contenir au moins 3 caractères"),
        photoUrl: z
          .string()
          .min(1, "L'URL de la photo doit contenir au moins 1 caractère"),
        active: z.boolean(),
      }),
    ),
  }),
  step4: z.object({
    voteType: z
      .string()
      .min(1, "Le type de vote doit contenir au moins 1 caractère"),
    pricePerVote: z
      .number()
      .min(1, "Le prix par vote doit contenir au moins 1 caractère"),
    requireAccount: z.boolean(),
    identificationMethod: z
      .string()
      .min(1, "La méthode d'identification doit contenir au moins 1 caractère"),
    juryEnabled: z.boolean(),
    juryWeight: z
      .number()
      .min(1, "Le poids du jury doit contenir au moins 1 caractère"),
    publicResults: z.boolean(),
  }),
});
