import { useSyncExternalStore } from "react";

const STORAGE_KEY = "basketo_seller_products_v1";

let sellerProducts = [];
let hydrated = false;
const listeners = new Set();

function loadLocal() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocal(list) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

function notify() {
  listeners.forEach((fn) => fn());
}

async function hydrateFromServer() {
  if (typeof window === "undefined") return;
  try {
    const res = await fetch("/api/marketplace");
    if (!res.ok) return;
    const json = await res.json();
    if (Array.isArray(json.products)) {
      const merged = new Map();
      for (const p of [...json.products, ...loadLocal()]) {
        if (p?.id) merged.set(p.id, p);
      }
      sellerProducts = [...merged.values()];
      saveLocal(sellerProducts);
      hydrated = true;
      notify();
    }
  } catch {
    // Fallback to localStorage seamlessly
  }
}

if (typeof window !== "undefined") {
  sellerProducts = loadLocal();
  hydrateFromServer();
}

export const sellerStore = {
  subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  getSnapshot() {
    return sellerProducts;
  },
  isHydrated() {
    return hydrated;
  },
  async refresh() {
    await hydrateFromServer();
  },
  async upsertProduct(product) {
    const slugBase = String(product.name || "item")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const id = product.id || `sel-${Date.now()}`;
    const normalized = {
      ...product,
      id,
      slug: product.slug || `${id}-${slugBase}`,
      price: Number(product.price) || 0,
      compare_at_price: product.compare_at_price
        ? Number(product.compare_at_price)
        : null,
      stock: Math.max(0, Number(product.stock) || 0),
      rating: Number(product.rating) || 4.8,
      sold_count: Number(product.sold_count) || 0,
      is_on_sale: Boolean(
        product.compare_at_price &&
        Number(product.compare_at_price) > Number(product.price),
      ),
      is_featured: product.is_featured ?? true,
      categories: product.categories || {
        name: String(product.category_id || "general")
          .replace(/-/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase()),
        slug: product.category_id || "groceries",
      },
      createdAt: product.createdAt || new Date().toISOString(),
    };

    const existingIdx = sellerProducts.findIndex((p) => p.id === id);
    if (existingIdx >= 0) {
      sellerProducts = sellerProducts.map((p) =>
        p.id === id ? normalized : p,
      );
    } else {
      sellerProducts = [normalized, ...sellerProducts];
    }
    saveLocal(sellerProducts);
    notify();

    try {
      await fetch("/api/marketplace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "upsert_product", product: normalized }),
      });
    } catch {
      // Local state still persists
    }
    return normalized;
  },
  async updateStock(id, stock) {
    const nextStock = Math.max(0, Number(stock) || 0);
    sellerProducts = sellerProducts.map((p) =>
      p.id === id ? { ...p, stock: nextStock } : p,
    );
    saveLocal(sellerProducts);
    notify();
    try {
      await fetch("/api/marketplace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_stock", id, stock: nextStock }),
      });
    } catch {
      // ignore
    }
  },
  async deleteProduct(id) {
    sellerProducts = sellerProducts.filter((p) => p.id !== id);
    saveLocal(sellerProducts);
    notify();
    try {
      await fetch("/api/marketplace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_product", id }),
      });
    } catch {
      // ignore
    }
  },
};

const SERVER_EMPTY_SELLER = [];

export function useSellerProducts() {
  return useSyncExternalStore(
    sellerStore.subscribe,
    sellerStore.getSnapshot,
    () => SERVER_EMPTY_SELLER,
  );
}
