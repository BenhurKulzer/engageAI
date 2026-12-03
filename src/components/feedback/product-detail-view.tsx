"use client";

import { FeedbackForm } from "@/components/feedback/feedback-form";
import { FeedbackList } from "@/components/feedback/feedback-list";
import { ProductAiSummary } from "@/components/feedback/product-ai-summary";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { SessionUser } from "@/lib/auth/session";
import { cn, formatPriceBRL } from "@/lib/utils";
import type {
  ProductDetail,
  ProductFeedbackItem,
  ProductFeedbackStats,
} from "@/server/services/feedbacks";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  ImageOff,
  Loader2,
  MessageSquare,
  Star,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface ProductDetailViewProps {
  product: ProductDetail;
  feedbacks: ProductFeedbackItem[];
  stats: ProductFeedbackStats;
  user: SessionUser | null;
}

export function ProductDetailView({
  product,
  feedbacks,
  stats,
  user,
}: ProductDetailViewProps) {
  const router = useRouter();
  const [imageError, setImageError] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<{
    text: string;
    tone: "info" | "error";
  } | null>(null);
  const showImage = Boolean(product.imageUrl) && !imageError;
  const formattedPrice = formatPriceBRL(product.price);

  async function handleSyncExternalReviews() {
    setIsSyncing(true);
    setSyncMessage(null);
    try {
      const response = await fetch(
        `/api/v1/products/${product.id}/feedbacks/sync`,
        { method: "POST" },
      );
      const data = (await response.json()) as {
        message?: string;
        error?: string;
        importedCount?: number;
      };

      if (!response.ok) {
        setSyncMessage({
          text: data.error ?? "Não foi possível buscar comentários do produto.",
          tone: "error",
        });
        return;
      }

      setSyncMessage({
        text: data.message ?? "Sincronização concluída.",
        tone: "info",
      });

      if ((data.importedCount ?? 0) > 0) {
        router.refresh();
      }
    } catch {
      setSyncMessage({
        text: "Erro de conexão ao buscar comentários do produto.",
        tone: "error",
      });
    } finally {
      setIsSyncing(false);
    }
  }

  const feedbackCountLabel =
    stats.total === 0
      ? "Nenhuma avaliação"
      : stats.total === 1
        ? "1 avaliação"
        : `${stats.total} avaliações`;

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar para produtos
        </Link>
      </nav>

      <Card className="animate-enter overflow-hidden border-slate-200 bg-white py-0 shadow-none">
        <div className="grid gap-0 md:grid-cols-[300px_1fr]">
          <div className="relative flex aspect-video items-center justify-center overflow-hidden border-b border-slate-200 bg-slate-100 md:aspect-auto md:min-h-[260px] md:border-r md:border-b-0">
            {showImage ? (
              <img
                src={product.imageUrl ?? undefined}
                alt={product.name}
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-400">
                <ImageOff className="size-8" aria-hidden="true" />
                <span className="text-xs font-medium">Sem imagem</span>
              </div>
            )}
          </div>

          <CardContent className="flex flex-col justify-between gap-6 p-6 sm:p-8">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <Star
                    className="size-3.5 fill-emerald-600 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">
                    {stats.total > 0 ? stats.averageScore.toFixed(1) : "—"}
                  </span>
                  <span className="font-normal text-emerald-700">
                    ({feedbackCountLabel})
                  </span>
                </div>

                {stats.total > 0 ? (
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`Média ${stats.averageScore} de 5 estrelas`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "size-4",
                          star <= Math.round(stats.averageScore)
                            ? "fill-amber-400 text-amber-400"
                            : "fill-slate-200 text-slate-200",
                        )}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                  {product.name}
                </h1>
                {formattedPrice ? (
                  <p className="text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">
                    {formattedPrice}
                  </p>
                ) : null}
                {product.description ? (
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
                    {product.description}
                  </p>
                ) : (
                  <p className="text-sm italic text-slate-400">
                    Este produto ainda não possui descrição detalhada.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
              <a
                href={product.externalLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800"
              >
                Visitar produto
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            </div>
          </CardContent>
        </div>
      </Card>

      <ProductAiSummary
        productId={product.id}
        feedbackCount={stats.total}
        latestFeedbackId={feedbacks[0]?.id ?? null}
      />

      <section aria-labelledby="feedbacks-heading" className="mt-10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MessageSquare
              className="size-5 text-emerald-600"
              aria-hidden="true"
            />
            <h2
              id="feedbacks-heading"
              className="text-xl font-semibold tracking-tight text-slate-900"
            >
              Avaliações da comunidade
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium tabular-nums text-slate-600">
              {stats.total}
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSyncExternalReviews}
            disabled={isSyncing}
            className="gap-1.5 border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            {isSyncing ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="size-3.5" aria-hidden="true" />
            )}
            {isSyncing ? "Buscando..." : "Buscar do produto"}
          </Button>
        </div>

        {syncMessage ? (
          <output
            className={cn(
              "block rounded-lg border px-3.5 py-2.5 text-sm",
              syncMessage.tone === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-slate-200 bg-slate-50 text-slate-700",
            )}
          >
            {syncMessage.text}
          </output>
        ) : null}

        <FeedbackList feedbacks={feedbacks} />
      </section>

      <section aria-label="Nova avaliação" className="mt-8">
        <FeedbackForm
          productId={product.id}
          isAuthenticated={Boolean(user)}
          user={user}
        />
      </section>
    </main>
  );
}
