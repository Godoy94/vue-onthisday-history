import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const feed = {
  selected: [{ text: "Destaque do dia", year: 2004, pages: [] }],
  events: [
    { text: "Independência do Brasil é proclamada.", year: 1822, pages: [{ titles: { normalized: "Independência do Brasil", canonical: "Independência_do_Brasil" } }] },
    { text: "Homem pisa na Lua.", year: 1969, pages: [] },
    { text: "Queda do Muro de Berlim.", year: 1989, pages: [] },
  ],
  births: [{ text: "Nasce uma cientista.", year: 1900, pages: [] }],
  deaths: [{ text: "Morre um escritor.", year: 1950, pages: [] }],
  holidays: [{ text: "Dia de Teste", pages: [] }],
};

const texts = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('[data-testid="entry-card"] .entry-text').map((p) => p.text());

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

describe("App", () => {
  it("carrega os eventos da data atual", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(feed));
    vi.stubGlobal("fetch", fetchMock);
    const wrapper = mount(App);
    await flushPromises();
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    expect(String(fetchMock.mock.calls[0][0])).toContain(`/all/${mm}/${dd}`);
    expect(texts(wrapper)).toEqual(["Independência do Brasil é proclamada.", "Homem pisa na Lua.", "Queda do Muro de Berlim."]);
    expect(wrapper.get('[data-testid="tab-births"]').text()).toContain("1");
  });

  it("alterna entre categorias", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(feed)));
    const wrapper = mount(App);
    await flushPromises();
    await wrapper.get('[data-testid="tab-births"]').trigger("click");
    expect(texts(wrapper)).toEqual(["Nasce uma cientista."]);
    await wrapper.get('[data-testid="tab-holidays"]').trigger("click");
    expect(texts(wrapper)).toEqual(["Dia de Teste"]);
    await wrapper.get('[data-testid="tab-timeline"]').trigger("click");
    expect(texts(wrapper)).toHaveLength(5);
  });

  it("busca e ordena", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(feed)));
    const wrapper = mount(App);
    await flushPromises();
    await wrapper.get('[data-testid="history-search"]').setValue("independencia");
    expect(texts(wrapper)).toEqual(["Independência do Brasil é proclamada."]);
    await wrapper.get('[data-testid="history-search"]').setValue("nada disso");
    expect(wrapper.get('[data-testid="empty-state"]').text()).toContain("busca");
    await wrapper.get('[data-testid="history-search"]').setValue("");
    await wrapper.get('[data-testid="order-select"]').setValue("desc");
    expect(texts(wrapper)[0]).toBe("Queda do Muro de Berlim.");
  });

  it("muda a data pelo seletor e pelos botões de navegação", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(feed));
    vi.stubGlobal("fetch", fetchMock);
    const wrapper = mount(App);
    await flushPromises();
    await wrapper.get('[data-testid="month-select"]').setValue("3");
    await wrapper.get('[data-testid="day-select"]').setValue("7");
    await flushPromises();
    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain("/03/07");
    expect(wrapper.get('[data-testid="results-heading"]').text()).toContain("7 de março");
    await wrapper.get('[data-testid="next-day"]').trigger("click");
    await flushPromises();
    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain("/03/08");
    await wrapper.get('[data-testid="prev-day"]').trigger("click");
    await flushPromises();
    await wrapper.get('[data-testid="prev-day"]').trigger("click");
    await flushPromises();
    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain("/03/06");
  });

  it("mostra erro e permite tentar novamente", async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new TypeError("offline")).mockResolvedValueOnce(jsonResponse(feed));
    vi.stubGlobal("fetch", fetchMock);
    const wrapper = mount(App);
    await flushPromises();
    expect(wrapper.get('[data-testid="error-state"]').text()).toContain("Sem conexão");
    await wrapper.get('[data-testid="error-state"] button').trigger("click");
    await flushPromises();
    expect(wrapper.find('[data-testid="entry-list"]').exists()).toBe(true);
  });

  it("mostra estado vazio quando a categoria não tem registros", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ ...feed, events: [] })));
    const wrapper = mount(App);
    await flushPromises();
    expect(wrapper.get('[data-testid="empty-state"]').text()).toContain("Nenhum registro nesta categoria");
  });

  it("salva eventos e lista na aba de salvos", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(feed)));
    const wrapper = mount(App);
    await flushPromises();
    await wrapper.findAll('[data-testid="save-toggle"]')[1].trigger("click");
    expect(wrapper.get('[data-testid="tab-saved"]').text()).toContain("1");
    await wrapper.get('[data-testid="tab-saved"]').trigger("click");
    expect(texts(wrapper)).toEqual(["Homem pisa na Lua."]);
    await wrapper.get('[data-testid="clear-saved"]').trigger("click");
    expect(wrapper.get('[data-testid="empty-state"]').text()).toContain("ainda não salvou");
  });
});
