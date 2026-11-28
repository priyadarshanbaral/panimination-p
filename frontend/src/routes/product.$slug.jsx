import {
  createFileRoute,
  Link,
  notFound,
  useNavigate,
} from "@tanstack/react-router";
import { useQuery, queryOptions } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import {
  Minus,
  Plus,
  Star,
  Truck,
  ShieldCheck,
  Heart,
  Zap,
  ShoppingBag,
  Tag,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  MapPin,
  ThumbsUp,
  Scale,
  Wand2,
  Store,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/site/ProductCard";
import {
  getProduct,
  listProducts,
} from "@backend/functions/products.functions";
import { cart } from "@/lib/cart-store";
import { store } from "@/lib/flipkart-store";
import { compareStore, useCompare } from "@/lib/compare-store";
import { useSellerProducts } from "@/lib/seller-store";
import { toast } from "sonner";

const FALLBACK_IMG =
  "/images/marketplace/marketplace_home_living_1795846689347.jpg";

const productQO = (slug) =>
  queryOptions({
    queryKey: ["product", slug],
    queryFn: () => getProduct({ data: { slug } }),
  });

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(productQO(params.slug));
    if (!p && !params.slug.startsWith("sel-")) {
      throw notFound();
    }
    return p;
  },
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.replace(/-/g, " ")} — Basketo` },
      {
        name: "description",
        content:
          "Shop fashion, electronics, home, beauty & fresh groceries with instant dispatch and quality guarantee.",
      },
    ],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <div className="min-h-screen bg-bk-background">
      <Navbar />
      <div className="mx-auto max-w-xl px-6 py-32 text-center">
        <h1 className="font-display text-3xl font-bold text-bk-ink">
          Product not found
        </h1>
        <Link
          to="/shop"
          className="mt-4 inline-flex font-semibold text-bk-primary"
        >
          ← Back to shop
        </Link>
      </div>
    </div>
  ),
});

function ProductPage() {
  const { slug } = Route.useParams();
  const sellerProducts = useSellerProducts();
  const { items: compareItems } = useCompare();

  const { data: serverProduct } = useQuery({
    ...productQO(slug),
  });

  const product = useMemo(() => {
    if (serverProduct) return serverProduct;
    return sellerProducts.find((p) => p.slug === slug || p.id === slug) || null;
  }, [serverProduct, sellerProducts, slug]);

  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [pinCode, setPinCode] = useState("751019");
  const [pinVerified, setPinVerified] = useState(false);
  const [activeTab, setActiveTab] = useState("specs");
  const [recentItems, setRecentItems] = useState([]);
  const [, setTick] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [ratingInput, setRatingInput] = useState(5);
  const [headlineInput, setHeadlineInput] = useState("");
  const [commentInput, setCommentInput] = useState("");

  useEffect(() => {
    return store.subscribe(() => setTick((t) => t + 1));
  }, []);

  useEffect(() => {
    if (!product) return;
    setSelectedSize(product.sizes?.[0] || "");
    setSelectedColor(product.colors?.[0]?.name || "");
    setActiveImageIndex(0);
  }, [product]);

  const user = store.currentUser;

  useEffect(() => {
    if (!product) return;
    try {
      const stored = localStorage.getItem("basketo_recently_viewed");
      let list = stored ? JSON.parse(stored) : [];
      list = list.filter((item) => item.id !== product.id);
      list.unshift({
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        compare_at_price: product.compare_at_price,
        unit: product.unit,
        brand: product.brand,
        category_id: product.category_id,
        stock: product.stock,
        images: product.images,
        rating: product.rating,
        is_on_sale: product.is_on_sale,
      });
      list = list.slice(0, 6);
      localStorage.setItem("basketo_recently_viewed", JSON.stringify(list));
      setRecentItems(list.filter((item) => item.id !== product.id));
    } catch {
      // Ignore storage errors
    }
  }, [product]);

  const { data: relatedProducts = [] } = useQuery({
    queryKey: ["related-products", product?.category_id],
    queryFn: () =>
      listProducts({ data: { category: product?.category_id || undefined } }),
    enabled: !!product?.category_id,
  });

  if (!product) {
    return (
      <div className="min-h-screen bg-bk-background">
        <Navbar />
        <div className="mx-auto max-w-xl px-6 py-32 text-center">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Loading product...
          </h1>
        </div>
      </div>
    );
  }

  const p = product;
  const images = p.images?.length > 0 ? p.images : [FALLBACK_IMG];
  const activeImg = images[activeImageIndex] || images[0];
  const off = product.compare_at_price
    ? Math.round(
        ((product.compare_at_price - product.price) /
          product.compare_at_price) *
          100,
      )
    : 0;
  const isSavedInWishlist = store.isWishlisted(product.id);
  const isCompared = compareItems.some((c) => c.id === product.id);

  const variantLabel = [
    selectedSize ? `Size ${selectedSize}` : null,
    selectedColor || null,
  ]
    .filter(Boolean)
    .join(" · ");

  function handleAddToCart() {
    if (!user) {
      navigate({ to: "/auth", search: { redirect_to: `/product/${slug}` } });
      toast.info("Please sign in to add items to cart");
      return;
    }
    if (user.role === "admin") {
      toast.error("Administrators cannot purchase products.");
      navigate({ to: "/admin" });
      return;
    }
    cart.add(
      {
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: Number(p.price),
        image: activeImg,
        unit: variantLabel || p.unit,
      },
      qty,
    );
    toast.success(`Added ${qty} × ${p.name} to cart`);
  }

  function handleBuyNow() {
    if (!user) {
      navigate({ to: "/auth", search: { redirect_to: `/product/${slug}` } });
      toast.info("Please sign in to proceed with checkout");
      return;
    }
    if (user.role === "admin") {
      toast.error("Administrators cannot purchase products.");
      navigate({ to: "/admin" });
      return;
    }
    cart.add(
      {
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: Number(p.price),
        image: activeImg,
        unit: variantLabel || p.unit,
      },
      qty,
    );
    toast.success("Proceeding to checkout");
    navigate({ to: "/cart" });
  }

  function handleToggleWishlist() {
    if (!user) {
      navigate({ to: "/auth", search: { redirect_to: `/product/${slug}` } });
      toast.info("Please sign in to save items to your wishlist");
      return;
    }
    const added = store.toggleWishlist(product.id);
    if (added) toast.success(`Saved ${product.name} to wishlist`);
    else toast.info(`Removed ${product.name} from wishlist`);
  }

  function handleToggleCompare() {
    const res = compareStore.toggle(product);
    if (!res.ok && res.reason === "full") {
      toast.error(`You can compare up to ${res.max} products at once`);
      return;
    }
    if (res.added) toast.success(`Added ${product.name} to comparison`);
    else toast.info(`Removed ${product.name} from comparison`);
  }

  function handleSubmitReview(e) {
    e.preventDefault();
    if (!headlineInput.trim() || !commentInput.trim()) {
      toast.error("Please enter a headline and comment for your review");
      return;
    }
    store.addReview({
      productId: product.id,
      rating: ratingInput,
      headline: headlineInput.trim(),
      comment: commentInput.trim(),
    });
    toast.success("Thank you! Your verified review has been posted.");
    setHeadlineInput("");
    setCommentInput("");
    setShowReviewForm(false);
  }

  const productReviews = [
    ...store.reviews.filter((r) => r.productId === product.id),
    {
      id: "seed-1",
      productId: product.id,
      userId: "u-101",
      userName: "Rahul Verma",
      rating: 5,
      headline: "Outstanding quality and authentic build!",
      comment:
        "Arrived in secure packaging right on schedule. Genuine product, exactly as specified. Highly recommended!",
      isVerifiedPurchase: true,
      createdAt: "2 days ago",
      helpfulCount: 14,
    },
    {
      id: "seed-2",
      productId: product.id,
      userId: "u-102",
      userName: "Pooja Hegde",
      rating: 4,
      headline: "Great value for money",
      comment:
        "Very competitive price with reliable delivery and easy replacement coverage.",
      isVerifiedPurchase: true,
      createdAt: "5 days ago",
      helpfulCount: 7,
    },
  ];

  const specEntries = product.specs ? Object.entries(product.specs) : [];

  return (
    <div className="min-h-screen bg-bk-background">
      <Navbar />

      <main className="mx-auto bk-container pt-4 pb-28 sm:py-8">
        <nav className="mb-6 flex items-center gap-1 text-xs text-bk-muted sm:text-sm">
          <Link to="/" className="hover:text-bk-primary transition">
            Home
          </Link>
          <span className="mx-1 text-bk-muted/50">/</span>
          <Link to="/shop" className="hover:text-bk-primary transition">
            Shop
          </Link>
          {product.categories && (
            <>
              <span className="mx-1 text-bk-muted/50">/</span>
              <Link
                to="/shop"
                search={{ category: product.categories.slug }}
                className="capitalize hover:text-bk-primary transition"
              >
                {product.categories.name}
              </Link>
            </>
          )}
          <span className="mx-1 text-bk-muted/50">/</span>
          <span className="truncate max-w-[200px] font-medium text-bk-ink sm:max-w-none">
            {product.name}
          </span>
        </nav>

        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Image Gallery & Primary Actions */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-4">
              <div className="group relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                <motion.img
                  key={activeImg}
                  initial={{ opacity: 0.6, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25 }}
                  src={activeImg}
                  alt={product.name}
                  onError={(e) => {
                    if (e.currentTarget.src !== FALLBACK_IMG) {
                      e.currentTarget.src = FALLBACK_IMG;
                    }
                  }}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {off > 0 && (
                  <span className="absolute left-3 top-3 z-20 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 px-2.5 py-0.5 text-[10px] font-black text-white shadow-sm uppercase tracking-tighter">
                    {off}% OFF
                  </span>
                )}
                <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-bk-primary/90 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Basketo Assured</span>
                </div>
                <button
                  onClick={handleToggleWishlist}
                  className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full bg-white/95 backdrop-blur shadow-sm transition-all duration-200 hover:scale-110 active:scale-95"
                  aria-label="Save to Wishlist"
                >
                  <Heart
                    className={`h-5 w-5 ${isSavedInWishlist ? "fill-rose-500 text-rose-500" : "text-slate-600"}`}
                  />
                </button>
              </div>

              {images.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImageIndex(i)}
                      className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-bk-surface p-1 transition-all duration-200 ${
                        activeImageIndex === i
                          ? "border-bk-primary shadow-sm scale-105 ring-2 ring-bk-primary/20"
                          : "border-bk-border/70 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img}
                        alt=""
                        className="h-full w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}

              <div className="hidden grid-cols-3 gap-2.5 pt-2 sm:grid">
                <button
                  onClick={handleAddToCart}
                  className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-bk-primary bg-bk-primary/5 px-3 py-3 text-xs font-bold text-bk-primary transition hover:bg-bk-primary/10 active:scale-[0.99] whitespace-nowrap"
                >
                  <ShoppingBag className="h-4 w-4 shrink-0" />
                  <span>Add to Cart</span>
                </button>
                <button
                  onClick={handleBuyNow}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-3 text-xs font-bold text-white shadow-md transition hover:brightness-105 active:scale-[0.99] whitespace-nowrap"
                >
                  <Zap className="h-4 w-4 fill-white shrink-0" />
                  <span>Buy Now</span>
                </button>
                <Link
                  to="/try-on"
                  search={{ slug: product.slug, img: activeImg }}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-600 active:scale-[0.99] whitespace-nowrap"
                >
                  <Wand2 className="h-4 w-4 shrink-0" />
                  <span>Try On</span>
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleCompare}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition ${
                    isCompared
                      ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <Scale className="h-4 w-4" />
                  <span>
                    {isCompared ? "In Compare Tray" : "Compare Specs"}
                  </span>
                </button>

                <Link
                  to="/compare"
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Scale className="h-4 w-4" />
                  <span>View Compare Matrix</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Product Details */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-bk-primary">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{product.categories?.name || "Premium Selection"}</span>
                {product.brand && (
                  <>
                    <span className="text-slate-300">·</span>
                    <span className="text-slate-600">{product.brand}</span>
                  </>
                )}
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-bk-ink sm:text-3xl md:text-4xl">
                {product.name}
              </h1>
              <p className="mt-1 text-sm text-bk-muted flex flex-wrap items-center gap-2">
                <span>{product.unit}</span>
                {product.sellerName && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                    · <Store className="h-3.5 w-3.5 text-emerald-600" /> Sold by{" "}
                    {product.sellerName}
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 rounded-lg bg-bk-primary px-2.5 py-1 text-xs font-bold text-white tabular-nums">
                <span>{product.rating}</span>
                <Star className="h-3.5 w-3.5 fill-white" />
              </div>
              <span className="text-sm font-medium text-bk-muted tabular-nums">
                {(product.sold_count * 3).toLocaleString("en-IN")} Ratings &amp;{" "}
                {productReviews.length} Reviews
              </span>
              <span className="text-xs text-bk-muted">•</span>
              <span className="text-xs font-semibold text-bk-success tabular-nums">
                {product.sold_count} verified buyers this month
              </span>
            </div>

            <div className="bk-card rounded-2xl p-5">
              <div className="flex items-baseline gap-3">
                <span className="font-display font-extrabold text-bk-ink text-3xl tabular-nums">
                  {"\u20B9"}
                  {Math.round(product.price).toLocaleString("en-IN")}
                </span>
                {product.compare_at_price && (
                  <>
                    <span className="text-lg text-bk-muted line-through tabular-nums">
                      {"\u20B9"}
                      {Math.round(product.compare_at_price).toLocaleString(
                        "en-IN",
                      )}
                    </span>
                    <span className="font-bold text-bk-success tabular-nums">
                      {off}% off
                    </span>
                  </>
                )}
              </div>
              <div className="mt-1 text-xs text-bk-muted">
                Inclusive of all taxes. Free delivery on orders over ₹499.
              </div>

              <div className="mt-4 space-y-2 border-t border-bk-border/60 pt-4">
                <div className="text-xs font-bold uppercase tracking-wider text-bk-ink">
                  Available Offers
                </div>
                <div className="flex items-start gap-2 text-xs text-bk-muted">
                  <Tag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bk-success" />
                  <span>
                    <strong className="text-bk-ink">Bank Offer:</strong> 5%
                    Unlimited Cashback on Axis Bank Card
                  </span>
                </div>
                <div className="flex items-start gap-2 text-xs text-bk-muted">
                  <Tag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bk-success" />
                  <span>
                    <strong className="text-bk-ink">Special Offer:</strong> Flat
                    ₹50 off with code{" "}
                    <code className="rounded bg-bk-border px-1 py-0.5 font-bold text-bk-ink">
                      FLIPKART50
                    </code>
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Color & Size Selectors */}
            {(product.colors?.length > 0 || product.sizes?.length > 0) && (
              <div className="bk-card rounded-2xl p-4 space-y-4">
                {product.colors?.length > 0 && (
                  <div>
                    <div className="text-xs font-bold text-slate-700 mb-2">
                      Color:{" "}
                      <span className="text-slate-900">{selectedColor}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedColor(c.name)}
                          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                            selectedColor === c.name
                              ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-slate-300"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span>{c.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {product.sizes?.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-700">
                        Select Size:{" "}
                        <span className="text-slate-900">{selectedSize}</span>
                      </span>
                      {product.tryOnType && (
                        <Link
                          to="/try-on"
                          search={{ slug: product.slug, img: activeImg }}
                          className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                        >
                          <Wand2 className="h-3.5 w-3.5" /> Try it virtually
                        </Link>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                            selectedSize === sz
                              ? "border-slate-900 bg-slate-900 text-white"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="bk-card rounded-xl p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-bk-muted">
                  <CheckCircle2 className="h-4 w-4 text-bk-success" />
                  <span>Availability Status</span>
                </div>
                <div className="mt-2 text-base font-bold text-bk-success">
                  {product.stock > 10 ? (
                    "In Stock (Ready to Ship)"
                  ) : product.stock > 0 ? (
                    `Hurry! Only ${product.stock} units left`
                  ) : (
                    <span className="text-bk-error">
                      Temporarily Out of Stock
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-bk-muted">
                  Fulfilled by {product.sellerName || "Basketo Certified Hub"}
                </p>
              </div>

              <div className="bk-card rounded-xl p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-bk-muted">
                  <MapPin className="h-4 w-4 text-bk-primary" />
                  <span>Delivery Check</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="text"
                    value={pinCode}
                    onChange={(e) => {
                      setPinCode(e.target.value);
                      setPinVerified(false);
                    }}
                    placeholder="Enter PIN Code"
                    className="w-28 rounded-lg border border-bk-border bg-bk-surface px-2.5 py-1 text-xs font-semibold outline-none focus:ring-1 focus:ring-bk-primary"
                  />
                  <button
                    onClick={() => {
                      if (pinCode.length >= 6) {
                        setPinVerified(true);
                        toast.success(
                          `Express delivery confirmed for PIN ${pinCode}!`,
                        );
                      } else {
                        toast.error("Please enter a valid 6-digit PIN code");
                      }
                    }}
                    className="rounded-lg bg-bk-surface-alt px-2.5 py-1 text-xs font-bold text-bk-ink hover:bg-bk-border"
                  >
                    Check
                  </button>
                </div>
                {pinVerified && (
                  <p className="mt-1.5 text-xs text-bk-success font-medium">
                    ⚡ Express delivery confirmed | Free on orders over ₹499
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-bk-border bg-bk-surface p-4">
              <span className="text-sm font-semibold text-bk-ink">
                Quantity:
              </span>
              <div className="flex items-center gap-1 rounded-xl border border-bk-border bg-bk-surface-alt p-0.5">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="grid h-8 w-8 place-items-center rounded-lg hover:bg-bk-border"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-bold tabular-nums">
                  {qty}
                </span>
                <button
                  onClick={() => setQty(qty + 1)}
                  className="grid h-8 w-8 place-items-center rounded-lg hover:bg-bk-border"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <span className="text-xs text-bk-muted">
                Total:{" "}
                <strong className="tabular-nums">
                  {"\u20B9"}
                  {Math.round(product.price * qty).toLocaleString("en-IN")}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:hidden">
              <button
                onClick={handleAddToCart}
                className="flex items-center justify-center gap-1 rounded-xl border-2 border-bk-primary bg-bk-primary/5 py-3 text-xs font-bold text-bk-primary whitespace-nowrap"
              >
                <ShoppingBag className="h-4 w-4" /> Cart
              </button>
              <button
                onClick={handleBuyNow}
                className="flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-xs font-bold text-white shadow-md whitespace-nowrap"
              >
                <Zap className="h-4 w-4 fill-white" /> Buy Now
              </button>
              <Link
                to="/try-on"
                search={{ slug: product.slug, img: activeImg }}
                className="flex items-center justify-center gap-1 rounded-xl bg-slate-900 py-3 text-xs font-bold text-white shadow-sm whitespace-nowrap"
              >
                <Wand2 className="h-4 w-4" /> Try On
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 text-center text-xs">
              <div className="rounded-xl bg-bk-surface-alt p-3">
                <Truck className="mx-auto h-5 w-5 text-bk-primary" />
                <span className="mt-1 block font-bold text-bk-ink">
                  Fast Dispatch
                </span>
                <span className="text-bk-muted">Express shipping</span>
              </div>
              <div className="rounded-xl bg-bk-surface-alt p-3">
                <RotateCcw className="mx-auto h-5 w-5 text-bk-primary" />
                <span className="mt-1 block font-bold text-bk-ink">
                  7 Days Return
                </span>
                <span className="text-bk-muted">Hassle-free refund</span>
              </div>
              <div className="rounded-xl bg-bk-surface-alt p-3">
                <ShieldCheck className="mx-auto h-5 w-5 text-bk-primary" />
                <span className="mt-1 block font-bold text-bk-ink">
                  100% Authentic
                </span>
                <span className="text-bk-muted">Verified origin</span>
              </div>
            </div>

            {/* Tabs: Specifications & Reviews */}
            <div className="border-t border-bk-border/80 pt-6">
              <div className="flex border-b border-bk-border">
                <button
                  onClick={() => setActiveTab("specs")}
                  className={`border-b-2 px-6 py-3 text-sm font-bold transition-colors ${
                    activeTab === "specs"
                      ? "border-bk-primary text-bk-primary"
                      : "border-transparent text-bk-muted hover:text-bk-primary"
                  }`}
                >
                  Specifications &amp; Details
                </button>
                <button
                  onClick={() => setActiveTab("reviews")}
                  className={`border-b-2 px-6 py-3 text-sm font-bold transition-colors ${
                    activeTab === "reviews"
                      ? "border-bk-primary text-bk-primary"
                      : "border-transparent text-bk-muted hover:text-bk-primary"
                  }`}
                >
                  Customer Reviews ({productReviews.length})
                </button>
              </div>

              {activeTab === "specs" ? (
                <div className="space-y-6 pt-6">
                  <div>
                    <h3 className="text-sm font-bold text-bk-ink">
                      Description
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-bk-muted">
                      {product.description}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-bk-ink">
                        Technical Specifications
                      </h3>
                      <button
                        type="button"
                        onClick={handleToggleCompare}
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                      >
                        <Scale className="h-3.5 w-3.5" />
                        <span>
                          {isCompared
                            ? "Selected to Compare"
                            : "Add to Compare"}
                        </span>
                      </button>
                    </div>
                    <div className="mt-3 overflow-hidden rounded-xl border border-bk-border text-xs sm:text-sm">
                      {specEntries.map(([key, val], idx) => (
                        <div
                          key={key}
                          className={`grid grid-cols-3 border-b border-bk-border p-3 ${
                            idx % 2 === 0 ? "bg-bk-surface-alt" : ""
                          }`}
                        >
                          <span className="font-semibold text-bk-muted">
                            {key}
                          </span>
                          <span className="col-span-2 font-medium text-bk-ink">
                            {String(val)}
                          </span>
                        </div>
                      ))}

                      <div
                        className={`grid grid-cols-3 border-b border-bk-border p-3 ${
                          specEntries.length % 2 === 0
                            ? "bg-bk-surface-alt"
                            : ""
                        }`}
                      >
                        <span className="font-semibold text-bk-muted">
                          Brand / Unit
                        </span>
                        <span className="col-span-2 font-medium text-bk-ink">
                          {product.brand || product.unit}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 border-b border-bk-border p-3">
                        <span className="font-semibold text-bk-muted">
                          Category
                        </span>
                        <span className="col-span-2 capitalize font-medium text-bk-ink">
                          {product.categories?.name || "General Marketplace"}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 border-b border-bk-border bg-bk-surface-alt p-3">
                        <span className="font-semibold text-bk-muted">
                          Model / SKU
                        </span>
                        <span className="col-span-2 font-mono font-medium text-bk-ink">
                          BSK-{product.id}-IN
                        </span>
                      </div>
                      <div className="grid grid-cols-3 p-3">
                        <span className="font-semibold text-bk-muted">
                          Return Policy
                        </span>
                        <span className="col-span-2 font-medium text-bk-ink">
                          7 Days Replacement &amp; Full Refund Guarantee
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6 pt-6">
                  <div className="flex flex-col gap-6 rounded-xl border border-bk-border bg-bk-surface p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-center sm:text-left">
                      <div className="flex items-center justify-center gap-2 sm:justify-start">
                        <span className="font-display text-4xl font-extrabold text-bk-ink tabular-nums">
                          {product.rating}
                        </span>
                        <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
                      </div>
                      <p className="mt-1 text-xs text-bk-muted">
                        Based on {productReviews.length} verified ratings
                      </p>
                    </div>
                    <div className="flex-1 max-w-xs space-y-1.5">
                      {[5, 4, 3, 2, 1].map((stars) => {
                        const pct =
                          stars === 5
                            ? 78
                            : stars === 4
                              ? 16
                              : stars === 3
                                ? 4
                                : 2;
                        return (
                          <div
                            key={stars}
                            className="flex items-center gap-2 text-xs"
                          >
                            <span className="w-4 text-bk-muted font-semibold">
                              {stars}★
                            </span>
                            <div className="h-2 flex-1 rounded-full bg-bk-border overflow-hidden">
                              <div
                                className="h-full rounded-full bg-bk-primary"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-8 text-right text-bk-muted tabular-nums">
                              {pct}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <div>
                      <button
                        onClick={() => setShowReviewForm(!showReviewForm)}
                        className="rounded-xl border-2 border-bk-primary bg-bk-primary/5 px-4 py-2.5 text-xs font-bold text-bk-primary transition hover:bg-bk-primary/10"
                      >
                        Rate Product
                      </button>
                    </div>
                  </div>

                  {showReviewForm && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      onSubmit={handleSubmitReview}
                      className="rounded-xl border border-bk-border bg-bk-surface p-6 space-y-4 shadow-sm"
                    >
                      <h4 className="font-bold text-bk-ink">
                        Write a Verified Review
                      </h4>
                      <div>
                        <label className="block mb-1 text-xs font-semibold text-bk-muted uppercase tracking-wider">
                          Your Rating
                        </label>
                        <div className="flex items-center gap-2">
                          {[1, 2, 3, 4, 5].map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => setRatingInput(num)}
                              className="p-1 hover:scale-110 transition"
                            >
                              <Star
                                className={`h-6 w-6 ${
                                  num <= ratingInput
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-bk-muted/40"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block mb-1 text-xs font-semibold text-bk-muted uppercase tracking-wider">
                          Review Title / Headline
                        </label>
                        <input
                          type="text"
                          required
                          value={headlineInput}
                          onChange={(e) => setHeadlineInput(e.target.value)}
                          placeholder="e.g., Must buy! Outstanding quality"
                          className="bk-input"
                        />
                      </div>
                      <div>
                        <label className="block mb-1 text-xs font-semibold text-bk-muted uppercase tracking-wider">
                          Detailed Feedback
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={commentInput}
                          onChange={(e) => setCommentInput(e.target.value)}
                          placeholder="Share your experience with build, fit, packaging, and delivery..."
                          className="bk-input"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowReviewForm(false)}
                          className="rounded-xl px-4 py-2 text-xs font-semibold text-bk-muted hover:bg-bk-border"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="bk-btn bk-btn-primary px-5 py-2"
                        >
                          Submit Review
                        </button>
                      </div>
                    </motion.form>
                  )}

                  <div className="space-y-4">
                    {productReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-xl border border-bk-border/60 bg-bk-surface p-5 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1 rounded bg-bk-primary px-2 py-0.5 text-xs font-bold text-white">
                              <span>{rev.rating}</span>
                              <Star className="h-3 w-3 fill-white" />
                            </div>
                            <span className="font-bold text-sm text-bk-ink">
                              {rev.headline}
                            </span>
                          </div>
                          <span className="text-xs text-bk-muted">
                            {rev.createdAt.includes("T")
                              ? new Date(rev.createdAt).toLocaleDateString(
                                  "en-IN",
                                )
                              : rev.createdAt}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-bk-muted leading-relaxed">
                          {rev.comment}
                        </p>
                        <div className="flex items-center justify-between pt-2 text-xs text-bk-muted border-t border-bk-border/40">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-bk-ink">
                              {rev.userName}
                            </span>
                            {rev.isVerifiedPurchase && (
                              <span className="flex items-center gap-0.5 text-bk-success font-medium">
                                <CheckCircle2 className="h-3.5 w-3.5" />{" "}
                                Certified Buyer
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() =>
                              toast.success("Marked review as helpful")
                            }
                            className="flex items-center gap-1 hover:text-bk-primary"
                          >
                            <ThumbsUp className="h-3 w-3" />
                            <span>Helpful ({rev.helpfulCount})</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {recentItems.length > 0 && (
          <section className="mt-16 border-t border-bk-border/80 pt-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-bk-ink">
                  Recently Viewed
                </h2>
                <p className="text-xs text-bk-muted mt-0.5">
                  Items you checked out recently
                </p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {recentItems.map((item, idx) => (
                <ProductCard key={item.id} product={item} index={idx} />
              ))}
            </div>
          </section>
        )}

        {relatedProducts.length > 1 && (
          <section className="mt-16 border-t border-bk-border/80 pt-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-bk-ink">
                  Similar &amp; Related Products
                </h2>
                <p className="text-xs text-bk-muted mt-0.5">
                  Explore recommendations in{" "}
                  <span className="capitalize font-semibold text-bk-ink">
                    {product.categories?.name || "this category"}
                  </span>
                </p>
              </div>
              <Link
                to="/shop"
                search={{ category: product.category_id || undefined }}
                className="text-xs font-bold text-bk-primary hover:underline"
              >
                View all in {product.categories?.name} →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 md:grid-cols-4">
              {relatedProducts
                .filter((rel) => rel.id !== product.id)
                .slice(0, 4)
                .map((relProduct, idx) => (
                  <ProductCard
                    key={relProduct.id}
                    product={relProduct}
                    index={idx}
                  />
                ))}
            </div>
          </section>
        )}
      </main>

      <div className="fixed bottom-16 sm:hidden left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-4 py-2.5 flex items-center justify-between gap-3 shadow-lg">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-base font-black text-slate-900 tabular-nums">
              {"\u20B9"}
              {Math.round(product.price).toLocaleString("en-IN")}
            </span>
            {off > 0 && (
              <span className="text-[10px] font-bold text-emerald-600">
                {off}% OFF
              </span>
            )}
          </div>
          <div className="truncate text-[10px] text-slate-500">
            {variantLabel || product.unit}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleAddToCart}
            className="rounded-xl border border-emerald-600 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 active:scale-95 transition"
          >
            Add to Cart
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-xs font-bold text-white shadow-xs active:scale-95 transition"
          >
            Buy Now
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
