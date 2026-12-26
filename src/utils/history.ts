import type { CategoryKey, HistoryEntry, OnThisDayData, SortOrder } from "../types/history";

export const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  selected: "Destaques",
  events: "Eventos",
  births: "Nascimentos",
  deaths: "Falecimentos",
  holidays: "Feriados e datas",
};

export const CATEGORY_ICONS: Record<CategoryKey, string> = {
  selected: "⭐",
  events: "📜",
  births: "🎂",
  deaths: "🕯️",
  holidays: "🎉",
};

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(month: number, leap = true): number {
  if (month === 2) return leap ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

export function isValidDate(month: number, day: number): boolean {
  return Number.isInteger(month) && Number.isInteger(day) && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(month);
}

export function formatDayMonth(month: number, day: number): string {
  return `${day} de ${MONTHS[month - 1] ?? "?"}`;
}

/** Avança ou retrocede dias, circulando pelo calendário (ano bissexto para incluir 29/02). */
export function shiftDate(month: number, day: number, delta: number): { month: number; day: number } {
  const base = new Date(Date.UTC(2024, month - 1, day));
  base.setUTCDate(base.getUTCDate() + delta);
  return { month: base.getUTCMonth() + 1, day: base.getUTCDate() };
}

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function searchEntries(entries: HistoryEntry[], term: string): HistoryEntry[] {
  const q = normalizeText(term.trim());
  if (!q) return entries;
  return entries.filter((e) => {
    const haystack = normalizeText([e.text, e.year ?? "", ...e.pages.map((p) => p.title)].join(" "));
    return haystack.includes(q);
  });
}

export function sortEntries(entries: HistoryEntry[], order: SortOrder): HistoryEntry[] {
  return [...entries].sort((a, b) => {
    if (a.year === null && b.year === null) return 0;
    if (a.year === null) return 1;
    if (b.year === null) return -1;
    return order === "asc" ? a.year - b.year : b.year - a.year;
  });
}

export function countByCategory(data: OnThisDayData | null): Record<CategoryKey, number> {
  return {
    selected: data?.selected.length ?? 0,
    events: data?.events.length ?? 0,
    births: data?.births.length ?? 0,
    deaths: data?.deaths.length ?? 0,
    holidays: data?.holidays.length ?? 0,
  };
}

export function formatYear(year: number | null): string {
  if (year === null) return "";
  if (year < 0) return `${Math.abs(year)} a.C.`;
  return String(year);
}

export function centuryLabel(year: number | null): string {
  if (year === null || year <= 0) return "";
  const century = Math.ceil(year / 100);
  return `século ${century}`;
}

export function entryKey(entry: HistoryEntry, month: number, day: number): string {
  return `${month}-${day}-${entry.category}-${entry.year ?? "x"}-${entry.text.slice(0, 40)}`;
}
