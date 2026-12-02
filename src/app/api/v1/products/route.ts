import {
  createProductSchema,
  listProductsQuerySchema,
} from "@/lib/validations/product";
import { createProduct, listProducts } from "@/server/services/products";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = listProductsQuerySchema.safeParse({
    page: searchParams.get("page") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Parâmetros de paginação inválidos.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const result = await listProducts(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("[GET /api/v1/products] Unexpected error:", error);
    return NextResponse.json(
      {
        error: "Não foi possível carregar os produtos no momento.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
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

  const parsed = createProductSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Dados inválidos. Verifique os campos informados.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const { product, created } = await createProduct(parsed.data);
    return NextResponse.json(
      {
        message: created
          ? "Produto criado com sucesso."
          : "Produto atualizado com sucesso.",
        product,
      },
      { status: created ? 201 : 200 },
    );
  } catch (error) {
    console.error("[POST /api/v1/products] Unexpected error:", error);
    return NextResponse.json(
      {
        error: "Não foi possível criar o produto no momento. Tente novamente.",
      },
      { status: 500 },
    );
  }
}
