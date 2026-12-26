<script setup lang="ts">
import { computed } from "vue";
import { CATEGORY_ICONS, CATEGORY_LABELS, centuryLabel, formatYear } from "../utils/history";
import type { HistoryEntry } from "../types/history";

const props = defineProps<{ entry: HistoryEntry; saved: boolean; showCategory?: boolean; dateLabel?: string }>();
const emit = defineEmits<{ toggleSave: [entry: HistoryEntry] }>();

const image = computed(() => props.entry.pages.find((p) => p.thumbnail)?.thumbnail);
const links = computed(() => props.entry.pages.filter((p) => p.title && !/^\d+$/.test(p.title)).slice(0, 4));
</script>

<template>
  <article class="entry" :class="'cat-' + entry.category" data-testid="entry-card">
    <div class="entry-year">
      <span v-if="entry.year !== null" class="year">{{ formatYear(entry.year) }}</span>
      <span v-else class="year year-icon" aria-hidden="true">{{ CATEGORY_ICONS[entry.category] }}</span>
      <span v-if="centuryLabel(entry.year)" class="century">{{ centuryLabel(entry.year) }}</span>
      <span v-if="dateLabel" class="century">{{ dateLabel }}</span>
    </div>
    <div class="entry-body">
      <span v-if="showCategory" class="cat-label">{{ CATEGORY_ICONS[entry.category] }} {{ CATEGORY_LABELS[entry.category] }}</span>
      <p class="entry-text">{{ entry.text }}</p>
      <div v-if="links.length" class="entry-links">
        <a v-for="page in links" :key="page.url" :href="page.url" target="_blank" rel="noopener noreferrer">{{ page.title }}</a>
      </div>
    </div>
    <img v-if="image" class="entry-thumb" :src="image" alt="" loading="lazy" />
    <button
      type="button"
      class="save-btn"
      :class="{ active: saved }"
      :aria-pressed="saved"
      :aria-label="saved ? 'Remover dos salvos' : 'Salvar evento'"
      data-testid="save-toggle"
      @click="emit('toggleSave', entry)"
    >
      {{ saved ? "🔖" : "📑" }}
    </button>
  </article>
</template>
