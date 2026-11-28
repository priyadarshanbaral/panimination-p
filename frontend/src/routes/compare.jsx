import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  Scale,
  Plus,
  X,
  Star,
  ShoppingBag,
  Check,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { compareStore, useCompare } from "@/lib/compare-store";
import { useSellerProducts } from "@/lib/seller-store";
import { cart } from "@/lib/cart-store";
import { store } from "@/lib/flipkart-store";
import { CURATED_BASKETO_PRODUCTS } from "@backend/functions/products.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [{ title: "Compare Specifications & Prices — Basketo" }],
  }),
  component: ComparePage,
});

const FALLBACK_IMG =
  "/images/marketplace/marketplace_electronics_desk_1795846689328.jpg";

function ComparePage() {
  useSyncExternalStore(
    (cb) => store.subscribe(cb),
    store.getSnapshotVersion,
    store.getSnapshotVersion,
  );
  const { items: storedItems, max } = useCompare();
  const sellerProducts = useSellerProducts();
  const navigate = useNavigate();
  const [diffOnly, setDiffOnly] = useState(false);
  const [pickerValue, setPickerValue] = useState("");
  const user = store.currentUser;

  const fullCatalog = useMemo(() => {
    const map = new Map();
    for (const p of [...sellerProducts, ...CURATED_BASKETO_PRODUCTS]) {
      if (p?.id) map.set(p.id, p);
    }
    return [...map.values()];
  }, [sellerProducts]);

  const defaultLaptops = useMemo(
    () =>
      ["mp-e1", "mp-e2", "mp-e3"]
        .map((id) => fullCatalog.find((p) => p.id === id))
        .filter(Boolean),
    [fullCatalog],
  );

  const isUsingPreset = storedItems.length === 0;
  const activeItems = isUsingPreset ? defaultLaptops : storedItems;

  const specKeys = useMemo(() => {
    const keys = new Set();
    for (const item of activeItems) {
      if (item.specs && typeof item.specs === "object") {
        Object.keys(item.specs).forEach((k) => keys.add(k));
      }
    }
    return [...keys];
  }, [activeItems]);

  const bestPrice = useMemo(() => {
    if (activeItems.length === 0) return null;
    return Math.min(...activeItems.map((i) => Number(i.price) || Infinity));
  }, [activeItems]);

  const bestRating = useMemo(() => {
    if (activeItems.length === 0) return null;
    return Math.max(...activeItems.map((i) => Number(i.rating) || 0));
  }, [activeItems]);

  const displayedSpecKeys = useMemo(() => {
    if (!diffOnly) return specKeys;
    return specKeys.filter((key) => {
      const vals = activeItems.map((item) =>
        String(item.specs?.[key] ?? "—").trim(),
      );
      return new Set(vals).size > 1;
    });
  }, [specKeys, diffOnly, activeItems]);

  function handleAddPicker(id) {
    if (!id) return;
    const found = fullCatalog.find((p) => p.id === id);
    if (!found) return;
    if (isUsingPreset) {
      compareStore.add(found);
    } else {
      const res = compareStore.add(found);
      if (!res.ok && res.reason === "full") {
        toast.error(`Maximum ${max} products can be compared simultaneously`);
        return;
      }
    }
    toast.success(`Added "${found.name}" to compare`);
    setPickerValue("");
  }

  function handleLoadLaptops() {
    compareStore.clear();
    defaultLaptops.forEach((p) => compareStore.add(p));
    toast.success("Loaded 3 flagship laptops for comparison");
  }

  function handleAddToCart(item) {
    if (!user) {
      navigate({ to: "/auth", search: { redirect_to: "/compare" } });
      toast.info("Please sign in to add items to cart");
      return;
    }
    cart.add({
      id: item.id,
      name: item.name,
      slug: item.slug,
      price: Number(item.price),
      image: (item.images && item.images[0]) || FALLBACK_IMG,
      unit: item.unit,
    });
    toast.success(`Added ${item.name} to cart`);
  }

  return (
    <div className="min-h-screen bg-slate-50/60 pb-28 sm:pb-0">
      <Navbar />

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Scale className="h-3.5 w-3.5" />
              <span>Side-by-Side Comparison Matrix</span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-black text-slate-900">
              Compare Specifications, Pricing &amp; Brands
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              {isUsingPreset
                ? "Showing flagship laptops preset. Add any product from across the marketplace below."
                : `Comparing ${activeItems.length} of ${max} selected products.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={diffOnly}
                onChange={(e) => setDiffOnly(e.target.checked)}
                className="accent-emerald-600"
              />
              <span>Show differences only</span>
            </label>

            {!isUsingPreset && (
              <button
                type="button"
                onClick={() => compareStore.clear()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear All</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLoadLaptops}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-600 transition whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Compare Flagship Laptops</span>
            </button>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold text-slate-600">
            Add product to comparison ({activeItems.length}/{max} slots):
          </div>
          <div className="flex flex-1 max-w-md items-center gap-2">
            <select
              value={pickerValue}
              onChange={(e) => {
                setPickerValue(e.target.value);
                handleAddPicker(e.target.value);
              }}
              aria-label="Select product to compare"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-500"
            >
              <option value="">
                Choose a laptop, phone, apparel or gear...
              </option>
              {fullCatalog
                .filter((p) => !activeItems.some((a) => a.id === p.id))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.brand ? `[${p.brand}] ` : ""}
                    {p.name} — {"\u20B9"}
                    {Math.round(p.price).toLocaleString("en-IN")}
                  </option>
                ))}
            </select>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Browse Shop</span>
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70">
                <th className="w-48 p-4 align-top text-xs font-black uppercase tracking-wider text-slate-500">
                  Product Overview
                </th>
                {activeItems.map((item) => (
                  <th
                    key={item.id}
                    className="p-4 align-top border-l border-slate-200/70 min-w-[210px]"
                  >
                    <div className="relative rounded-2xl border border-slate-200 bg-white p-3">
                      {!isUsingPreset && (
                        <button
                          type="button"
                          onClick={() => compareStore.remove(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <Link
                        to="/product/$slug"
                        params={{ slug: item.slug }}
                        className="block aspect-[4/3] overflow-hidden rounded-xl bg-slate-50 mb-3"
                      >
                        <img
                          src={(item.images && item.images[0]) || FALLBACK_IMG}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                        {item.brand || item.categories?.name || "Basketo"}
                      </div>
                      <Link
                        to="/product/$slug"
                        params={{ slug: item.slug }}
                        className="mt-1 block line-clamp-2 font-display text-sm font-bold text-slate-900 hover:text-emerald-700"
                      >
                        {item.name}
                      </Link>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="font-display text-lg font-black text-slate-900 tabular-nums">
                          {"\u20B9"}
                          {Math.round(item.price).toLocaleString("en-IN")}
                        </span>
                        {item.price === bestPrice && activeItems.length > 1 && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700">
                            <Check className="h-3 w-3" /> Best Price
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddToCart(item)}
                        disabled={item.stock <= 0}
                        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-40 transition"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>Add to Cart</span>
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="p-4 font-bold text-slate-600 bg-slate-50/40">
                  Customer Rating
                </td>
                {activeItems.map((item) => (
                  <td
                    key={item.id}
                    className="p-4 border-l border-slate-100 font-bold text-slate-900 tabular-nums"
                  >
                    <div className="inline-flex items-center gap-1.5">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span>{item.rating} / 5</span>
                      {Number(item.rating) === bestRating &&
                        activeItems.length > 1 && (
                          <span className="text-[11px] font-semibold text-emerald-700">
                            · Top Rated
                          </span>
                        )}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold text-slate-600 bg-slate-50/40">
                  Brand &amp; Seller
                </td>
                {activeItems.map((item) => (
                  <td
                    key={item.id}
                    className="p-4 border-l border-slate-100 text-slate-800"
                  >
                    <div className="font-semibold">
                      {item.brand || "Basketo"}
                    </div>
                    <div className="text-xs text-slate-500">
                      {item.sellerName || "Basketo Official"}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold text-slate-600 bg-slate-50/40">
                  Availability
                </td>
                {activeItems.map((item) => (
                  <td
                    key={item.id}
                    className="p-4 border-l border-slate-100 font-semibold tabular-nums"
                  >
                    {item.stock > 0 ? (
                      <span className="text-emerald-700">
                        In Stock ({item.stock} units)
                      </span>
                    ) : (
                      <span className="text-rose-600">Out of Stock</span>
                    )}
                  </td>
                ))}
              </tr>
              {displayedSpecKeys.map((specKey) => (
                <tr key={specKey} className="hover:bg-slate-50/60">
                  <td className="p-4 font-bold text-slate-600 bg-slate-50/40">
                    {specKey}
                  </td>
                  {activeItems.map((item) => (
                    <td
                      key={item.id}
                      className="p-4 border-l border-slate-100 text-slate-800"
                    >
                      {item.specs?.[specKey] || "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      <Footer />
    </div>
  );
}
