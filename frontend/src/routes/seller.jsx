import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Store,
  Plus,
  Minus,
  Trash2,
  Package,
  AlertTriangle,
  Boxes,
  CheckCircle2,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { sellerStore, useSellerProducts } from "@/lib/seller-store";
import { MARKETPLACE_DEPARTMENTS } from "../../../shared/marketplace-catalog.js";
import { toast } from "sonner";

export const Route = createFileRoute("/seller")({
  head: () => ({
    meta: [{ title: "Seller Hub & Inventory Dashboard — Basketo" }],
  }),
  component: SellerDashboardPage,
});

const PRESET_IMAGES = [
  {
    label: "Fashion Apparel",
    url: "/images/marketplace/marketplace_fashion_editorial_1795846688681.jpg",
  },
  {
    label: "Electronics & Tech",
    url: "/images/marketplace/marketplace_electronics_desk_1795846689328.jpg",
  },
  {
    label: "Home & Kitchen",
    url: "/images/marketplace/marketplace_home_living_1795846689347.jpg",
  },
  {
    label: "Beauty & Care",
    url: "/images/marketplace/marketplace_beauty_skincare_1795846690286.jpg",
  },
  {
    label: "Sports & Footwear",
    url: "/images/marketplace/marketplace_sports_gear_1795846690838.jpg",
  },
];

function SellerDashboardPage() {
  const sellerProducts = useSellerProducts();
  const [orders, setOrders] = useState([]);
  const [showForm, setShowForm] = useState(true);
  const [form, setForm] = useState({
    name: "",
    department: "fashion",
    category_id: "mens-shirts",
    brand: "Atelier Loom",
    sellerName: "Verified Partner Store",
    price: "",
    compare_at_price: "",
    stock: "25",
    unit: "Standard Edition",
    sizes: "S, M, L, XL",
    tryOnType: "",
    image: PRESET_IMAGES[0].url,
    description: "",
    specsText: "Material: 100% Organic Cotton\nOrigin: Made in India",
  });

  useEffect(() => {
    fetch("/api/admin-orders")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json && Array.isArray(json.orders)) {
          setOrders(json.orders.slice(0, 8));
        }
      })
      .catch(() => {});
  }, []);

  const totalStock = sellerProducts.reduce(
    (sum, p) => sum + (Number(p.stock) || 0),
    0,
  );
  const lowStockCount = sellerProducts.filter(
    (p) => Number(p.stock) <= 5,
  ).length;

  const activeDepartment = MARKETPLACE_DEPARTMENTS.find(
    (d) => d.id === form.department,
  );

  async function handlePublishProduct(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.price) {
      toast.error("Please enter a product name and selling price");
      return;
    }
    const specs = {};
    form.specsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => {
        const idx = line.indexOf(":");
        if (idx > 0) {
          const k = line.slice(0, idx).trim();
          const v = line.slice(idx + 1).trim();
          if (k && v) specs[k] = v;
        }
      });

    const sizes = form.sizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const created = await sellerStore.upsertProduct({
      name: form.name.trim(),
      department: form.department,
      category_id: form.category_id,
      brand: form.brand.trim() || "Basketo Partner",
      sellerName: form.sellerName.trim() || "Verified Partner Store",
      price: Number(form.price),
      compare_at_price: form.compare_at_price
        ? Number(form.compare_at_price)
        : null,
      stock: Number(form.stock) || 0,
      unit: form.unit.trim() || "1 Unit",
      sizes: sizes.length ? sizes : undefined,
      tryOnType: form.tryOnType || undefined,
      images: [form.image || PRESET_IMAGES[0].url],
      description:
        form.description.trim() ||
        `${form.name.trim()} crafted and fulfilled by ${form.sellerName || "Verified Seller"}.`,
      specs,
    });

    toast.success(`Published "${created.name}" to the live Shop catalog`);
    setForm((prev) => ({
      ...prev,
      name: "",
      price: "",
      compare_at_price: "",
      description: "",
    }));
  }

  return (
    <div className="min-h-screen bg-slate-50/60 pb-28 sm:pb-0">
      <Navbar />

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Store className="h-3.5 w-3.5" />
              <span>Multi-Vendor Seller Center</span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-black text-slate-900">
              Seller Products &amp; Inventory Hub
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Publish items across Fashion, Electronics, Home, Beauty &amp;
              Sports — updates appear live in Search and Shop.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
            >
              <Plus className="h-4 w-4" />
              <span>{showForm ? "Hide Listing Form" : "Add New Product"}</span>
            </button>
            <Link
              to="/shop"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              View Live Storefront
            </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Seller Listings</span>
              <Store className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-2 font-display text-2xl font-black text-slate-900 tabular-nums">
              {sellerProducts.length}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Total Inventory Units</span>
              <Boxes className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="mt-2 font-display text-2xl font-black text-slate-900 tabular-nums">
              {totalStock.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Low Stock Alerts</span>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-2 font-display text-2xl font-black text-slate-900 tabular-nums">
              {lowStockCount}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Recent Orders</span>
              <Package className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-2 font-display text-2xl font-black text-slate-900 tabular-nums">
              {orders.length}
            </div>
          </div>
        </div>

        {showForm && (
          <form
            onSubmit={handlePublishProduct}
            className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Create Marketplace Product Listing
                </h2>
                <p className="text-xs text-slate-500">
                  Saved to MongoDB + synced across the live catalog
                </p>
              </div>
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block text-xs font-bold text-slate-700">
                Product Name *
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g., Merino Knit Crewneck Sweater"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </label>

              <label className="block text-xs font-bold text-slate-700">
                Department
                <select
                  value={form.department}
                  onChange={(e) => {
                    const nextDept = MARKETPLACE_DEPARTMENTS.find(
                      (d) => d.id === e.target.value,
                    );
                    setForm((prev) => ({
                      ...prev,
                      department: e.target.value,
                      category_id:
                        nextDept?.categories?.[0] || prev.category_id,
                    }));
                  }}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500"
                >
                  {MARKETPLACE_DEPARTMENTS.filter((d) => d.id !== "all").map(
                    (d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ),
                  )}
                </select>
              </label>

              <label className="block text-xs font-bold text-slate-700">
                Category Slug
                <select
                  value={form.category_id}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      category_id: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500"
                >
                  {(activeDepartment?.categories?.length
                    ? activeDepartment.categories
                    : ["groceries"]
                  ).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-bold text-slate-700">
                Brand Name
                <input
                  type="text"
                  value={form.brand}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, brand: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </label>

              <label className="block text-xs font-bold text-slate-700">
                Selling Price ({"\u20B9"}) *
                <input
                  type="number"
                  required
                  min="1"
                  value={form.price}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, price: e.target.value }))
                  }
                  placeholder="1999"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </label>

              <label className="block text-xs font-bold text-slate-700">
                MRP / Compare-at Price ({"\u20B9"})
                <input
                  type="number"
                  min="1"
                  value={form.compare_at_price}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      compare_at_price: e.target.value,
                    }))
                  }
                  placeholder="2499"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </label>

              <label className="block text-xs font-bold text-slate-700">
                Initial Stock Quantity
                <input
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, stock: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </label>

              <label className="block text-xs font-bold text-slate-700">
                Sizes (comma-separated)
                <input
                  type="text"
                  value={form.sizes}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, sizes: e.target.value }))
                  }
                  placeholder="S, M, L, XL"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </label>

              <label className="block text-xs font-bold text-slate-700">
                Virtual Try-On Overlay
                <select
                  value={form.tryOnType}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, tryOnType: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500"
                >
                  <option value="">None</option>
                  <option value="shirt">Shirt / Top</option>
                  <option value="dress">Dress</option>
                  <option value="jacket">Jacket / Layer</option>
                  <option value="eyewear">Eyewear / Sunglasses</option>
                  <option value="watch">Watch / Wearable</option>
                </select>
              </label>

              <label className="block text-xs font-bold text-slate-700 sm:col-span-2 lg:col-span-1">
                Product Image Preset
                <select
                  value={form.image}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, image: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500"
                >
                  {PRESET_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-bold text-slate-700 sm:col-span-2">
                Description
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Highlights, fabric or hardware features..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </label>

              <label className="block text-xs font-bold text-slate-700 sm:col-span-2 lg:col-span-3">
                Specifications (Key: Value per line)
                <textarea
                  rows={2}
                  value={form.specsText}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, specsText: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-900 outline-none focus:border-emerald-500 focus:bg-white"
                />
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 transition"
              >
                <Plus className="h-4 w-4" />
                <span>Publish Product to Marketplace</span>
              </button>
            </div>
          </form>
        )}

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
            Seller Inventory Management ({sellerProducts.length})
          </h2>

          {sellerProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
              No custom seller listings added yet. Use the form above to publish
              your first product.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                    <th className="py-3 pr-4">Product</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Stock Level</th>
                    <th className="py-3 pl-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sellerProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/60">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              (p.images && p.images[0]) || PRESET_IMAGES[0].url
                            }
                            alt={p.name}
                            className="h-10 w-10 rounded-lg object-cover border border-slate-200"
                          />
                          <div>
                            <Link
                              to="/product/$slug"
                              params={{ slug: p.slug }}
                              className="font-bold text-slate-900 hover:text-emerald-700"
                            >
                              {p.name}
                            </Link>
                            <div className="text-[11px] text-slate-500">
                              {p.brand} · {p.category_id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 capitalize text-slate-700 font-semibold">
                        {p.department || "marketplace"}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 tabular-nums">
                        {"\u20B9"}
                        {Math.round(p.price).toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4">
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1">
                          <button
                            type="button"
                            onClick={() =>
                              sellerStore.updateStock(p.id, Number(p.stock) - 1)
                            }
                            className="grid h-5 w-5 place-items-center rounded bg-slate-100 hover:bg-slate-200"
                            aria-label="Decrease stock"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center font-bold tabular-nums">
                            {p.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              sellerStore.updateStock(p.id, Number(p.stock) + 1)
                            }
                            className="grid h-5 w-5 place-items-center rounded bg-slate-100 hover:bg-slate-200"
                            aria-label="Increase stock"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            sellerStore.deleteProduct(p.id);
                            toast.info(`Removed "${p.name}" from inventory`);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 font-bold text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
            Marketplace Order Fulfillment Queue
          </h2>
          {orders.length === 0 ? (
            <p className="text-xs text-slate-500">
              No marketplace orders recorded yet. Orders placed via checkout
              will appear here for dispatch tracking.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-2xl border border-slate-200 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-slate-900">
                      #{String(o.id).slice(-8)}
                    </span>
                    <span className="font-bold uppercase text-emerald-700">
                      {o.status || "confirmed"}
                    </span>
                  </div>
                  <div className="text-sm font-black text-slate-900 tabular-nums">
                    {"\u20B9"}
                    {Math.round(Number(o.total) || 0).toLocaleString("en-IN")}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {(o.items || []).length} items ·{" "}
                    {o.paymentMethod || "Online"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
