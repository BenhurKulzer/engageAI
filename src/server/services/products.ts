import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type {
  CreateProductInput,
  ListProductsQuery,
} from "@/lib/validations/product";
import { nanoid } from "nanoid";

export interface ProductItem {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  externalLink: string;
  score: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ListProductsResult {
  items: ProductItem[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
  nextPage: number | null;
}

interface ProductRow {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  external_link: string;
  score: boolean;
  created_at: string;
  updated_at: string;
}

const PRODUCT_COLUMNS =
  "id, name, description, image_url, external_link, score, created_at, updated_at";

function mapProductRow(row: ProductRow): ProductItem {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    imageUrl: row.image_url,
    externalLink: row.external_link,
    score: row.score,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listProducts({
  page,
  limit,
}: ListProductsQuery): Promise<ListProductsResult> {
  const supabase = createSupabaseAdminClient();
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const { data, count, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, to);

  if (error) {
    if (error.code === "PGRST103") {
      return {
        items: [],
        page,
        limit,
        total: count ?? 0,
        hasMore: false,
        nextPage: null,
      };
    }

    throw new Error(`Erro ao listar produtos: ${error.message}`);
  }

  const items = (data ?? []).map((row) => mapProductRow(row as ProductRow));
  const total = count ?? 0;
  const hasMore = from + items.length < total;

  return {
    items,
    page,
    limit,
    total,
    hasMore,
    nextPage: hasMore ? page + 1 : null,
  };
}

export async function createProduct(
  input: CreateProductInput,
): Promise<ProductItem> {
  const supabase = createSupabaseAdminClient();
  const id = nanoid();
  const now = new Date().toISOString();
  const imageUrl = input.image ?? input.image_url ?? null;

  const { data, error } = await supabase
    .from("products")
    .insert({
      id,
      name: input.name,
      description: input.description ?? null,
      image_url: imageUrl,
      external_link: input.external_link,
      score: input.score,
      created_at: now,
      updated_at: now,
    })
    .select(PRODUCT_COLUMNS)
    .single();

  if (error) {
    throw new Error(`Erro ao criar produto: ${error.message}`);
  }

  return mapProductRow(data as ProductRow);
}
