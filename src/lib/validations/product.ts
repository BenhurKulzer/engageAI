import { z } from "zod";

const optionalTrimmedString = (max: number, maxMessage: string) =>
  z.preprocess((value) => {
    if (typeof value === "string") {
      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    }
    return value;
  }, z.string().max(max, maxMessage).optional());

const optionalUrlString = (message: string) =>
  z.preprocess((value) => {
    if (typeof value === "string") {
      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    }
    return value;
  }, z.string().url(message).optional());

export const createProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nome do produto é obrigatório")
    .max(150, "Nome do produto deve ter no máximo 150 caracteres"),
  description: optionalTrimmedString(
    1000,
    "Descrição deve ter no máximo 1000 caracteres",
  ),
  external_link: z
    .string()
    .trim()
    .min(1, "Link externo é obrigatório")
    .url("Informe uma URL válida"),
  image: optionalUrlString("Informe uma URL de imagem válida"),
  image_url: optionalUrlString("Informe uma URL de imagem válida"),
  score: z.boolean().optional().default(false),
});

export const listProductsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
