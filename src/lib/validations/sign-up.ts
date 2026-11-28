import { z } from "zod";

export const signUpSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, "Primeiro nome é obrigatório")
      .max(100, "Primeiro nome muito longo"),
    lastName: z
      .string()
      .trim()
      .min(1, "Sobrenome é obrigatório")
      .max(100, "Sobrenome muito longo"),
    email: z
      .string()
      .trim()
      .min(1, "E-mail é obrigatório")
      .email("Informe um e-mail válido")
      .transform((value) => value.toLowerCase()),
    password: z
      .string()
      .min(8, "A senha deve ter pelo menos 8 caracteres")
      .max(128, "A senha deve ter no máximo 128 caracteres"),
    confirmPassword: z.string().min(1, "Confirmação de senha é obrigatória"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
  });

export type SignUpInput = z.infer<typeof signUpSchema>;
