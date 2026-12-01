import { getProductDetailsWithFeedbacks } from "@/server/services/feedbacks";
import { NextResponse } from "next/server";

export async function GET(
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

    return NextResponse.json(details, { status: 200 });
  } catch (error) {
    console.error("[GET /api/v1/products/[id]] Unexpected error:", error);
    return NextResponse.json(
      {
        error:
          "Não foi possível carregar os detalhes do produto. Tente novamente.",
      },
      { status: 500 },
    );
  }
}
