import { ProductNotFoundError } from "@/server/services/feedbacks";
import {
  AiSummaryConfigurationError,
  generateProductAiSummary,
} from "@/server/services/product-ai-summary";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const forceRefresh = searchParams.get("refresh") === "true";

  try {
    const result = await generateProductAiSummary(id, { forceRefresh });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof ProductNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }

    if (error instanceof AiSummaryConfigurationError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }

    console.error(
      "[GET /api/v1/products/[id]/summary] Unexpected error:",
      error,
    );
    return NextResponse.json(
      {
        error: "Não foi possível gerar o resumo por IA no momento.",
      },
      { status: 500 },
    );
  }
}
