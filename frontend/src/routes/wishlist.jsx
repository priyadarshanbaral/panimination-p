import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useSyncExternalStore } from "react";
import { useQuery, queryOptions } from "@tanstack/react-query";
import { Heart, ShoppingBag, ArrowRight, Sparkles } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/site/ProductCard";
import { store } from "@/lib/flipkart-store";
import { useSellerProducts } from "@/lib/seller-store";
import {
  listProducts,
  CURATED_BASKETO_PRODUCTS,
} from "@backend/functions/products.functions";

const allProductsQO = queryOptions({
  queryKey: ["products", "wishlist-catalog"],
  queryFn: () => listProducts({ data: {} }),
});

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [{ title: "Saved Wishlist — Basketo" }],
  }),
  component: WishlistPage,
});

function WishlistPage() {
  useSyncExternalStore(
    (cb) => store.subscribe(cb),
    store.getSnapshotVersion,
    store.getSnapshotVersion,
  );
  const sellerProducts = useSellerProducts();
  const { data: catalog = CURATED_BASKETO_PRODUCTS } = useQuery(allProductsQO);
  const user = store.currentUser;
  const wishlistIds = store.wishlist;

  const mergedCatalog = useMemo(() => {
    const map = new Map();
    for (const p of [
      ...sellerProducts,
      ...catalog,
      ...CURATED_BASKETO_PRODUCTS,
    ]) {
      if (p?.id) map.set(p.id, p);
    }
    return [...map.values()];
  }, [sellerProducts, catalog]);

  const savedProducts = useMemo(
    () => mergedCatalog.filter((p) => wishlistIds.includes(p.id)),
    [mergedCatalog, wishlistIds],
  );

  return (
    <div className="min-h-screen bg-slate-50/60 pb-28 sm:pb-0">
      <Navbar />

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-600">
              <Heart className="h-3.5 w-3.5 fill-rose-500" />
              <span>Saved Favorites</span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-black text-slate-900">
              Your Marketplace Wishlist ({savedProducts.length})
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Keep track of fashion picks, tech upgrades, and daily essentials.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 transition"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-10">
        {!user && savedProducts.length === 0 ? (
          <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
            <Heart className="mx-auto h-10 w-10 text-rose-500" />
            <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
              Sign in to sync your wishlist
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Save favorite laptops, apparel, home decor and groceries across
              all your devices.
            </p>
            <Link
              to="/auth"
              search={{ redirect_to: "/wishlist" }}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Sign In to Continue
            </Link>
          </div>
        ) : savedProducts.length === 0 ? (
          <div className="mx-auto max-w-md rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
              Your wishlist is empty
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Tap the heart icon on any product card to save it for later.
            </p>
            <Link
              to="/shop"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {savedProducts.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}

        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Recommended For Your Wishlist</span>
            </div>
            <Link
              to="/shop"
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {mergedCatalog.slice(0, 4).map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
