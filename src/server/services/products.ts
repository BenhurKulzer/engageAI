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
  price: number | null;
  score: boolean;
  feedbackCount: number;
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
  price: number | string | null;
  score: boolean;
  products_feedbacks?: Array<{ count: number }> | null;
  created_at: string;
  updated_at: string;
}

const PRODUCT_COLUMNS =
  "id, name, description, image_url, external_link, price, score, created_at, updated_at";

const PRODUCT_LIST_COLUMNS = `${PRODUCT_COLUMNS}, products_feedbacks(count)`;

function mapProductRow(row: ProductRow): ProductItem {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    imageUrl: row.image_url,
    externalLink: row.external_link,
    price:
      row.price !== null && row.price !== undefined ? Number(row.price) : null,
    score: row.score,
    feedbackCount: Array.isArray(row.products_feedbacks)
      ? Number(row.products_feedbacks[0]?.count ?? 0)
      : 0,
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
    .select(PRODUCT_LIST_COLUMNS, { count: "exact" })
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

export interface CreateProductResult {
  product: ProductItem;
  created: boolean;
}

export async function createProduct(
  input: CreateProductInput,
): Promise<CreateProductResult> {
  const supabase = createSupabaseAdminClient();
  const now = new Date().toISOString();
  const imageUrl = input.image ?? input.image_url;

  const { data: existing, error: findError } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("external_link", input.external_link)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (findError) {
    throw new Error(
      `Erro ao verificar produto existente: ${findError.message}`,
    );
  }

  if (existing) {
    const existingRow = existing as ProductRow;
    const { data, error } = await supabase
      .from("products")
      .update({
        name: input.name,
        description: input.description ?? existingRow.description,
        image_url: imageUrl ?? existingRow.image_url,
        price: input.price !== undefined ? input.price : existingRow.price,
        updated_at: now,
      })
      .eq("id", existingRow.id)
      .select(PRODUCT_COLUMNS)
      .single();

    if (error) {
      throw new Error(`Erro ao atualizar produto: ${error.message}`);
    }

    return {
      product: mapProductRow(data as ProductRow),
      created: false,
    };
  }

  const id = nanoid();

  const { data, error } = await supabase
    .from("products")
    .insert({
      id,
      name: input.name,
      description: input.description ?? null,
      image_url: imageUrl ?? null,
      external_link: input.external_link,
      price: input.price ?? null,
      score: input.score,
      created_at: now,
      updated_at: now,
    })
    .select(PRODUCT_COLUMNS)
    .single();

  if (error) {
    throw new Error(`Erro ao criar produto: ${error.message}`);
  }

  return {
    product: mapProductRow(data as ProductRow),
    created: true,
  };
}
