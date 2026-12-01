"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { SessionUser } from "@/lib/auth/session";
import { cn } from "@/lib/utils";
import {
  type CreateFeedbackInput,
  createFeedbackSchema,
} from "@/lib/validations/feedback";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  LogIn,
  Star,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

interface FeedbackFormProps {
  productId: string;
  isAuthenticated: boolean;
  user?: SessionUser | null;
}

interface FeedbackApiError {
  error?: string;
  fieldErrors?: Partial<Record<keyof CreateFeedbackInput, string[]>>;
}

const SCORE_LABELS: Record<number, string> = {
  1: "Muito ruim",
  2: "Ruim",
  3: "Regular",
  4: "Bom",
  5: "Excelente",
};

export function FeedbackForm({
  productId,
  isAuthenticated,
  user,
}: FeedbackFormProps) {
  const router = useRouter();
  const [hoveredScore, setHoveredScore] = useState<number>(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateFeedbackInput>({
    resolver: zodResolver(createFeedbackSchema),
    mode: "onTouched",
    defaultValues: {
      score: 0,
      comment: "",
    },
  });

  const scoreValue = watch("score");
  const commentValue = watch("comment");
  const activeScore = hoveredScore || scoreValue;

  const createFeedbackMutation = useMutation({
    mutationFn: async (values: CreateFeedbackInput) => {
      const response = await fetch(`/api/v1/products/${productId}/feedbacks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const payload = (await response
        .json()
        .catch(() => ({}))) as FeedbackApiError & { message?: string };

      if (!response.ok) {
        throw payload;
      }

      return payload;
    },
    onSuccess: (data) => {
      setServerError(null);
      setSuccessMessage(data?.message ?? "Avaliação adicionada com sucesso.");
      reset({ score: 0, comment: "" });
      setHoveredScore(0);
      router.refresh();
    },
    onError: (err: FeedbackApiError) => {
      setSuccessMessage(null);
      if (err?.fieldErrors) {
        for (const [field, messages] of Object.entries(err.fieldErrors)) {
          const message = messages?.[0];
          if (message) {
            setError(field as keyof CreateFeedbackInput, {
              type: "server",
              message,
            });
          }
        }
      }
      setServerError(
        err?.error ?? "Não foi possível enviar sua avaliação. Tente novamente.",
      );
    },
  });

  const onSubmit = (values: CreateFeedbackInput) => {
    setServerError(null);
    setSuccessMessage(null);
    createFeedbackMutation.mutate(values);
  };

  if (!isAuthenticated) {
    return (
      <Card className="border-slate-200 bg-white shadow-none">
        <CardContent className="flex flex-col items-start justify-between gap-5 py-0 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80">
              <Lock className="size-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-slate-900">
                Entre para avaliar este produto
              </h3>
              <p className="max-w-lg text-sm leading-relaxed text-slate-600">
                Você precisa estar autenticado para atribuir uma nota de 1 a 5 e
                compartilhar seu comentário com a comunidade.
              </p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-wrap items-center gap-2.5 sm:w-auto">
            <Link
              href="/auth/sign-in"
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white transition-colors hover:bg-emerald-700 sm:flex-initial"
            >
              <LogIn className="size-4" aria-hidden="true" />
              Entrar
            </Link>
            <Link
              href="/auth/sign-up"
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:flex-initial"
            >
              <UserPlus className="size-4" aria-hidden="true" />
              Criar conta
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  const isPending = isSubmitting || createFeedbackMutation.isPending;

  return (
    <Card className="border-slate-200 bg-white shadow-none">
      <CardHeader className="border-b border-slate-100 pb-5">
        <CardTitle className="text-lg font-semibold text-slate-900">
          Adicionar avaliação
        </CardTitle>
        <CardDescription className="text-slate-600">
          {user
            ? `Publicando como ${user.firstName} ${user.lastName}`.trim()
            : "Compartilhe sua nota e opinião sobre este produto."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5"
        >
          {serverError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{serverError}</span>
            </div>
          ) : null}

          {successMessage ? (
            <output className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <span>{successMessage}</span>
            </output>
          ) : null}

          <div className="space-y-2">
            <Label className="text-slate-800">Sua nota</Label>
            <div className="flex flex-wrap items-center gap-3">
              <div
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50/70 p-1.5"
                onMouseLeave={() => setHoveredScore(0)}
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = star <= activeScore;
                  return (
                    <button
                      key={star}
                      type="button"
                      disabled={isPending}
                      onMouseEnter={() => setHoveredScore(star)}
                      onClick={() =>
                        setValue("score", star, {
                          shouldValidate: true,
                          shouldTouch: true,
                        })
                      }
                      aria-label={`Nota ${star} de 5`}
                      aria-pressed={scoreValue === star}
                      className="cursor-pointer rounded-md p-1.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:pointer-events-none disabled:opacity-50"
                    >
                      <Star
                        className={cn(
                          "size-6 transition-colors",
                          isFilled
                            ? "fill-amber-400 text-amber-400"
                            : "fill-transparent text-slate-300",
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              {activeScore > 0 ? (
                <span className="text-sm font-medium text-slate-700">
                  {activeScore}/5 · {SCORE_LABELS[activeScore]}
                </span>
              ) : (
                <span className="text-xs text-slate-500">
                  Selecione de 1 a 5 estrelas
                </span>
              )}
            </div>

            {errors.score ? (
              <p className="text-xs font-medium text-red-600">
                {errors.score.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="feedback-comment" className="text-slate-800">
                Comentário
              </Label>
              <span className="text-xs tabular-nums text-slate-400">
                {commentValue.length}/2000
              </span>
            </div>

            <textarea
              id="feedback-comment"
              rows={4}
              disabled={isPending}
              placeholder="Conte o que você achou do produto, pontos fortes e o que poderia melhorar..."
              aria-invalid={Boolean(errors.comment)}
              className={cn(
                "w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-3 focus:ring-emerald-600/15 disabled:cursor-not-allowed disabled:opacity-60",
                errors.comment &&
                  "border-red-400 focus:border-red-500 focus:ring-red-500/15",
              )}
              {...register("comment")}
            />

            {errors.comment ? (
              <p className="text-xs font-medium text-red-600">
                {errors.comment.message}
              </p>
            ) : null}
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isPending}
              className="h-10 rounded-lg bg-emerald-600 px-5 text-sm font-medium text-white shadow-none hover:bg-emerald-700"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Enviando...
                </>
              ) : (
                "Publicar avaliação"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
