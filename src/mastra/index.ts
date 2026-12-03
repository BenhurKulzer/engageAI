import { productSummaryAgent } from "@/mastra/agents/product-summary-agent";
import { reviewExtractorAgent } from "@/mastra/agents/review-extractor-agent";
import { Mastra } from "@mastra/core";

export const mastra = new Mastra({
  agents: {
    productSummaryAgent,
    reviewExtractorAgent,
  },
});
