"use client";

import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import type { ListProductsResult } from "@/server/services/products";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2, PackageOpen, RefreshCw } from "lucide-react";
import { useEffect, useRef } from "react";

const PAGE_LIMIT = 12;

async function fetchProductsPage(page: number): Promise<ListProductsResult> {
  const response = await fetch(
    `/api/v1/products?page=${page}&limit=${PAGE_LIMIT}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error("Não foi possível carregar os produtos.");
  }

  return response.json() as Promise<ListProductsResult>;
}

function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      aria-label="Carregando produtos"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders
          key={index}
          className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs"
        >
          <div className="aspect-[16/10] w-full animate-pulse bg-slate-200/70" />
          <div className="space-y-3 p-5">
            <div className="h-5 w-2/3 animate-pulse rounded-md bg-slate-200/80" />
            <div className="space-y-2">
              <div className="h-3.5 w-full animate-pulse rounded-md bg-slate-100" />
              <div className="h-3.5 w-5/6 animate-pulse rounded-md bg-slate-100" />
            </div>
          </div>
          <div className="flex justify-between border-t border-slate-100 bg-slate-50/60 px-5 py-3">
            <div className="h-3.5 w-20 animate-pulse rounded bg-slate-200/70" />
            <div className="h-3.5 w-20 animate-pulse rounded bg-slate-200/70" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductGrid() {
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["products"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => fetchProductsPage(pageParam),
    getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
  });

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || !hasNextPage || isFetchingNextPage) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchNextPage();
        }
      },
      { rootMargin: "240px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  if (isLoading) {
    return <ProductGridSkeleton count={6} />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
        <p className="text-base font-semibold text-slate-900">
          Erro ao carregar produtos
        </p>
        <p className="mt-1.5 max-w-md text-sm text-slate-600">
          Não foi possível buscar a vitrine no momento. Tente novamente em
          instantes.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => void refetch()}
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Tentar novamente
        </Button>
      </div>
    );
  }

  const products = data?.pages.flatMap((page) => page.items) ?? [];

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/80 px-6 py-20 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl border border-emerald-200/80 bg-emerald-50 text-emerald-700">
          <PackageOpen className="size-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-900">
          Nenhum produto cadastrado ainda
        </h2>
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
          Assim que novos produtos forem adicionados à plataforma, eles
          aparecerão automaticamente aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {isFetchingNextPage ? <ProductGridSkeleton count={3} /> : null}

      <div
        ref={loadMoreRef}
        className="flex flex-col items-center justify-center gap-3 pt-2"
      >
        {hasNextPage ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => void fetchNextPage()}
            disabled={isFetchingNextPage}
            className="border-slate-300 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-800"
          >
            {isFetchingNextPage ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Carregando mais produtos...
              </>
            ) : (
              "Carregar mais"
            )}
          </Button>
        ) : (
          <p className="text-xs font-medium tracking-wide text-slate-400">
            Todos os produtos foram carregados.
          </p>
        )}
      </div>
    </div>
  );
}
