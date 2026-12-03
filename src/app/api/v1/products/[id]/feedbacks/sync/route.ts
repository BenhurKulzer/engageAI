import { extractReviewsFromProductUrl } from "@/server/services/external-reviews";
import {
  ProductNotFoundError,
  getProductDetailsWithFeedbacks,
  importExternalProductFeedbacks,
} from "@/server/services/feedbacks";
import { generateProductAiSummary } from "@/server/services/product-ai-summary";
import { NextResponse } from "next/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const details = await getProductDetailsWithFeedbacks(id);

    if (!details) {
      return NextResponse.json(
        { error: "Produto não encontrado." },
        { status: 404 },
      );
    }

    const extracted = await extractReviewsFromProductUrl(
      details.product.externalLink,
    );

    if (extracted.reviews.length === 0) {
      return NextResponse.json(
        {
          importedCount: 0,
          skippedCount: 0,
          feedbacks: [],
          message:
            extracted.reason ??
            "Nenhuma avaliação encontrada na página do produto.",
        },
        { status: 200 },
      );
    }

    const result = await importExternalProductFeedbacks(id, extracted.reviews);

    if (result.importedCount > 0) {
      try {
        await generateProductAiSummary(id, { forceRefresh: true });
      } catch (summaryError) {
        console.warn(
          "[POST /api/v1/products/[id]/feedbacks/sync] Failed to refresh AI summary:",
          summaryError,
        );
      }
    }

    return NextResponse.json(
      {
        message:
          result.importedCount > 0
            ? `${result.importedCount} avaliação(ões) do produto importada(s) com sucesso.`
            : "As avaliações encontradas no produto já foram importadas.",
        ...result,
      },
      { status: result.importedCount > 0 ? 201 : 200 },
    );
  } catch (error) {
    if (error instanceof ProductNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }

    console.error(
      "[POST /api/v1/products/[id]/feedbacks/sync] Unexpected error:",
      error,
    );
    return NextResponse.json(
      {
        error: "Não foi possível buscar os comentários do produto no momento.",
      },
      { status: 500 },
    );
  }
}
