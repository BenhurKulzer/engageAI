import { createHash } from "node:crypto";
import type { ExternalFeedbackInput } from "@/server/services/feedbacks";

export interface ExtractExternalReviewsResult {
  reviews: ExternalFeedbackInput[];
  reason?: string;
}

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^::1$/,
  /^0\.0\.0\.0$/,
];

function isAllowedPublicUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    const hostname = parsed.hostname;
    return !PRIVATE_HOST_PATTERNS.some((pattern) => pattern.test(hostname));
  } catch {
    return false;
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildReviewId(author: string, score: number, comment: string): string {
  return createHash("sha256")
    .update(`${author.toLowerCase()}|${score}|${comment.slice(0, 160)}`)
    .digest("hex")
    .slice(0, 32);
}

function normalizeScore(raw: unknown): number {
  const num = Number(raw);
  if (Number.isNaN(num) || num <= 0) return 5;
  return Math.min(5, Math.max(1, Math.round(num)));
}

function normalizeDate(raw: unknown): string | undefined {
  if (typeof raw !== "string" || !raw.trim()) return undefined;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}

function collectReviewsFromJsonLdNode(
  node: unknown,
  collected: ExternalFeedbackInput[],
): void {
  if (!node || typeof node !== "object") return;

  if (Array.isArray(node)) {
    for (const item of node) {
      collectReviewsFromJsonLdNode(item, collected);
    }
    return;
  }

  const record = node as Record<string, unknown>;
  const typeValue = record["@type"];
  const isReviewType =
    typeValue === "Review" ||
    (Array.isArray(typeValue) && typeValue.includes("Review"));

  if (isReviewType || "reviewBody" in record) {
    const rawComment =
      typeof record.reviewBody === "string"
        ? record.reviewBody
        : typeof record.description === "string"
          ? record.description
          : "";
    const comment = decodeHtmlEntities(rawComment).slice(0, 2000);

    if (comment.length >= 3) {
      const ratingObj =
        record.reviewRating && typeof record.reviewRating === "object"
          ? (record.reviewRating as Record<string, unknown>)
          : null;
      const score = normalizeScore(
        ratingObj?.ratingValue ?? record.ratingValue,
      );

      let authorName = "Cliente do produto";
      if (typeof record.author === "string" && record.author.trim()) {
        authorName = decodeHtmlEntities(record.author).slice(0, 120);
      } else if (record.author && typeof record.author === "object") {
        const authorObj = record.author as Record<string, unknown>;
        if (typeof authorObj.name === "string" && authorObj.name.trim()) {
          authorName = decodeHtmlEntities(authorObj.name).slice(0, 120);
        }
      }

      collected.push({
        score,
        comment,
        authorName,
        createdAt: normalizeDate(record.datePublished),
        externalReviewId: buildReviewId(authorName, score, comment),
      });
    }
  }

  for (const value of Object.values(record)) {
    if (value && typeof value === "object") {
      collectReviewsFromJsonLdNode(value, collected);
    }
  }
}

function extractFromJsonLd(html: string): ExternalFeedbackInput[] {
  const results: ExternalFeedbackInput[] = [];
  const scriptRegex =
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

  for (const match of html.matchAll(scriptRegex)) {
    const rawJson = match[1]?.trim();
    if (!rawJson) continue;
    try {
      const parsed = JSON.parse(rawJson);
      collectReviewsFromJsonLdNode(parsed, results);
    } catch {
      // Ignore malformed JSON-LD blocks on third-party pages.
    }
  }

  return results;
}

function extractFromJudgemeHtml(html: string): ExternalFeedbackInput[] {
  const results: ExternalFeedbackInput[] = [];
  const blockRegex =
    /<div[^>]*class=["'][^"']*jdgm-rev[^"']*["'][^>]*>([\s\S]*?)<\/div>\s*<\/div>/gi;

  for (const match of html.matchAll(blockRegex)) {
    const block = match[0];
    const bodyMatch = block.match(
      /class=["'][^"']*jdgm-rev__body[^"']*["'][^>]*>([\s\S]*?)<\/div>/i,
    );
    const authorMatch = block.match(
      /class=["'][^"']*jdgm-rev__author[^"']*["'][^>]*>([\s\S]*?)<\/span>/i,
    );
    const scoreMatch = block.match(/data-score=["'](\d+(?:\.\d+)?)["']/i);

    const comment = bodyMatch
      ? decodeHtmlEntities(bodyMatch[1]).slice(0, 2000)
      : "";
    if (comment.length < 3) continue;

    const authorName = authorMatch
      ? decodeHtmlEntities(authorMatch[1]).slice(0, 120) || "Cliente do produto"
      : "Cliente do produto";
    const score = normalizeScore(scoreMatch?.[1]);

    results.push({
      score,
      comment,
      authorName,
      externalReviewId: buildReviewId(authorName, score, comment),
    });
  }

  return results;
}

export async function extractReviewsFromProductUrl(
  externalLink: string,
  limit = 10,
): Promise<ExtractExternalReviewsResult> {
  if (!isAllowedPublicUrl(externalLink)) {
    return {
      reviews: [],
      reason: "URL externa inválida ou não permitida para coleta.",
    };
  }

  let response: Response;
  try {
    response = await fetch(externalLink, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; engageAI-bot/1.0; +https://engageai.local)",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
      },
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return {
      reviews: [],
      reason: "Não foi possível acessar a página do produto no momento.",
    };
  }

  if (!response.ok) {
    return {
      reviews: [],
      reason: `A página do produto retornou status ${response.status} (pode bloquear coleta automática).`,
    };
  }

  const html = await response.text();
  const candidates = [
    ...extractFromJsonLd(html),
    ...extractFromJudgemeHtml(html),
  ];

  const uniqueMap = new Map<string, ExternalFeedbackInput>();
  for (const item of candidates) {
    const key =
      item.externalReviewId ??
      buildReviewId(item.authorName ?? "", item.score, item.comment);
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, { ...item, externalReviewId: key });
    }
    if (uniqueMap.size >= limit) break;
  }

  const reviews = Array.from(uniqueMap.values());
  if (reviews.length === 0) {
    return {
      reviews: [],
      reason:
        "Nenhuma avaliação pública estruturada foi encontrada no HTML da página (o site pode carregar comentários via JavaScript).",
    };
  }

  return { reviews };
}
