"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPriceBRL } from "@/lib/utils";
import type { ProductItem } from "@/server/services/products";
import { ArrowUpRight, Layers, MessageSquare, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface ProductCardProps {
  product: ProductItem;
}

export function ProductCard({ product }: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const showImage = Boolean(product.imageUrl) && !imageError;
  const formattedPrice = formatPriceBRL(product.price);
  const feedbackCountLabel =
    product.feedbackCount === 1
      ? "1 comentário"
      : `${product.feedbackCount} comentários`;

  return (
    <Card className="group gap-0 overflow-hidden border-slate-200/90 bg-white py-0 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300/80 hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-slate-100 bg-slate-100">
        {showImage ? (
          <img
            src={product.imageUrl ?? ""}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 via-slate-50 to-emerald-50/70 px-4 text-center">
            <div className="flex size-10 items-center justify-center rounded-xl border border-emerald-200/70 bg-white/90 text-emerald-700 shadow-xs">
              <Layers className="size-5" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium tracking-wide text-slate-500">
              Prévia indisponível
            </span>
          </div>
        )}

        {product.score ? (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-emerald-700 shadow-xs backdrop-blur-xs">
            <Sparkles className="size-3" aria-hidden="true" />
            Destaque
          </span>
        ) : null}
      </div>

      <CardHeader className="gap-2 px-5 pt-5 pb-2">
        <CardTitle className="text-lg leading-snug font-semibold tracking-tight text-slate-900">
          <Link
            href={`/products/${product.id}`}
            className="inline-block transition-colors hover:text-emerald-700 focus-visible:text-emerald-700 focus-visible:underline focus-visible:outline-none"
          >
            {product.name}
          </Link>
        </CardTitle>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {formattedPrice ? (
            <p className="text-base font-bold tracking-tight text-emerald-700 tabular-nums">
              {formattedPrice}
            </p>
          ) : null}
          <Link
            href={`/products/${product.id}#feedbacks-heading`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-emerald-700"
          >
            <MessageSquare className="size-3.5" aria-hidden="true" />
            <span className="tabular-nums">{feedbackCountLabel}</span>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="flex-1 px-5 pb-4">
        <CardDescription className="line-clamp-3 text-sm leading-relaxed text-slate-600">
          {product.description ||
            "Nenhuma descrição informada para este produto."}
        </CardDescription>
      </CardContent>

      <CardFooter className="justify-between border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs">
        <Link
          href={`/products/${product.id}`}
          className="font-medium text-emerald-700 transition-colors hover:text-emerald-800"
        >
          Ver detalhes
        </Link>

        <a
          href={product.externalLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-slate-500 transition-colors hover:text-slate-900"
        >
          Acessar site
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </CardFooter>
    </Card>
  );
}
