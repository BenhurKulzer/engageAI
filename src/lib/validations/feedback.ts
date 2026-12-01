import { z } from "zod";

export const createFeedbackSchema = z.object({
  score: z
    .number({
      required_error: "Escolha uma nota de 1 a 5",
      invalid_type_error: "Escolha uma nota de 1 a 5",
    })
    .int("Escolha uma nota de 1 a 5")
    .min(1, "Escolha uma nota de 1 a 5")
    .max(5, "Escolha uma nota de 1 a 5"),
  comment: z
    .string({
      required_error: "Escreva um comentário com pelo menos 3 caracteres",
    })
    .trim()
    .min(3, "Escreva um comentário com pelo menos 3 caracteres")
    .max(2000, "O comentário deve ter no máximo 2000 caracteres"),
});

export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
