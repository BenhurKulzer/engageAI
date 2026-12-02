import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { nanoid } from "nanoid";

export class ProductNotFoundError extends Error {
  constructor(message = "Produto não encontrado.") {
    super(message);
    this.name = "ProductNotFoundError";
  }
}

export interface ProductDetail {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  externalLink: string;
  price: number | null;
  score: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FeedbackAuthor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface ProductFeedbackItem {
  id: string;
  score: number;
  comment: string;
  createdAt: string;
  productId: string;
  author: FeedbackAuthor;
}

export interface ProductFeedbackStats {
  total: number;
  averageScore: number;
}

export interface ProductDetailsWithFeedbacks {
  product: ProductDetail;
  feedbacks: ProductFeedbackItem[];
  stats: ProductFeedbackStats;
}

interface RawAccountRow {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
}

interface RawFeedbackRow {
  id: string;
  score: number;
  comment: string;
  created_at: string;
  product_id: string;
  accounts: RawAccountRow | RawAccountRow[] | null;
}

function mapFeedbackRow(row: RawFeedbackRow): ProductFeedbackItem {
  const account = Array.isArray(row.accounts) ? row.accounts[0] : row.accounts;

  return {
    id: row.id,
    score: row.score,
    comment: row.comment,
    createdAt: row.created_at,
    productId: row.product_id,
    author: {
      id: account?.id ?? "",
      firstName: account?.first_name ?? "Usuário",
      lastName: account?.last_name ?? "",
      email: account?.email ?? "",
    },
  };
}

export async function getProductDetailsWithFeedbacks(
  productId: string,
): Promise<ProductDetailsWithFeedbacks | null> {
  const supabase = createSupabaseAdminClient();

  const { data: productData, error: productError } = await supabase
    .from("products")
    .select(
      "id, name, description, image_url, external_link, price, score, created_at, updated_at",
    )
    .eq("id", productId)
    .maybeSingle();

  if (productError) {
    throw new Error(`Erro ao buscar produto: ${productError.message}`);
  }

  if (!productData) {
    return null;
  }

  const { data: feedbacksData, error: feedbacksError } = await supabase
    .from("products_feedbacks")
    .select(
      "id, score, comment, created_at, product_id, accounts:created_by (id, first_name, last_name, email)",
    )
    .eq("product_id", productId)
    .order("created_at", { ascending: false });

  if (feedbacksError) {
    throw new Error(`Erro ao buscar avaliações: ${feedbacksError.message}`);
  }

  const feedbacks = ((feedbacksData ?? []) as RawFeedbackRow[]).map(
    mapFeedbackRow,
  );

  const total = feedbacks.length;
  const sum = feedbacks.reduce((acc, item) => acc + item.score, 0);
  const averageScore = total > 0 ? Math.round((sum / total) * 10) / 10 : 0;

  return {
    product: {
      id: productData.id,
      name: productData.name,
      description: productData.description,
      imageUrl: productData.image_url,
      externalLink: productData.external_link,
      price:
        productData.price !== null && productData.price !== undefined
          ? Number(productData.price)
          : null,
      score: productData.score,
      createdAt: productData.created_at,
      updatedAt: productData.updated_at,
    },
    feedbacks,
    stats: {
      total,
      averageScore,
    },
  };
}

export interface CreateProductFeedbackParams {
  productId: string;
  accountId: string;
  score: number;
  comment: string;
}

export async function createProductFeedback({
  productId,
  accountId,
  score,
  comment,
}: CreateProductFeedbackParams): Promise<ProductFeedbackItem> {
  const supabase = createSupabaseAdminClient();

  const { data: existingProduct, error: productError } = await supabase
    .from("products")
    .select("id")
    .eq("id", productId)
    .maybeSingle();

  if (productError) {
    throw new Error(`Erro ao verificar produto: ${productError.message}`);
  }

  if (!existingProduct) {
    throw new ProductNotFoundError();
  }

  const id = nanoid();
  const createdAt = new Date().toISOString();

  const { data, error: insertError } = await supabase
    .from("products_feedbacks")
    .insert({
      id,
      score,
      comment,
      created_at: createdAt,
      created_by: accountId,
      product_id: productId,
    })
    .select(
      "id, score, comment, created_at, product_id, accounts:created_by (id, first_name, last_name, email)",
    )
    .single();

  if (insertError) {
    if (insertError.code === "23503") {
      throw new ProductNotFoundError();
    }
    throw new Error(`Erro ao salvar avaliação: ${insertError.message}`);
  }

  return mapFeedbackRow(data as RawFeedbackRow);
}
