"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ProductFeedbackItem } from "@/server/services/feedbacks";
import { format, formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { MessageSquare, Star } from "lucide-react";

interface FeedbackListProps {
  feedbacks: ProductFeedbackItem[];
}

function getDiceBearAvatarUrl(seed: string) {
  const params = new URLSearchParams({
    seed,
    backgroundColor: "059669,0f172a,334155,047857",
    textColor: "ffffff",
    fontSize: "40",
  });
  return `https://api.dicebear.com/9.x/initials/svg?${params.toString()}`;
}

export function FeedbackList({ feedbacks }: FeedbackListProps) {
  if (feedbacks.length === 0) {
    return (
      <Card className="border-dashed border-slate-300 bg-white/70 shadow-none">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <MessageSquare className="size-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            Nenhuma avaliação ainda
          </h3>
          <p className="mt-1 max-w-sm text-sm leading-relaxed text-slate-600">
            Seja a primeira pessoa a compartilhar sua experiência e ajudar
            outros usuários a conhecer este produto.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {feedbacks.map((feedback) => {
        const fullName =
          `${feedback.author.firstName} ${feedback.author.lastName}`.trim() ||
          "Usuário";
        const avatarSeed =
          feedback.author.email || feedback.author.id || fullName;
        const createdDate = new Date(feedback.createdAt);
        const relativeDate = formatDistanceToNow(createdDate, {
          addSuffix: true,
          locale: ptBR,
        });
        const fullDate = format(createdDate, "dd 'de' MMMM 'de' yyyy, HH:mm", {
          locale: ptBR,
        });

        return (
          <Card
            key={feedback.id}
            className="border-slate-200 bg-white shadow-none transition-colors hover:border-slate-300"
          >
            <CardContent className="space-y-3.5 py-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={getDiceBearAvatarUrl(avatarSeed)}
                    alt={`Avatar de ${fullName}`}
                    className="size-10 shrink-0 rounded-full border border-slate-200 bg-slate-100 object-cover"
                    loading="lazy"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {fullName}
                      </p>
                      {feedback.source === "external" ? (
                        <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                          Do produto
                        </span>
                      ) : null}
                    </div>
                    <time
                      dateTime={feedback.createdAt}
                      title={fullDate}
                      className="text-xs text-slate-500"
                    >
                      {relativeDate}
                    </time>
                  </div>
                </div>

                <div
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1"
                  aria-label={`Nota ${feedback.score} de 5`}
                >
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "size-3.5",
                          star <= feedback.score
                            ? "fill-amber-400 text-amber-400"
                            : "fill-slate-200 text-slate-200",
                        )}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-slate-700">
                    {feedback.score}/5
                  </span>
                </div>
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {feedback.comment}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
