"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ProductAiSummaryResult } from "@/server/services/product-ai-summary";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";

interface ProductAiSummaryProps {
  productId: string;
  feedbackCount: number;
  latestFeedbackId: string | null;
}

async function fetchProductAiSummary(
  productId: string,
  forceRefresh = false,
): Promise<ProductAiSummaryResult> {
  const url = forceRefresh
    ? `/api/v1/products/${productId}/summary?refresh=true`
    : `/api/v1/products/${productId}/summary`;

  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => ({}))) as
    | ProductAiSummaryResult
    | { error?: string };

  if (!response.ok) {
    const message =
      "error" in payload && payload.error
        ? payload.error
        : "Não foi possível gerar o resumo por IA.";
    throw new Error(message);
  }

  return payload as ProductAiSummaryResult;
}

export function ProductAiSummary({
  productId,
  feedbackCount,
  latestFeedbackId,
}: ProductAiSummaryProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "product-ai-summary",
      productId,
      feedbackCount,
      latestFeedbackId,
    ],
    queryFn: () => fetchProductAiSummary(productId, false),
    enabled: feedbackCount > 0,
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });

  const handleManualRefresh = async () => {
    if (isRefreshing || feedbackCount === 0) return;
    setIsRefreshing(true);
    try {
      await fetchProductAiSummary(productId, true);
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <section aria-labelledby="ai-summary-heading" className="mt-8">
      <Card className="relative overflow-hidden border-emerald-200/90 bg-gradient-to-br from-emerald-50/75 via-white to-teal-50/50 py-0 shadow-none">
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"
        />

        <CardContent className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
                <Sparkles className="size-4" aria-hidden="true" />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="ai-summary-heading"
                  className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg"
                >
                  Resumo das avaliações
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/80 bg-emerald-100/80 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-800 uppercase">
                  <Sparkles className="size-3" aria-hidden="true" />
                  IA
                </span>
              </div>
            </div>

            {feedbackCount > 0 && !isLoading ? (
              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-white/80 px-2.5 py-1.5 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={cn("size-3.5", isRefreshing && "animate-spin")}
                  aria-hidden="true"
                />
                {isRefreshing ? "Atualizando..." : "Atualizar resumo"}
              </button>
            ) : null}
          </div>

          {feedbackCount === 0 ? (
            <p className="text-sm leading-relaxed text-slate-600">
              Ainda não há avaliações suficientes para gerar um resumo por IA.
              Assim que os primeiros comentários forem publicados, a IA
              sintetizará os principais pontos aqui.
            </p>
          ) : isLoading ? (
            <div className="space-y-2.5" aria-live="polite">
              <p className="text-xs font-medium text-emerald-700">
                Analisando {feedbackCount}{" "}
                {feedbackCount === 1 ? "avaliação" : "avaliações"} com
                inteligência artificial...
              </p>
              <div className="space-y-2">
                <div className="h-3.5 w-full animate-pulse rounded bg-emerald-100/80" />
                <div className="h-3.5 w-11/12 animate-pulse rounded bg-emerald-100/70" />
                <div className="h-3.5 w-3/4 animate-pulse rounded bg-emerald-100/60" />
              </div>
            </div>
          ) : isError ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-3 text-sm text-amber-900"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <span>
                  {error instanceof Error
                    ? error.message
                    : "Não foi possível gerar o resumo por IA no momento."}
                </span>
              </div>
              <button
                type="button"
                onClick={() => refetch()}
                className="cursor-pointer rounded-md border border-amber-300 bg-white px-2.5 py-1 text-xs font-medium text-amber-900 transition-colors hover:bg-amber-100/60"
              >
                Tentar novamente
              </button>
            </div>
          ) : data?.summary ? (
            <div className="space-y-3">
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                {data.summary}
              </p>
              <p className="text-xs text-slate-500">
                Gerado automaticamente por IA com base em{" "}
                <span className="font-medium text-slate-700">
                  {data.feedbackCount}{" "}
                  {data.feedbackCount === 1 ? "avaliação" : "avaliações"}
                </span>
                .
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}
