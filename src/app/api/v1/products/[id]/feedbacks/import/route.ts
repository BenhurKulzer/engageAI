import { importExternalFeedbacksSchema } from "@/lib/validations/feedback";
import {
  ProductNotFoundError,
  importExternalProductFeedbacks,
} from "@/server/services/feedbacks";
import { generateProductAiSummary } from "@/server/services/product-ai-summary";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisição inválido. Envie um JSON válido." },
      { status: 400 },
    );
  }

  const parsed = importExternalFeedbacksSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Dados inválidos. Verifique as avaliações enviadas.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const { id } = await params;
    const result = await importExternalProductFeedbacks(
      id,
      parsed.data.feedbacks.map((item) => ({
        score: item.score,
        comment: item.comment,
        authorName: item.author_name,
        externalReviewId: item.external_review_id,
        createdAt: item.created_at,
      })),
    );

    if (result.importedCount > 0) {
      try {
        await generateProductAiSummary(id, { forceRefresh: true });
      } catch (summaryError) {
        console.warn(
          "[POST /api/v1/products/[id]/feedbacks/import] Failed to refresh AI summary:",
          summaryError,
        );
      }
    }

    return NextResponse.json(
      {
        message:
          result.importedCount > 0
            ? `${result.importedCount} avaliação(ões) importada(s) com sucesso.`
            : "Nenhuma avaliação nova para importar (todas já estavam cadastradas).",
        ...result,
      },
      { status: result.importedCount > 0 ? 201 : 200 },
    );
  } catch (error) {
    if (error instanceof ProductNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }

    console.error(
      "[POST /api/v1/products/[id]/feedbacks/import] Unexpected error:",
      error,
    );
    return NextResponse.json(
      { error: "Não foi possível importar as avaliações no momento." },
      { status: 500 },
    );
  }
}
