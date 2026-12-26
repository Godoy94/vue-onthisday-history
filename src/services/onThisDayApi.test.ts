import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, buildOnThisDayUrl, fetchOnThisDay, mapEntry, mapFeed, mapPage } from "./onThisDayApi";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

afterEach(() => vi.unstubAllGlobals());

describe("URLs e mapeamento", () => {
  it("monta a URL com mês e dia em dois dígitos", () => {
    expect(buildOnThisDayUrl(3, 7)).toBe("https://pt.wikipedia.org/api/rest_v1/feed/onthisday/all/03/07");
    expect(buildOnThisDayUrl(12, 26, "events")).toBe("https://pt.wikipedia.org/api/rest_v1/feed/onthisday/events/12/26");
  });

  it("mapeia páginas com título normalizado e link", () => {
    const page = mapPage({ titles: { canonical: "Apollo_11", normalized: "Apollo 11" }, content_urls: { desktop: { page: "https://pt.wikipedia.org/wiki/Apollo_11" } }, thumbnail: { source: "img.png" } });
    expect(page).toEqual({ title: "Apollo 11", url: "https://pt.wikipedia.org/wiki/Apollo_11", thumbnail: "img.png", description: undefined });
    expect(mapPage({ title: "Lua_cheia" }).url).toBe("https://pt.wikipedia.org/wiki/Lua_cheia");
  });

  it("mapeia entradas sem ano", () => {
    const entry = mapEntry({ text: " Natal " }, "holidays", 0);
    expect(entry.year).toBeNull();
    expect(entry.text).toBe("Natal");
    expect(entry.category).toBe("holidays");
  });

  it("mapeia o feed inteiro e ignora textos vazios", () => {
    const data = mapFeed({ events: [{ text: "A", year: 1 }, { text: "", year: 2 }], births: [{ text: "B", year: 3 }] }, 1, 2);
    expect(data.events).toHaveLength(1);
    expect(data.births).toHaveLength(1);
    expect(data.deaths).toEqual([]);
    expect(data.holidays).toEqual([]);
    expect(data.month).toBe(1);
  });
});

describe("fetchOnThisDay", () => {
  it("retorna os dados mapeados", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ events: [{ text: "Evento", year: 2000 }] }));
    vi.stubGlobal("fetch", fetchMock);
    const data = await fetchOnThisDay(12, 26);
    expect(data.events[0].text).toBe("Evento");
    expect(fetchMock.mock.calls[0][0]).toContain("/all/12/26");
  });

  it("trata 404", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 404)));
    await expect(fetchOnThisDay(2, 30)).rejects.toThrow(/Não há registros/);
  });

  it("trata erro HTTP genérico", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 503)));
    await expect(fetchOnThisDay(1, 1)).rejects.toThrow(/503/);
  });

  it("traduz falha de rede", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(fetchOnThisDay(1, 1)).rejects.toBeInstanceOf(ApiError);
  });
});
