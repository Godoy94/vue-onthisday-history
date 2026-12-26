<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import DatePicker from "./components/DatePicker.vue";
import EntryCard from "./components/EntryCard.vue";
import StatePanel from "./components/StatePanel.vue";
import { useSavedEntries } from "./composables/useSavedEntries";
import { fetchOnThisDay } from "./services/onThisDayApi";
import {
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  countByCategory,
  formatDayMonth,
  searchEntries,
  sortEntries,
} from "./utils/history";
import type { CategoryKey, HistoryEntry, OnThisDayData, SortOrder } from "./types/history";

type TabKey = CategoryKey | "timeline" | "saved";

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: "selected", label: CATEGORY_LABELS.selected, icon: CATEGORY_ICONS.selected },
  { key: "events", label: CATEGORY_LABELS.events, icon: CATEGORY_ICONS.events },
  { key: "births", label: CATEGORY_LABELS.births, icon: CATEGORY_ICONS.births },
  { key: "deaths", label: CATEGORY_LABELS.deaths, icon: CATEGORY_ICONS.deaths },
  { key: "holidays", label: CATEGORY_LABELS.holidays, icon: CATEGORY_ICONS.holidays },
  { key: "timeline", label: "Linha do tempo", icon: "🕰️" },
  { key: "saved", label: "Salvos", icon: "🔖" },
];

const now = new Date();
const month = ref(now.getMonth() + 1);
const day = ref(now.getDate());

const data = ref<OnThisDayData | null>(null);
const loading = ref(false);
const error = ref("");

const tab = ref<TabKey>("events");
const search = ref("");
const order = ref<SortOrder>("asc");

const savedStore = useSavedEntries();

const counts = computed(() => countByCategory(data.value));

const timelineEntries = computed<HistoryEntry[]>(() => {
  if (!data.value) return [];
  const seen = new Set<string>();
  return [...data.value.events, ...data.value.births, ...data.value.deaths].filter((e) => {
    const key = `${e.year}-${e.text}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
});

const currentEntries = computed<HistoryEntry[]>(() => {
  if (tab.value === "saved") return savedStore.saved.value;
  if (tab.value === "timeline") return timelineEntries.value;
  return data.value?.[tab.value] ?? [];
});

const visibleEntries = computed(() => {
  const filtered = searchEntries(currentEntries.value, search.value);
  return tab.value === "holidays" ? filtered : sortEntries(filtered, order.value);
});

const heading = computed(() => {
  if (tab.value === "saved") return "Eventos salvos";
  if (tab.value === "timeline") return `Linha do tempo de ${formatDayMonth(month.value, day.value)}`;
  return `${CATEGORY_LABELS[tab.value]} em ${formatDayMonth(month.value, day.value)}`;
});

function tabCount(key: TabKey): number | null {
  if (key === "saved") return savedStore.count.value;
  if (key === "timeline") return timelineEntries.value.length;
  return counts.value[key];
}

let requestId = 0;
async function load() {
  const id = ++requestId;
  loading.value = true;
  error.value = "";
  try {
    const result = await fetchOnThisDay(month.value, day.value);
    if (id !== requestId) return;
    data.value = result;
  } catch (err) {
    if (id !== requestId) return;
    data.value = null;
    error.value = err instanceof Error ? err.message : "Erro inesperado ao carregar o almanaque.";
  } finally {
    if (id === requestId) loading.value = false;
  }
}

function changeDate(m: number, d: number) {
  if (m === month.value && d === day.value) return;
  month.value = m;
  day.value = d;
  void load();
}

function entryDate(entry: HistoryEntry): { month: number; day: number } {
  const s = entry as Partial<{ month: number; day: number }>;
  return { month: s.month ?? month.value, day: s.day ?? day.value };
}

function isSaved(entry: HistoryEntry): boolean {
  const d = entryDate(entry);
  return savedStore.isSaved(entry, d.month, d.day);
}

function toggleSave(entry: HistoryEntry) {
  const d = entryDate(entry);
  savedStore.toggle(entry, d.month, d.day);
}

function savedDateLabel(entry: HistoryEntry): string | undefined {
  if (tab.value !== "saved") return undefined;
  const d = entryDate(entry);
  return formatDayMonth(d.month, d.day);
}

onMounted(() => {
  void load();
});
</script>

<template>
  <div class="app-shell">
    <header class="hero">
      <div class="container hero-inner">
        <div class="brand">
          <span class="brand-mark" aria-hidden="true">📜</span>
          <div>
            <p class="eyebrow">Wikipédia em português · Wikimedia REST</p>
            <h1>Neste Dia</h1>
          </div>
        </div>
        <p class="hero-text">
          Almanaque histórico: descubra os acontecimentos, nascimentos, falecimentos e feriados de qualquer dia do ano,
          navegue pela linha do tempo e guarde seus eventos favoritos.
        </p>
        <DatePicker :month="month" :day="day" :disabled="loading" @change="changeDate" />
      </div>
    </header>

    <main class="container content">
      <nav class="tabs" role="tablist" aria-label="Categorias">
        <button
          v-for="t in TABS"
          :key="t.key"
          type="button"
          role="tab"
          class="tab"
          :class="{ active: tab === t.key }"
          :aria-selected="tab === t.key"
          :data-testid="'tab-' + t.key"
          @click="tab = t.key"
        >
          <span aria-hidden="true">{{ t.icon }}</span> {{ t.label }}
          <span v-if="tabCount(t.key) !== null" class="tab-count">{{ tabCount(t.key) }}</span>
        </button>
      </nav>

      <section class="toolbar panel" aria-label="Busca e ordenação">
        <div class="field grow">
          <label for="history-search">Buscar nos registros</label>
          <input
            id="history-search"
            v-model="search"
            type="search"
            placeholder="Ex.: Brasil, independência, 1969"
            autocomplete="off"
            data-testid="history-search"
          />
        </div>
        <div class="field">
          <label for="order-select">Ordem cronológica</label>
          <select id="order-select" v-model="order" data-testid="order-select">
            <option value="asc">Mais antigos primeiro</option>
            <option value="desc">Mais recentes primeiro</option>
          </select>
        </div>
        <button v-if="tab === 'saved' && savedStore.count.value" type="button" class="btn btn-ghost" data-testid="clear-saved" @click="savedStore.clear">
          Limpar salvos
        </button>
      </section>

      <section class="results" aria-live="polite">
        <div class="results-head">
          <h2 data-testid="results-heading">{{ heading }}</h2>
          <span v-if="!loading || tab === 'saved'" class="muted small" data-testid="visible-count">{{ visibleEntries.length }} registro(s)</span>
        </div>

        <template v-if="tab !== 'saved'">
          <StatePanel v-if="loading" kind="loading" message="Consultando o almanaque da Wikipédia…" />
          <StatePanel v-else-if="error" kind="error" :message="error" data-testid="error-state" @retry="load" />
        </template>

        <template v-if="tab === 'saved' || (!loading && !error)">
          <StatePanel
            v-if="visibleEntries.length === 0"
            kind="empty"
            :message="search ? 'Nenhum registro corresponde à busca.' : tab === 'saved' ? 'Você ainda não salvou nenhum evento. Use o ícone 📑 em um registro para guardá-lo aqui.' : 'Nenhum registro nesta categoria para a data escolhida.'"
            data-testid="empty-state"
          />
          <ol v-else class="timeline" :class="{ plain: tab === 'holidays' }" data-testid="entry-list">
            <li v-for="entry in visibleEntries" :key="entry.id + entry.category + (entryDate(entry).month) + '-' + entryDate(entry).day">
              <EntryCard
                :entry="entry"
                :saved="isSaved(entry)"
                :show-category="tab === 'timeline' || tab === 'saved'"
                :date-label="savedDateLabel(entry)"
                @toggle-save="toggleSave"
              />
            </li>
          </ol>
        </template>
      </section>
    </main>

    <footer class="footer">
      <div class="container">
        Conteúdo da
        <a href="https://pt.wikipedia.org" target="_blank" rel="noopener noreferrer">Wikipédia em português</a>,
        disponível sob licença CC BY-SA 4.0.
      </div>
    </footer>
  </div>
</template>
