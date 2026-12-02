import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { mastra } from "@/mastra";
import {
  ProductNotFoundError,
  getProductDetailsWithFeedbacks,
} from "@/server/services/feedbacks";

export class AiSummaryConfigurationError extends Error {
  constructor(
    message = "Resumo por IA indisponível: OPENROUTER_API_KEY não configurada.",
  ) {
    super(message);
    this.name = "AiSummaryConfigurationError";
  }
}

export interface ProductAiSummaryResult {
  summary: string | null;
  feedbackCount: number;
  averageScore: number;
  generatedAt: string | null;
}

interface StoredProductSummaryRow {
  ai_summary: string | null;
  ai_summary_signature: string | null;
  ai_summary_updated_at: string | null;
}

export async function generateProductAiSummary(
  productId: string,
  options?: { forceRefresh?: boolean },
): Promise<ProductAiSummaryResult> {
  const details = await getProductDetailsWithFeedbacks(productId);

  if (!details) {
    throw new ProductNotFoundError();
  }

  const { product, feedbacks, stats } = details;
  const supabase = createSupabaseAdminClient();

  if (feedbacks.length === 0) {
    await supabase
      .from("products")
      .update({
        ai_summary: null,
        ai_summary_signature: null,
        ai_summary_updated_at: null,
      })
      .eq("id", productId);

    return {
      summary: null,
      feedbackCount: 0,
      averageScore: 0,
      generatedAt: null,
    };
  }

  const signature = `${stats.total}:${feedbacks[0]?.id ?? ""}`;

  if (!options?.forceRefresh) {
    const { data: storedData, error: storedError } = await supabase
      .from("products")
      .select("ai_summary, ai_summary_signature, ai_summary_updated_at")
      .eq("id", productId)
      .maybeSingle();

    if (storedError) {
      throw new Error(
        `Erro ao consultar resumo salvo do produto: ${storedError.message}`,
      );
    }

    const stored = storedData as StoredProductSummaryRow | null;
    if (stored?.ai_summary && stored.ai_summary_signature === signature) {
      return {
        summary: stored.ai_summary,
        feedbackCount: stats.total,
        averageScore: stats.averageScore,
        generatedAt: stored.ai_summary_updated_at,
      };
    }
  }

  if (!process.env.OPENROUTER_API_KEY) {
    throw new AiSummaryConfigurationError();
  }

  const formattedComments = feedbacks
    .map(
      (item, index) =>
        `${index + 1}. [Nota ${item.score}/5] ${item.comment.trim()}`,
    )
    .join("\n");

  const prompt = [
    `Produto: ${product.name}`,
    product.description ? `Descrição: ${product.description}` : null,
    `Média geral: ${stats.averageScore.toFixed(1)}/5 (${stats.total} ${stats.total === 1 ? "avaliação" : "avaliações"})`,
    "",
    "Comentários dos usuários:",
    formattedComments,
    "",
    "Gere um resumo geral objetivo das avaliações acima.",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  const agent = mastra.getAgentById("product-summary-agent");
  const response = await agent.generate(prompt);
  const summaryText = response.text?.trim() ?? "";

  if (!summaryText) {
    throw new Error("O agente de IA retornou um resumo vazio.");
  }

  const generatedAt = new Date().toISOString();

  const { error: updateError } = await supabase
    .from("products")
    .update({
      ai_summary: summaryText,
      ai_summary_signature: signature,
      ai_summary_updated_at: generatedAt,
    })
    .eq("id", productId);

  if (updateError) {
    throw new Error(
      `Erro ao salvar resumo por IA no produto: ${updateError.message}`,
    );
  }

  return {
    summary: summaryText,
    feedbackCount: stats.total,
    averageScore: stats.averageScore,
    generatedAt,
  };
}
