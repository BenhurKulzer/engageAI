import { z } from "zod";

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "E-mail é obrigatório")
    .email("Informe um e-mail válido")
    .transform((value) => value.toLowerCase()),
  password: z.string().min(1, "Senha é obrigatória"),
});

export type SignInInput = z.infer<typeof signInSchema>;
