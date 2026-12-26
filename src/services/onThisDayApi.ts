import type { CategoryKey, HistoryEntry, OnThisDayData, WikiPage } from "../types/history";

export const API_BASE = "https://pt.wikipedia.org/api/rest_v1/feed/onthisday";

export const CATEGORIES: CategoryKey[] = ["selected", "events", "births", "deaths", "holidays"];

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface RawPage {
  title?: string;
  titles?: { canonical?: string; normalized?: string };
  content_urls?: { desktop?: { page?: string } };
  thumbnail?: { source?: string };
  description?: string;
}

interface RawEntry {
  text?: string;
  year?: number;
  pages?: RawPage[];
}

type RawFeed = Partial<Record<CategoryKey, RawEntry[]>>;

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function buildOnThisDayUrl(month: number, day: number, type: "all" | CategoryKey = "all"): string {
  return `${API_BASE}/${type}/${pad2(month)}/${pad2(day)}`;
}

export function mapPage(raw: RawPage): WikiPage {
  const title = raw.titles?.normalized ?? (raw.title ?? "").replace(/_/g, " ");
  const canonical = raw.titles?.canonical ?? raw.title ?? "";
  return {
    title,
    url: raw.content_urls?.desktop?.page ?? `https://pt.wikipedia.org/wiki/${encodeURIComponent(canonical)}`,
    thumbnail: raw.thumbnail?.source,
    description: raw.description,
  };
}

export function mapEntry(raw: RawEntry, category: CategoryKey, index: number): HistoryEntry {
  return {
    id: `${category}-${index}-${raw.year ?? "x"}`,
    category,
    year: typeof raw.year === "number" ? raw.year : null,
    text: (raw.text ?? "").trim(),
    pages: (raw.pages ?? []).map(mapPage),
  };
}

export function mapFeed(raw: RawFeed, month: number, day: number): OnThisDayData {
  const data = { month, day } as OnThisDayData;
  for (const category of CATEGORIES) {
    const list = Array.isArray(raw?.[category]) ? raw[category]! : [];
    data[category] = list.map((entry, i) => mapEntry(entry, category, i)).filter((e) => e.text.length > 0);
  }
  return data;
}

export async function fetchOnThisDay(month: number, day: number, signal?: AbortSignal): Promise<OnThisDayData> {
  let response: Response;
  try {
    response = await fetch(buildOnThisDayUrl(month, day), {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError("Sem conexão com a Wikipédia. Verifique sua internet e tente novamente.");
  }
  if (response.status === 404) throw new ApiError("Não há registros para esta data.", 404);
  if (!response.ok) throw new ApiError(`Erro ${response.status} ao consultar a Wikipédia.`, response.status);
  let body: RawFeed;
  try {
    body = (await response.json()) as RawFeed;
  } catch {
    throw new ApiError("A resposta da Wikipédia não é um JSON válido.");
  }
  return mapFeed(body ?? {}, month, day);
}
