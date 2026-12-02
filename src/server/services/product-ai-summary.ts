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

interface CachedSummaryEntry {
  signature: string;
  result: ProductAiSummaryResult;
}

const summaryCache = new Map<string, CachedSummaryEntry>();

export async function generateProductAiSummary(
  productId: string,
  options?: { forceRefresh?: boolean },
): Promise<ProductAiSummaryResult> {
  const details = await getProductDetailsWithFeedbacks(productId);

  if (!details) {
    throw new ProductNotFoundError();
  }

  const { product, feedbacks, stats } = details;

  if (feedbacks.length === 0) {
    return {
      summary: null,
      feedbackCount: 0,
      averageScore: 0,
      generatedAt: null,
    };
  }

  const signature = `${stats.total}:${feedbacks[0]?.id ?? ""}`;
  const cached = summaryCache.get(productId);

  if (!options?.forceRefresh && cached && cached.signature === signature) {
    return cached.result;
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

  const result: ProductAiSummaryResult = {
    summary: summaryText,
    feedbackCount: stats.total,
    averageScore: stats.averageScore,
    generatedAt: new Date().toISOString(),
  };

  summaryCache.set(productId, { signature, result });

  return result;
}
