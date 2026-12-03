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

export const importExternalFeedbackItemSchema = z.object({
  score: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(3).max(2000),
  author_name: z.string().trim().max(120).optional(),
  external_review_id: z.string().trim().max(255).optional(),
  created_at: z.string().datetime().optional(),
});

export const importExternalFeedbacksSchema = z.object({
  feedbacks: z
    .array(importExternalFeedbackItemSchema)
    .min(1, "Envie pelo menos uma avaliação para importar.")
    .max(50, "Envie no máximo 50 avaliações por requisição."),
});

export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
export type ImportExternalFeedbacksInput = z.infer<
  typeof importExternalFeedbacksSchema
>;
