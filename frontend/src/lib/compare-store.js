import { useSyncExternalStore } from "react";

const STORAGE_KEY = "basketo_compare_v1";
const MAX_COMPARE = 4;

let compareItems = [];
const listeners = new Set();

function load() {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    compareItems = Array.isArray(parsed) ? parsed.slice(0, MAX_COMPARE) : [];
  } catch {
    compareItems = [];
  }
}

function save() {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compareItems));
    } catch {
      // ignore storage quota errors
    }
  }
  listeners.forEach((fn) => fn());
}

if (typeof window !== "undefined") {
  load();
}

export const compareStore = {
  subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  getSnapshot() {
    return compareItems;
  },
  has(id) {
    return compareItems.some((item) => item.id === id);
  },
  add(product) {
    if (!product?.id) return { ok: false, reason: "invalid" };
    if (compareStore.has(product.id)) return { ok: true, added: false };
    if (compareItems.length >= MAX_COMPARE) {
      return { ok: false, reason: "full", max: MAX_COMPARE };
    }
    compareItems = [...compareItems, product];
    save();
    return { ok: true, added: true };
  },
  remove(id) {
    compareItems = compareItems.filter((item) => item.id !== id);
    save();
  },
  toggle(product) {
    if (compareStore.has(product.id)) {
      compareStore.remove(product.id);
      return { ok: true, added: false };
    }
    return compareStore.add(product);
  },
  clear() {
    compareItems = [];
    save();
  },
};

const SERVER_EMPTY_COMPARE = [];

export function useCompare() {
  const items = useSyncExternalStore(
    compareStore.subscribe,
    compareStore.getSnapshot,
    () => SERVER_EMPTY_COMPARE,
  );
  return { items, count: items.length, max: MAX_COMPARE };
}
