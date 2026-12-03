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
  source: "engageai" | "external";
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
  author_name: string | null;
  source: string | null;
  accounts: RawAccountRow | RawAccountRow[] | null;
}

const FEEDBACK_COLUMNS =
  "id, score, comment, created_at, product_id, author_name, source, accounts:created_by (id, first_name, last_name, email)";

function mapFeedbackRow(row: RawFeedbackRow): ProductFeedbackItem {
  const account = Array.isArray(row.accounts) ? row.accounts[0] : row.accounts;
  const isExternal = row.source === "external" || !account;

  return {
    id: row.id,
    score: row.score,
    comment: row.comment,
    createdAt: row.created_at,
    productId: row.product_id,
    source: isExternal ? "external" : "engageai",
    author: {
      id: account?.id ?? "",
      firstName:
        account?.first_name ??
        (row.author_name?.trim() || "Cliente do produto"),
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
    .select(FEEDBACK_COLUMNS)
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
      source: "engageai",
    })
    .select(FEEDBACK_COLUMNS)
    .single();

  if (insertError) {
    if (insertError.code === "23503") {
      throw new ProductNotFoundError();
    }
    throw new Error(`Erro ao salvar avaliação: ${insertError.message}`);
  }

  return mapFeedbackRow(data as RawFeedbackRow);
}

export interface ExternalFeedbackInput {
  score: number;
  comment: string;
  authorName?: string;
  externalReviewId?: string;
  createdAt?: string;
}

export interface ImportExternalFeedbacksResult {
  importedCount: number;
  skippedCount: number;
  feedbacks: ProductFeedbackItem[];
}

export async function importExternalProductFeedbacks(
  productId: string,
  reviews: ExternalFeedbackInput[],
): Promise<ImportExternalFeedbacksResult> {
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

  if (reviews.length === 0) {
    return { importedCount: 0, skippedCount: 0, feedbacks: [] };
  }

  const externalIds = reviews
    .map((r) => r.externalReviewId)
    .filter((id): id is string => Boolean(id));

  const existingIds = new Set<string>();
  if (externalIds.length > 0) {
    const { data: existingRows, error: existingError } = await supabase
      .from("products_feedbacks")
      .select("external_review_id")
      .eq("product_id", productId)
      .in("external_review_id", externalIds);

    if (existingError) {
      throw new Error(
        `Erro ao verificar avaliações duplicadas: ${existingError.message}`,
      );
    }

    for (const row of existingRows ?? []) {
      if (row.external_review_id) {
        existingIds.add(row.external_review_id);
      }
    }
  }

  const seenInBatch = new Set<string>();
  const rowsToInsert: Array<{
    id: string;
    score: number;
    comment: string;
    created_at: string;
    created_by: null;
    product_id: string;
    author_name: string;
    source: "external";
    external_review_id: string | null;
  }> = [];

  for (const review of reviews) {
    const extId = review.externalReviewId?.trim() || null;
    if (extId) {
      if (existingIds.has(extId) || seenInBatch.has(extId)) {
        continue;
      }
      seenInBatch.add(extId);
    }

    rowsToInsert.push({
      id: nanoid(),
      score: Math.min(5, Math.max(1, Math.round(review.score))),
      comment: review.comment.trim(),
      created_at: review.createdAt || new Date().toISOString(),
      created_by: null,
      product_id: productId,
      author_name: review.authorName?.trim() || "Cliente do produto",
      source: "external",
      external_review_id: extId,
    });
  }

  const skippedCount = reviews.length - rowsToInsert.length;

  if (rowsToInsert.length === 0) {
    return { importedCount: 0, skippedCount, feedbacks: [] };
  }

  const { data: insertedData, error: insertError } = await supabase
    .from("products_feedbacks")
    .insert(rowsToInsert)
    .select(FEEDBACK_COLUMNS);

  if (insertError) {
    throw new Error(
      `Erro ao importar avaliações externas: ${insertError.message}`,
    );
  }

  const feedbacks = ((insertedData ?? []) as RawFeedbackRow[]).map(
    mapFeedbackRow,
  );

  return {
    importedCount: feedbacks.length,
    skippedCount,
    feedbacks,
  };
}
