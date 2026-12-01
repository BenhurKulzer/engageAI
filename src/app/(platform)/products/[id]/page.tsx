import { ProductDetailView } from "@/components/feedback/product-detail-view";
import { getSession } from "@/lib/auth/session";
import { getProductDetailsWithFeedbacks } from "@/server/services/feedbacks";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const details = await getProductDetailsWithFeedbacks(id);

  if (!details) {
    return {
      title: "Produto não encontrado — engageAI",
    };
  }

  return {
    title: `${details.product.name} — engageAI`,
    description:
      details.product.description ??
      `Confira as avaliações de ${details.product.name} no engageAI.`,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;
  const [session, details] = await Promise.all([
    getSession(),
    getProductDetailsWithFeedbacks(id),
  ]);

  if (!details) {
    notFound();
  }

  return (
    <div className="min-h-[100dvh] bg-background">
      <ProductDetailView
        product={details.product}
        feedbacks={details.feedbacks}
        stats={details.stats}
        user={session}
      />
    </div>
  );
}
