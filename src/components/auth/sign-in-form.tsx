"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { type SignInInput, signInSchema } from "@/lib/validations/sign-in";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

interface SignInApiError {
  error?: string;
  fieldErrors?: Partial<Record<keyof SignInInput, string[]>>;
}

export function SignInForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const signInMutation = useMutation({
    mutationFn: async (values: SignInInput) => {
      const response = await fetch("/api/v1/sign-in", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const payload = (await response
        .json()
        .catch(() => ({}))) as SignInApiError;

      if (!response.ok) {
        throw payload;
      }

      return payload;
    },
    onSuccess: () => {
      router.push("/");
      router.refresh();
    },
    onError: (err: SignInApiError) => {
      if (err?.fieldErrors) {
        for (const [field, messages] of Object.entries(err.fieldErrors)) {
          const message = messages?.[0];
          if (message) {
            setError(field as keyof SignInInput, {
              type: "server",
              message,
            });
          }
        }
      }
      setServerError(
        err?.error ??
          "Ocorreu um erro ao entrar na sua conta. Tente novamente.",
      );
    },
  });

  const onSubmit = (values: SignInInput) => {
    setServerError(null);
    signInMutation.mutate(values);
  };

  const isPending = isSubmitting || signInMutation.isPending;

  const inputClassName =
    "h-11 rounded-lg border-slate-300 bg-white px-3.5 text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/15";

  return (
    <div className="animate-enter w-full">
      <div className="mb-8 space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Entrar na sua conta
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Informe seu e-mail e senha para acessar a plataforma.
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
          <Label htmlFor="password" className="text-slate-800">
            Senha
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Sua senha"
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
          {errors.password ? (
            <p className="text-xs text-red-600">{errors.password.message}</p>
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
              Entrando...
            </>
          ) : (
            "Entrar"
          )}
        </Button>

        <p className="pt-1 text-center text-sm text-slate-600">
          Ainda não tem conta?{" "}
          <Link
            href="/auth/sign-up"
            className="font-medium text-emerald-700 underline-offset-4 transition-colors hover:text-emerald-800 hover:underline"
          >
            Criar conta
          </Link>
        </p>
      </form>
    </div>
  );
}
