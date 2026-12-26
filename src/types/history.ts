export type CategoryKey = "selected" | "events" | "births" | "deaths" | "holidays";

export interface WikiPage {
  title: string;
  url: string;
  thumbnail?: string;
  description?: string;
}

export interface HistoryEntry {
  id: string;
  category: CategoryKey;
  year: number | null;
  text: string;
  pages: WikiPage[];
}

export interface OnThisDayData {
  month: number;
  day: number;
  selected: HistoryEntry[];
  events: HistoryEntry[];
  births: HistoryEntry[];
  deaths: HistoryEntry[];
  holidays: HistoryEntry[];
}

export interface SavedEntry extends HistoryEntry {
  month: number;
  day: number;
  savedAt: string;
}

export type SortOrder = "asc" | "desc";
