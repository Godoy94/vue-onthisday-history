import { computed } from "vue";
import type { HistoryEntry, SavedEntry } from "../types/history";
import { entryKey } from "../utils/history";
import { useLocalStorage } from "./useLocalStorage";

export const SAVED_KEY = "vue-onthisday-history:saved";

export function useSavedEntries() {
  const stored = useLocalStorage<SavedEntry[]>(SAVED_KEY, []);
  const saved = computed(() => (Array.isArray(stored.value) ? stored.value.filter((s) => s && typeof s.text === "string") : []));

  function keyOf(entry: SavedEntry): string {
    return entryKey(entry, entry.month, entry.day);
  }

  function isSaved(entry: HistoryEntry, month: number, day: number): boolean {
    const key = entryKey(entry, month, day);
    return saved.value.some((s) => keyOf(s) === key);
  }

  function save(entry: HistoryEntry, month: number, day: number): void {
    if (isSaved(entry, month, day)) return;
    stored.value = [{ ...entry, month, day, savedAt: new Date().toISOString() }, ...saved.value];
  }

  function remove(entry: HistoryEntry, month: number, day: number): void {
    const key = entryKey(entry, month, day);
    stored.value = saved.value.filter((s) => keyOf(s) !== key);
  }

  function toggle(entry: HistoryEntry, month: number, day: number): boolean {
    if (isSaved(entry, month, day)) {
      remove(entry, month, day);
      return false;
    }
    save(entry, month, day);
    return true;
  }

  function removeSaved(item: SavedEntry): void {
    stored.value = saved.value.filter((s) => keyOf(s) !== keyOf(item));
  }

  function clear(): void {
    stored.value = [];
  }

  return { saved, count: computed(() => saved.value.length), isSaved, save, remove, toggle, removeSaved, clear };
}
