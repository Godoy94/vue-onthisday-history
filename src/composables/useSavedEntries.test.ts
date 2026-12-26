import { nextTick } from "vue";
import { beforeEach, describe, expect, it } from "vitest";
import type { HistoryEntry } from "../types/history";
import { SAVED_KEY, useSavedEntries } from "./useSavedEntries";

const entry = (text: string, year = 2000): HistoryEntry => ({ id: text, category: "events", year, text, pages: [] });

beforeEach(() => localStorage.clear());

describe("useSavedEntries", () => {
  it("salva e remove alternando", () => {
    const s = useSavedEntries();
    expect(s.toggle(entry("A"), 1, 1)).toBe(true);
    expect(s.isSaved(entry("A"), 1, 1)).toBe(true);
    expect(s.toggle(entry("A"), 1, 1)).toBe(false);
    expect(s.count.value).toBe(0);
  });

  it("diferencia o mesmo texto em datas diferentes", () => {
    const s = useSavedEntries();
    s.save(entry("A"), 1, 1);
    s.save(entry("A"), 1, 2);
    s.save(entry("A"), 1, 1);
    expect(s.count.value).toBe(2);
  });

  it("persiste no localStorage com a data", async () => {
    const s = useSavedEntries();
    s.save(entry("B"), 7, 20);
    await nextTick();
    const stored = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]");
    expect(stored[0]).toMatchObject({ text: "B", month: 7, day: 20 });
  });

  it("remove item salvo e limpa tudo", () => {
    const s = useSavedEntries();
    s.save(entry("A"), 1, 1);
    s.save(entry("B"), 1, 1);
    s.removeSaved(s.saved.value[0]);
    expect(s.count.value).toBe(1);
    s.clear();
    expect(s.saved.value).toEqual([]);
  });

  it("ignora conteúdo corrompido", () => {
    localStorage.setItem(SAVED_KEY, "{x");
    expect(useSavedEntries().count.value).toBe(0);
  });
});
