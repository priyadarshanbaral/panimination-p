import { Link, useNavigate } from "@tanstack/react-router";
import { Plus, Minus, Star, Heart, Zap, Scale, Wand2 } from "lucide-react";
import { cart, useCart } from "@/lib/cart-store";
import { store } from "@/lib/flipkart-store";
import { compareStore, useCompare } from "@/lib/compare-store";
import { toast } from "sonner";
import { useSyncExternalStore, useState, useEffect, useRef } from "react";

const FALLBACK_IMG = "/images/fashion/fashion_linen_shirt_1795849349176.jpg";

export function ProductCard({ product }) {
  useSyncExternalStore(
    (cb) => store.subscribe(cb),
    store.getSnapshotVersion,
    store.getSnapshotVersion,
  );
  const user = store.currentUser;
  const isWishlisted = store.isWishlisted(product.id);
  const { items } = useCart();
  const { items: compareItems } = useCompare();
  const isCompared = compareItems.some((c) => c.id === product.id);
  const cartItem = items.find((i) => i.id === product.id);
  const qtyInCart = cartItem?.quantity || 0;
  const navigate = useNavigate();

  const initialImg =
    (Array.isArray(product.images) && product.images[0]) || FALLBACK_IMG;
  const [imgSrc, setImgSrc] = useState(initialImg);

  // Interactive 3D perspective tilt state (compositor transform only)
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({
    rx: 0,
    ry: 0,
    glareX: 50,
    glareY: 50,
    active: false,
  });

  useEffect(() => {
    setImgSrc(
      (Array.isArray(product.images) && product.images[0]) || FALLBACK_IMG,
    );
  }, [product.images]);

  const off = product.compare_at_price
    ? Math.round(
        ((product.compare_at_price - product.price) /
          product.compare_at_price) *
          100,
      )
    : 0;

  function handleMouseMove(e) {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const ry = (px - 0.5) * 14;
    const rx = (0.5 - py) * 14;
    setTilt({
      rx,
      ry,
      glareX: Math.round(px * 100),
      glareY: Math.round(py * 100),
      active: true,
    });
  }

  function handleMouseLeave() {
    setTilt({ rx: 0, ry: 0, glareX: 50, glareY: 50, active: false });
  }

  function handleToggleWishlist(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate({
        to: "/auth",
        search: { redirect_to: `/product/${product.slug}` },
      });
      toast.info("Please sign in to save items to your wishlist");
      return;
    }
    const added = store.toggleWishlist(product.id);
    if (added) toast.success(`Saved "${product.name}" to wishlist`);
    else toast.info("Removed from wishlist");
  }

  function handleToggleCompare(e) {
    e.preventDefault();
    e.stopPropagation();
    const res = compareStore.toggle(product);
    if (!res.ok && res.reason === "full") {
      toast.error(`You can compare up to ${res.max} products at once`);
      return;
    }
    if (res.added) {
      toast.success(`Added "${product.name}" to comparison`);
    } else {
      toast.info("Removed from comparison");
    }
  }

  function handleAddToCart(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate({
        to: "/auth",
        search: { redirect_to: `/product/${product.slug}` },
      });
      toast.info("Please sign in to add items to cart");
      return;
    }
    cart.add({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      image: imgSrc,
      unit: product.unit,
    });
    toast.success(`Added ${product.name} to cart`);
  }

  function handleQuickBuy(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate({
        to: "/auth",
        search: { redirect_to: `/product/${product.slug}` },
      });
      toast.info("Please sign in to checkout");
      return;
    }
    cart.add({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      image: imgSrc,
      unit: product.unit,
    });
    navigate({ to: "/cart" });
  }

  function handleOpenTryOn(e) {
    e.preventDefault();
    e.stopPropagation();
    navigate({
      to: "/try-on",
      search: {
        slug: product.slug,
        img: imgSrc,
      },
    });
  }

  function handleIncrement(e) {
    e.preventDefault();
    e.stopPropagation();
    cart.setQty(product.id, qtyInCart + 1);
  }

  function handleDecrement(e) {
    e.preventDefault();
    e.stopPropagation();
    cart.setQty(product.id, qtyInCart - 1);
  }

  const inStock = product.stock > 0;
  const isLowStock = product.stock > 0 && product.stock <= 8;
  const isQuickFresh = product.category_id === "groceries";

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: "1100px" }}
      className="h-full"
    >
      <article
        style={{
          transformStyle: "preserve-3d",
          transform: tilt.active
            ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px) scale3d(1.015, 1.015, 1.015)`
            : "rotateX(0deg) rotateY(0deg) translateY(0px) scale3d(1, 1, 1)",
          transition: tilt.active
            ? "transform 90ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 200ms ease"
            : "transform 420ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 300ms ease",
        }}
        className={`bk-premium-product-card group relative flex h-full min-h-[21rem] flex-col justify-between rounded-2xl border bg-white p-2.5 sm:p-3 ${
          tilt.active
            ? "border-emerald-500/80 shadow-2xl shadow-emerald-950/15"
            : "border-slate-200/90 shadow-xs"
        }`}
      >
        {/* Dynamic 3D Specular Light Glare Overlay */}
        <div
          aria-hidden="true"
          style={{
            opacity: tilt.active ? 0.55 : 0,
            background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.75) 0%, rgba(16,185,129,0.12) 32%, transparent 65%)`,
            transition: "opacity 220ms ease",
          }}
          className="pointer-events-none absolute inset-0 z-20 rounded-2xl"
        />

        <div
          style={{
            transform: tilt.active ? "translateZ(26px)" : "translateZ(0px)",
            transition: "transform 280ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className="bk-product-image-frame relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-slate-50"
        >
          {off > 0 && (
            <span className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-10 inline-flex items-center gap-0.5 rounded-full bg-linear-to-r from-amber-500 to-rose-500 px-2 py-0.5 text-[10px] sm:text-[11px] font-black uppercase tracking-tight text-white shadow-xs">
              {off}% OFF
            </span>
          )}

          <span className="absolute bottom-1.5 left-1.5 sm:bottom-2 sm:left-2 z-10 inline-flex items-center gap-1 rounded-full bg-slate-900/85 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-emerald-400 backdrop-blur-xs">
            <Zap className="h-2.5 w-2.5 fill-current" />
            {isQuickFresh ? "15 MINS" : "EXPRESS"}
          </span>

          <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleToggleWishlist}
              className="grid h-7 w-7 sm:h-8 sm:w-8 place-items-center rounded-full bg-white/90 text-slate-500 shadow-xs backdrop-blur-xs transition hover:scale-110 hover:bg-white active:scale-95"
              aria-label={
                isWishlisted ? "Remove from wishlist" : "Add to wishlist"
              }
            >
              <Heart
                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 transition-colors ${isWishlisted ? "fill-rose-500 text-rose-500" : "text-slate-500 hover:text-rose-500"}`}
              />
            </button>
            <button
              type="button"
              onClick={handleToggleCompare}
              className={`grid h-7 w-7 sm:h-8 sm:w-8 place-items-center rounded-full shadow-xs backdrop-blur-xs transition hover:scale-110 active:scale-95 ${
                isCompared
                  ? "bg-emerald-600 text-white"
                  : "bg-white/90 text-slate-500 hover:bg-white hover:text-emerald-600"
              }`}
              aria-label={isCompared ? "Remove from compare" : "Add to compare"}
              title={isCompared ? "Selected for comparison" : "Compare specs"}
            >
              <Scale className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          </div>

          <Link
            to="/product/$slug"
            params={{ slug: product.slug }}
            className="block h-full w-full overflow-hidden"
          >
            <img
              src={imgSrc}
              alt={product.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              width={600}
              height={600}
              onError={() => {
                if (imgSrc !== FALLBACK_IMG) {
                  setImgSrc(FALLBACK_IMG);
                }
              }}
              className="bk-product-image h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
            />
          </Link>
        </div>

        <div
          style={{
            transform: tilt.active ? "translateZ(14px)" : "translateZ(0px)",
            transition: "transform 280ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className="mt-2.5 flex flex-1 flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs">
              <div className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 font-bold text-amber-800">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span className="tabular-nums">{product.rating}</span>
              </div>
              <span className="font-semibold text-slate-500 truncate max-w-[115px]">
                {product.brand || product.unit}
              </span>
            </div>

            <Link
              to="/product/$slug"
              params={{ slug: product.slug }}
              className="mt-1.5 line-clamp-2 min-h-9 sm:min-h-10 text-xs sm:text-sm font-bold text-slate-900 transition-colors group-hover:text-emerald-700 leading-snug"
              title={product.name}
            >
              {product.name}
            </Link>
          </div>

          <div className="mt-2.5 border-t border-slate-100 pt-2">
            <div className="flex items-baseline justify-between gap-1 mb-2">
              <div className="flex flex-wrap items-baseline gap-1">
                <span className="font-display text-base sm:text-lg font-black text-slate-900 tabular-nums">
                  {"\u20B9"}
                  {Math.round(product.price).toLocaleString("en-IN")}
                </span>
                {product.compare_at_price && (
                  <span className="text-[11px] text-slate-400 line-through tabular-nums">
                    {"\u20B9"}
                    {Math.round(
                      Number(product.compare_at_price),
                    ).toLocaleString("en-IN")}
                  </span>
                )}
              </div>
              {isLowStock ? (
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-amber-600">
                  Low Stock
                </span>
              ) : !inStock ? (
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-rose-600">
                  Out of Stock
                </span>
              ) : null}
            </div>

            {qtyInCart > 0 ? (
              <div className="flex items-center gap-1.5">
                <div className="flex flex-1 items-center justify-between rounded-xl bg-emerald-600 px-2 py-1 text-white shadow-xs">
                  <button
                    type="button"
                    onClick={handleDecrement}
                    className="grid h-6 w-6 place-items-center rounded-lg bg-emerald-700/80 hover:bg-emerald-800 active:scale-90 transition cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3 w-3 stroke-[3]" />
                  </button>
                  <span className="font-black text-xs px-1.5 tabular-nums whitespace-nowrap">
                    {qtyInCart} in Cart
                  </span>
                  <button
                    type="button"
                    onClick={handleIncrement}
                    className="grid h-6 w-6 place-items-center rounded-lg bg-emerald-700/80 hover:bg-emerald-800 active:scale-90 transition cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3 w-3 stroke-[3]" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleOpenTryOn}
                  title="Open Virtual Try-On Studio with this product"
                  className="inline-flex h-8 items-center justify-center gap-1 rounded-xl border border-emerald-600/40 bg-emerald-50 px-2.5 text-[11px] font-bold text-emerald-800 transition hover:bg-emerald-600 hover:text-white whitespace-nowrap shrink-0"
                >
                  <Wand2 className="h-3 w-3" />
                  <span>Try On</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleQuickBuy}
                  disabled={!inStock}
                  className="flex-1 rounded-xl bg-slate-900 px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-40 active:scale-98 whitespace-nowrap"
                >
                  Buy Now
                </button>
                <button
                  type="button"
                  onClick={handleOpenTryOn}
                  title="Open Virtual Try-On Studio with this product"
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-slate-800 transition hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800 whitespace-nowrap shrink-0"
                >
                  <Wand2 className="h-3 w-3 text-emerald-600" />
                  <span>Try On</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!inStock}
                  aria-label="Add to cart"
                  className="grid h-7 w-7 sm:h-8 sm:w-8 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/90 transition hover:bg-emerald-600 hover:text-white hover:border-emerald-600 disabled:cursor-not-allowed disabled:opacity-40 active:scale-95 cursor-pointer"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                </button>
              </div>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
