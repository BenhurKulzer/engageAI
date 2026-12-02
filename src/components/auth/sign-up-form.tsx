"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { type SignUpInput, signUpSchema } from "@/lib/validations/sign-up";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AlertCircle, Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

interface SignUpApiResponse {
  message?: string;
  authenticated?: boolean;
  error?: string;
  fieldErrors?: Partial<Record<keyof SignUpInput, string[]>>;
}

function getPasswordStrength(password: string) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12 || /[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

export function SignUpForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    mode: "onTouched",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = watch("password");
  const confirmPasswordValue = watch("confirmPassword");
  const passwordStrength = getPasswordStrength(passwordValue);
  const hasMinLength = passwordValue.length >= 8;
  const passwordsMatch =
    Boolean(confirmPasswordValue) && passwordValue === confirmPasswordValue;

  const signUpMutation = useMutation({
    mutationFn: async (values: SignUpInput) => {
      const response = await fetch("/api/v1/sign-up", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const payload = (await response
        .json()
        .catch(() => ({}))) as SignUpApiResponse;

      if (!response.ok) {
        throw payload;
      }

      return payload;
    },
    onSuccess: (data) => {
      if (data.authenticated) {
        router.push("/");
        router.refresh();
        return;
      }
      router.push("/auth/sign-in");
    },
    onError: (err: SignUpApiResponse) => {
      if (err?.fieldErrors) {
        for (const [field, messages] of Object.entries(err.fieldErrors)) {
          const message = messages?.[0];
          if (message) {
            setError(field as keyof SignUpInput, {
              type: "server",
              message,
            });
          }
        }
      }
      setServerError(
        err?.error ?? "Ocorreu um erro ao criar sua conta. Tente novamente.",
      );
    },
  });

  const onSubmit = (values: SignUpInput) => {
    setServerError(null);
    signUpMutation.mutate(values);
  };

  const isPending = isSubmitting || signUpMutation.isPending;

  const inputClassName =
    "h-11 rounded-lg border-slate-300 bg-white px-3.5 text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/15";

  return (
    <div className="animate-enter w-full">
      <div className="mb-8 space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Criar sua conta
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Preencha os dados abaixo para começar a usar a plataforma.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              strokeWidth={1.75}
            />
            <span>{serverError}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="firstName" className="text-slate-800">
              Primeiro nome
            </Label>
            <Input
              id="firstName"
              type="text"
              autoComplete="given-name"
              placeholder="Camila"
              className={inputClassName}
              aria-invalid={Boolean(errors.firstName)}
              disabled={isPending}
              {...register("firstName")}
            />
            {errors.firstName ? (
              <p className="text-xs text-red-600">{errors.firstName.message}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="lastName" className="text-slate-800">
              Sobrenome
            </Label>
            <Input
              id="lastName"
              type="text"
              autoComplete="family-name"
              placeholder="Ferreira"
              className={inputClassName}
              aria-invalid={Boolean(errors.lastName)}
              disabled={isPending}
              {...register("lastName")}
            />
            {errors.lastName ? (
              <p className="text-xs text-red-600">{errors.lastName.message}</p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="email" className="text-slate-800">
            E-mail
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="camila@empresa.com.br"
            className={inputClassName}
            aria-invalid={Boolean(errors.email)}
            disabled={isPending}
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-xs text-red-600">{errors.email.message}</p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-slate-800">
              Senha
            </Label>
            <span
              className={cn(
                "font-mono text-[11px] transition-colors",
                hasMinLength ? "text-emerald-600" : "text-slate-400",
              )}
            >
              {passwordValue.length}/8+ caracteres
            </span>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Mínimo de 8 caracteres"
              className={cn(inputClassName, "pr-11")}
              aria-invalid={Boolean(errors.password)}
              disabled={isPending}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 transition-colors hover:text-slate-700"
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              {showPassword ? (
                <EyeOff className="size-4" strokeWidth={1.5} />
              ) : (
                <Eye className="size-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5 pt-0.5" aria-hidden="true">
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                className={cn(
                  "h-1 rounded-full transition-colors duration-300",
                  passwordStrength >= step ? "bg-emerald-600" : "bg-slate-200",
                )}
              />
            ))}
          </div>
          {errors.password ? (
            <p className="text-xs text-red-600">{errors.password.message}</p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="confirmPassword" className="text-slate-800">
            Confirmação de senha
          </Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repita sua senha"
              className={cn(inputClassName, "pr-11")}
              aria-invalid={Boolean(errors.confirmPassword)}
              disabled={isPending}
              {...register("confirmPassword")}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 transition-colors hover:text-slate-700"
              aria-label={
                showConfirmPassword
                  ? "Ocultar confirmação de senha"
                  : "Mostrar confirmação de senha"
              }
            >
              {showConfirmPassword ? (
                <EyeOff className="size-4" strokeWidth={1.5} />
              ) : (
                <Eye className="size-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
          {errors.confirmPassword ? (
            <p className="text-xs text-red-600">
              {errors.confirmPassword.message}
            </p>
          ) : passwordsMatch ? (
            <p className="flex items-center gap-1.5 text-xs text-emerald-600">
              <Check className="size-3.5" strokeWidth={2} />
              <span>As senhas coincidem</span>
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          className="mt-2 h-11 w-full rounded-lg bg-slate-900 font-medium text-slate-50 shadow-none transition-all hover:bg-slate-800 active:scale-[0.985]"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" strokeWidth={1.75} />
              Criando conta...
            </>
          ) : (
            "Criar conta"
          )}
        </Button>
      </form>
    </div>
  );
}
