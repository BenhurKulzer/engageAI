import { ProductGrid } from "@/components/products/product-grid";

export default function HomePage() {
  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <main className="mx-auto max-w-6xl px-6 py-12 sm:px-8 lg:py-16">
        <section className="animate-enter mb-10 max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1 text-xs font-medium text-emerald-800">
            <span className="size-1.5 rounded-full bg-emerald-600" />
            Vitrine pública de produtos
          </span>

          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Descubra produtos e compartilhe feedback real
          </h1>

          <p className="text-base leading-relaxed text-slate-600">
            Explore os produtos cadastrados na plataforma, acesse os detalhes de
            cada solução e acompanhe o que está sendo construído.
          </p>
        </section>

        <ProductGrid />
      </main>
    </div>
  );
}
