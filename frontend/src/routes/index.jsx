import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useState, useEffect, useMemo } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { ProductCard } from "@/components/site/ProductCard";
import {
  listCategories,
  listProducts,
} from "@backend/functions/products.functions";
import {
  MARKETPLACE_DEPARTMENTS,
  MARKETPLACE_FLAGSHIP_PRODUCTS,
  RECOMMENDATION_MOODS,
  getTimeOfDayGreeting,
} from "../../../shared/marketplace-catalog.js";
import { useSellerProducts } from "@/lib/seller-store";
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  Sparkles,
  Zap,
  Tag,
  Star,
  Copy,
  Check,
  Scale,
  Wand2,
  Store,
} from "lucide-react";
import { toast } from "sonner";

const PRODUCT_GRID_CLASS =
  "grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4";

const catsQO = () =>
  queryOptions({ queryKey: ["categories"], queryFn: () => listCategories() });
const featuredQO = () =>
  queryOptions({
    queryKey: ["products", "featured"],
    queryFn: () => listProducts({ data: { featured: true } }),
  });

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Basketo — All-in-One Multi-Category Marketplace" },
      {
        name: "description",
        content:
          "Shop Fashion, Electronics, Home & Kitchen, Beauty, Sports, Footwear and 15-minute Fresh Groceries on Basketo.",
      },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(catsQO()),
      context.queryClient.ensureQueryData(featuredQO()),
    ]);
  },
  component: HomePage,
});

const VOUCHERS = [
  {
    code: "SUPER100",
    title: "Instant ₹100 OFF",
    sub: "On marketplace orders above ₹999",
  },
  {
    code: "FLIPKART50",
    title: "Flat ₹50 OFF",
    sub: "On daily essentials above ₹499",
  },
  {
    code: "FREESHIP",
    title: "Zero Delivery Fee",
    sub: "On qualifying orders above ₹299",
  },
  {
    code: "FRESH20",
    title: "Flat 20% OFF",
    sub: "Valid on first marketplace checkout",
  },
];

const TESTIMONIALS = [
  {
    name: "Pooja Sharma",
    role: "Verified Buyer · Bhubaneswar",
    comment:
      "Ordered linen shirts after checking the Virtual Try-On studio alongside weekly groceries — everything arrived crisp and on time.",
    product: "Atelier Linen Shirt",
  },
  {
    name: "Arjun Verma",
    role: "Verified Buyer · Mumbai",
    comment:
      "Used Basketo's side-by-side laptop comparison table to compare RAM, displays, and battery specs before picking the AeroBook Pro 14.",
    product: "AeroBook Pro 14",
  },
  {
    name: "Sneha Reddy",
    role: "Verified Buyer · Hyderabad",
    comment:
      "Smooth multi-category checkout, instant coupon validation, and live Shiprocket courier tracking from dispatch to doorstep.",
    product: "Elemental Vitamin C",
  },
];

function HomePage() {
  const { data: cats } = useSuspenseQuery(catsQO());
  const { data: featured } = useSuspenseQuery(featuredQO());
  const sellerProducts = useSellerProducts();

  const [activeDepartment, setActiveDepartment] = useState("all");
  const [activeMood, setActiveMood] = useState("auto");
  const [activeCatalogTab, setActiveCatalogTab] = useState("all");
  const [recentIds, setRecentIds] = useState([]);
  const [copiedCode, setCopiedCode] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const [timeContext, setTimeContext] = useState(() =>
    getTimeOfDayGreeting(14),
  );

  useEffect(() => {
    setTimeContext(getTimeOfDayGreeting());
    try {
      const stored = localStorage.getItem("basketo_recently_viewed");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setRecentIds(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const allMergedProducts = useMemo(() => {
    const map = new Map();
    for (const p of [
      ...sellerProducts,
      ...MARKETPLACE_FLAGSHIP_PRODUCTS,
      ...featured,
    ]) {
      if (p?.id && !map.has(p.id)) {
        map.set(p.id, p);
      }
    }
    return [...map.values()];
  }, [sellerProducts, featured]);

  const currentDepartmentObj =
    MARKETPLACE_DEPARTMENTS.find((d) => d.id === activeDepartment) ||
    MARKETPLACE_DEPARTMENTS[0];

  const departmentProducts = useMemo(() => {
    if (activeDepartment === "all") {
      return MARKETPLACE_FLAGSHIP_PRODUCTS.slice(0, 8);
    }
    return allMergedProducts
      .filter(
        (p) =>
          p.department === activeDepartment ||
          currentDepartmentObj.categories.includes(p.category_id),
      )
      .slice(0, 8);
  }, [activeDepartment, allMergedProducts, currentDepartmentObj]);

  const aiRecommendedProducts = useMemo(() => {
    const moodObj = RECOMMENDATION_MOODS.find((m) => m.id === activeMood);
    const viewedCategories = new Set(
      recentIds.map((r) => r.category_id).filter(Boolean),
    );
    const preferredCats =
      activeMood === "auto"
        ? new Set([...timeContext.preferredCategories, ...viewedCategories])
        : new Set(moodObj?.categories || []);

    const scored = allMergedProducts.map((p) => {
      let score = Number(p.rating) || 4.5;
      if (preferredCats.has(p.category_id)) score += 3;
      if (activeMood === "auto" && recentIds.some((r) => r.id === p.id)) {
        score += 1.5;
      }
      if (p.is_on_sale) score += 0.5;
      return { p, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 4).map((x) => x.p);
  }, [activeMood, recentIds, timeContext, allMergedProducts]);

  const filteredCatalog =
    activeCatalogTab === "all"
      ? allMergedProducts
      : allMergedProducts.filter((p) => p.category_id === activeCatalogTab);

  function handleCopyVoucher(code) {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    toast.success(`Coupon code ${code} copied! Apply at checkout.`);
    setTimeout(() => setCopiedCode(null), 3000);
  }

  function handleSubscribeNewsletter(e) {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    setSubscribed(true);
    toast.success(
      "Thank you for subscribing! Check your inbox for ₹150 welcome discount.",
    );
    setNewsletterEmail("");
  }

  return (
    <div className="bk-storefront min-h-screen bg-slate-50/60 pb-28 sm:pb-0 overflow-x-hidden">
      <Navbar />
      <Hero />

      {/* Section 1: Department Experiences + Flagship Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <div className="text-xs font-semibold text-emerald-700">
              Multi-Category Storefront · {currentDepartmentObj.name}
            </div>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight text-balance">
              {currentDepartmentObj.name}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              {currentDepartmentObj.tagline}
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {MARKETPLACE_DEPARTMENTS.map((dept) => (
              <button
                key={dept.id}
                type="button"
                onClick={() => setActiveDepartment(dept.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  activeDepartment === dept.id
                    ? "bg-slate-900 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                {dept.shortName}
              </button>
            ))}
          </div>
        </div>

        <div className={PRODUCT_GRID_CLASS}>
          {departmentProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-5">
          <div className="grid flex-1 gap-3 sm:grid-cols-3">
            <Link
              to="/try-on"
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-emerald-500"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                <Wand2 className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900">
                  AI Virtual Try-On
                </div>
                <div className="truncate text-[11px] text-slate-500">
                  Preview shirts, dresses &amp; eyewear
                </div>
              </div>
            </Link>

            <Link
              to="/compare"
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-emerald-500"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-800">
                <Scale className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900">
                  Product Comparison
                </div>
                <div className="truncate text-[11px] text-slate-500">
                  Compare laptops, prices &amp; specs
                </div>
              </div>
            </Link>

            <Link
              to="/seller"
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-emerald-500"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-700">
                <Store className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900">
                  Seller Dashboard
                </div>
                <div className="truncate text-[11px] text-slate-500">
                  Manage products &amp; stock levels
                </div>
              </div>
            </Link>
          </div>

          <Link
            to="/shop"
            search={
              activeDepartment !== "all" ? { department: activeDepartment } : {}
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white hover:bg-emerald-700 transition whitespace-nowrap shrink-0"
          >
            <span>Browse {currentDepartmentObj.shortName}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Section 2: AI Smart Recommendations */}
      <section className="border-y border-slate-200/80 bg-white py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Sparkles className="h-3.5 w-3.5" />
                <span>AI Recommendations · {timeContext.period} Selection</span>
              </div>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-slate-900">
                Picked For Your Mood &amp; Interests
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                {RECOMMENDATION_MOODS.find((m) => m.id === activeMood)
                  ?.description || timeContext.hint}
              </p>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {RECOMMENDATION_MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveMood(m.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    activeMood === m.id
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className={PRODUCT_GRID_CLASS}>
            {aiRecommendedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Categories & Full Marketplace Catalog */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        <div>
          <div className="flex items-end justify-between gap-3 mb-5">
            <div>
              <div className="text-xs font-semibold text-slate-500">
                All Aisles · {cats.length} Categories
              </div>
              <h2 className="mt-1 font-display text-2xl font-black text-slate-900">
                Explore Every Category
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline whitespace-nowrap shrink-0"
            >
              <span>All Categories</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {cats.slice(0, 12).map((c) => (
              <Link
                key={c.id}
                to="/shop"
                search={{ category: c.slug }}
                className="group flex flex-col items-center rounded-2xl border border-slate-200/90 bg-white p-3.5 text-center transition hover:border-emerald-500/60 hover:shadow-md"
              >
                <div
                  className="grid h-12 w-12 place-items-center rounded-xl text-2xl transition group-hover:scale-105"
                  style={{ backgroundColor: `${c.color}15` }}
                >
                  <span>{c.icon}</span>
                </div>
                <h3 className="mt-2.5 text-xs sm:text-sm font-bold text-slate-800 group-hover:text-emerald-700 line-clamp-1">
                  {c.name}
                </h3>
                <span className="mt-0.5 text-[11px] text-slate-400">
                  Express Delivery
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>
                  Customer Favorites · {filteredCatalog.length} items ready
                </span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-black text-slate-900">
                Trending Across Basketo
              </h2>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {[
                { id: "all", label: "All Items" },
                { id: "laptops", label: "Laptops" },
                { id: "mens-shirts", label: "Menswear" },
                { id: "womens-dresses", label: "Dresses" },
                { id: "smartphones", label: "Mobiles" },
                { id: "furniture", label: "Furniture" },
                { id: "skin-care", label: "Skincare" },
                { id: "sports-accessories", label: "Fitness" },
                { id: "groceries", label: "Groceries" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCatalogTab(tab.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    activeCatalogTab === tab.id
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className={PRODUCT_GRID_CLASS}>
            {filteredCatalog.slice(0, 12).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <Link
              to="/shop"
              search={
                activeCatalogTab !== "all" ? { category: activeCatalogTab } : {}
              }
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-7 py-3 text-xs sm:text-sm font-bold text-white hover:bg-emerald-600 transition"
            >
              <span>
                Explore Full Marketplace ({allMergedProducts.length} products)
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 4: Member Coupons, Guarantees & Verified Reviews */}
      <section className="border-t border-slate-200/80 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {VOUCHERS.map((v) => (
              <div
                key={v.code}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <div>
                  <h3 className="font-display text-sm font-extrabold text-slate-900">
                    {v.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">{v.sub}</p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5">
                  <span className="font-mono text-xs font-black tracking-wider text-slate-800">
                    {v.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyVoucher(v.code)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                  >
                    {copiedCode === v.code ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Zap,
                title: "15-Min Groceries & Express Tech",
                desc: "Hyperlocal fresh hubs plus rapid same-day dispatch for electronics and fashion.",
              },
              {
                icon: Tag,
                title: "Verified Multi-Brand Hub",
                desc: "Compare laptops, test apparel in Virtual Try-On, and shop certified sellers.",
              },
              {
                icon: ShieldCheck,
                title: "7-Day Easy Replacement",
                desc: "Instant refunds and hassle-free returns directly from your orders dashboard.",
              },
              {
                icon: Truck,
                title: "Free Delivery > ₹499",
                desc: "Zero shipping fees across India on qualifying household and lifestyle carts.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                  <item.icon className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-5"
              >
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  &ldquo;{t.comment}&rdquo;
                </p>
                <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{t.name}</div>
                    <div className="text-[11px] text-slate-500">{t.role}</div>
                  </div>
                  <span className="font-semibold text-emerald-700">
                    {t.product}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-center">
            <h3 className="font-display text-xl font-black text-slate-900">
              Get ₹150 OFF on Your Next Order
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Subscribe for new laptop releases, seasonal fashion drops, and
              daily produce alerts.
            </p>
            <form
              onSubmit={handleSubscribeNewsletter}
              className="mt-4 flex flex-col sm:flex-row gap-2"
            >
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address..."
                required
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition whitespace-nowrap"
              >
                {subscribed ? "Subscribed!" : "Subscribe"}
              </button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
