import { z } from "zod";

const registerValidator = z.object({
  name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
  email: z.email("Email invalide"),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères"),
  confirmPassword: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères"),
});

const loginValidator = z.object({
  email: z.email("Email invalide"),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères"),
});

export { registerValidator, loginValidator };
