import { getSession } from "@/lib/auth/session";
import { createFeedbackSchema } from "@/lib/validations/feedback";
import {
  ProductNotFoundError,
  createProductFeedback,
} from "@/server/services/feedbacks";
import { generateProductAiSummary } from "@/server/services/product-ai-summary";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      {
        error: "Você precisa estar autenticado para enviar uma avaliação.",
      },
      { status: 401 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: "Corpo da requisição inválido. Envie um JSON válido.",
      },
      { status: 400 },
    );
  }

  const parsed = createFeedbackSchema.safeParse(body);

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return NextResponse.json(
      {
        error: "Dados inválidos. Verifique os campos informados.",
        fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const { id } = await params;
    const feedback = await createProductFeedback({
      productId: id,
      accountId: session.id,
      score: parsed.data.score,
      comment: parsed.data.comment,
    });

    try {
      await generateProductAiSummary(id, { forceRefresh: true });
    } catch (summaryError) {
      console.warn(
        "[POST /api/v1/products/[id]/feedbacks] Failed to refresh AI summary:",
        summaryError,
      );
    }

    return NextResponse.json(
      {
        message: "Avaliação adicionada com sucesso.",
        feedback,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ProductNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }

    console.error(
      "[POST /api/v1/products/[id]/feedbacks] Unexpected error:",
      error,
    );
    return NextResponse.json(
      {
        error:
          "Não foi possível salvar sua avaliação no momento. Tente novamente.",
      },
      { status: 500 },
    );
  }
}
