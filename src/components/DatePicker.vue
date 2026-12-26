<script setup lang="ts">
import { computed } from "vue";
import { daysInMonth, MONTHS, shiftDate } from "../utils/history";

const props = defineProps<{ month: number; day: number; disabled?: boolean }>();
const emit = defineEmits<{ change: [month: number, day: number] }>();

const days = computed(() => Array.from({ length: daysInMonth(props.month) }, (_, i) => i + 1));

function onMonth(e: Event) {
  const month = Number((e.target as HTMLSelectElement).value);
  const day = Math.min(props.day, daysInMonth(month));
  emit("change", month, day);
}

function onDay(e: Event) {
  emit("change", props.month, Number((e.target as HTMLSelectElement).value));
}

function shift(delta: number) {
  const next = shiftDate(props.month, props.day, delta);
  emit("change", next.month, next.day);
}

function today() {
  const now = new Date();
  emit("change", now.getMonth() + 1, now.getDate());
}
</script>

<template>
  <div class="date-picker" role="group" aria-label="Escolher data">
    <button type="button" class="icon-btn" aria-label="Dia anterior" :disabled="disabled" data-testid="prev-day" @click="shift(-1)">‹</button>
    <div class="field">
      <label for="day-select">Dia</label>
      <select id="day-select" :value="day" data-testid="day-select" @change="onDay">
        <option v-for="d in days" :key="d" :value="d">{{ d }}</option>
      </select>
    </div>
    <div class="field">
      <label for="month-select">Mês</label>
      <select id="month-select" :value="month" data-testid="month-select" @change="onMonth">
        <option v-for="(name, i) in MONTHS" :key="name" :value="i + 1">{{ name }}</option>
      </select>
    </div>
    <button type="button" class="icon-btn" aria-label="Próximo dia" :disabled="disabled" data-testid="next-day" @click="shift(1)">›</button>
    <button type="button" class="btn btn-secondary" data-testid="today-button" @click="today">Hoje</button>
  </div>
</template>
