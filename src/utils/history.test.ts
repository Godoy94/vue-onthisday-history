import { describe, expect, it } from "vitest";
import type { HistoryEntry } from "../types/history";
import {
  centuryLabel,
  daysInMonth,
  entryKey,
  formatDayMonth,
  formatYear,
  isLeapYear,
  isValidDate,
  normalizeText,
  searchEntries,
  shiftDate,
  sortEntries,
} from "./history";

const e = (year: number | null, text: string, pages: string[] = []): HistoryEntry => ({
  id: text, category: "events", year, text, pages: pages.map((title) => ({ title, url: "https://pt.wikipedia.org/wiki/" + title })),
});

describe("calendário", () => {
  it("conhece anos bissextos", () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
  });

  it("conta dias por mês", () => {
    expect(daysInMonth(2)).toBe(29);
    expect(daysInMonth(2, false)).toBe(28);
    expect(daysInMonth(4)).toBe(30);
    expect(daysInMonth(12)).toBe(31);
  });

  it("valida datas, incluindo 29 de fevereiro", () => {
    expect(isValidDate(2, 29)).toBe(true);
    expect(isValidDate(2, 30)).toBe(false);
    expect(isValidDate(13, 1)).toBe(false);
    expect(isValidDate(1, 0)).toBe(false);
  });

  it("navega entre dias circulando o ano", () => {
    expect(shiftDate(1, 1, -1)).toEqual({ month: 12, day: 31 });
    expect(shiftDate(12, 31, 1)).toEqual({ month: 1, day: 1 });
    expect(shiftDate(2, 28, 1)).toEqual({ month: 2, day: 29 });
    expect(shiftDate(3, 1, -1)).toEqual({ month: 2, day: 29 });
  });

  it("formata dia e mês em português", () => {
    expect(formatDayMonth(3, 7)).toBe("7 de março");
  });
});

describe("busca e ordenação", () => {
  const list = [e(1969, "O homem pisa na Lua.", ["Apollo 11"]), e(1822, "Independência do Brasil"), e(null, "Sem ano"), e(1500, "Chegada dos portugueses")];

  it("normaliza acentos", () => {
    expect(normalizeText("Independência")).toBe("independencia");
  });

  it("busca por texto, ano e páginas relacionadas ignorando acentos", () => {
    expect(searchEntries(list, "independencia")).toHaveLength(1);
    expect(searchEntries(list, "1969")).toHaveLength(1);
    expect(searchEntries(list, "apollo")).toHaveLength(1);
    expect(searchEntries(list, "   ")).toHaveLength(4);
  });

  it("ordena cronologicamente deixando itens sem ano no fim", () => {
    expect(sortEntries(list, "asc").map((x) => x.year)).toEqual([1500, 1822, 1969, null]);
    expect(sortEntries(list, "desc").map((x) => x.year)).toEqual([1969, 1822, 1500, null]);
  });

  it("não muta a lista original ao ordenar", () => {
    const copy = [...list];
    sortEntries(list, "desc");
    expect(list).toEqual(copy);
  });
});

describe("formatação", () => {
  it("formata anos antes de Cristo e séculos", () => {
    expect(formatYear(-44)).toBe("44 a.C.");
    expect(formatYear(1969)).toBe("1969");
    expect(formatYear(null)).toBe("");
    expect(centuryLabel(1969)).toBe("século 20");
    expect(centuryLabel(2000)).toBe("século 20");
    expect(centuryLabel(2001)).toBe("século 21");
  });

  it("gera chave estável por data", () => {
    expect(entryKey(e(1969, "Lua"), 7, 20)).toBe("7-20-events-1969-Lua");
  });
});
