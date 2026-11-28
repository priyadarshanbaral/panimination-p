import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import {
  ArrowRight,
  Wand2,
  Scale,
  Shirt,
  Laptop,
  Sofa,
  Sparkles,
  Dumbbell,
  Footprints,
  ShoppingBasket,
  ShieldCheck,
  Truck,
  Store,
} from "lucide-react";

const HERO_SHOWCASES = [
  {
    id: "fashion",
    label: "Fashion Studio",
    title: "Atelier Linen, Wool Overcoats & Selvedge Denim",
    subtitle: "Preview real garments live on your photo in Virtual Try-On",
    image: "/images/fashion/fashion_linen_shirt_1795849349176.jpg",
    department: "fashion",
    slug: "mp-f1-atelier-organic-linen-shirt",
    icon: Shirt,
  },
  {
    id: "footwear",
    label: "TaftCraft Boots",
    title: "Hand-Burnished Patina Chelsea Dress Boots",
    subtitle: "Full-grain calfskin & 360° Goodyear storm welt construction",
    image: "/images/fashion/fashion_taft_boots_1795849350402.jpg",
    department: "footwear",
    slug: "mp-fw-taft1-patina-chelsea-boots",
    icon: Footprints,
  },
  {
    id: "womenswear",
    label: "Womenswear",
    title: "Meadow Poplin Wrap Midi Dresses & Eyewear",
    subtitle: "Organic cotton silhouettes tailored for day-to-evening",
    image: "/images/fashion/fashion_midi_dress_1795849348911.jpg",
    department: "fashion",
    slug: "mp-f3-meadow-poplin-wrap-dress",
    icon: Sparkles,
  },
  {
    id: "electronics",
    label: "Electronics",
    title: "M3 Ultrabooks, 5G Flagships & ANC Audio",
    subtitle: "Compare full hardware specs side-by-side",
    image: "/images/marketplace/marketplace_electronics_desk_1795846689328.jpg",
    department: "electronics",
    slug: "mp-e1-aerobook-pro-14-m3-ultrabook",
    icon: Laptop,
  },
  {
    id: "home-kitchen",
    label: "Home & Living",
    title: "Scandinavian Oak Seating & Brass Lighting",
    subtitle: "Architectural furniture & curated cookware",
    image: "/images/marketplace/marketplace_home_living_1795846689347.jpg",
    department: "home-kitchen",
    slug: "mp-h1-nordic-oak-lounge-chair",
    icon: Sofa,
  },
];

const QUICK_DEPT_LINKS = [
  { label: "Fashion", department: "fashion", icon: Shirt },
  { label: "Electronics", department: "electronics", icon: Laptop },
  { label: "Home & Kitchen", department: "home-kitchen", icon: Sofa },
  { label: "Beauty", department: "beauty", icon: Sparkles },
  { label: "Sports", department: "sports", icon: Dumbbell },
  { label: "Footwear", department: "footwear", icon: Footprints },
  { label: "Groceries", department: "groceries", icon: ShoppingBasket },
];

export function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState({});
  const stageRef = useRef(null);
  const [stageTilt, setStageTilt] = useState({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
    active: false,
  });

  const activeSlide = HERO_SHOWCASES[activeIndex] || HERO_SHOWCASES[0];

  function handleStageMove(e) {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setStageTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 10,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  }

  function handleStageLeave() {
    setStageTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  }

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-white pt-6 pb-10 sm:pt-10 sm:pb-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Editorial Marketplace Headline & Actions */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
              <span className="text-emerald-700 font-bold">
                Basketo All-in-One Marketplace
              </span>
              <span aria-hidden="true">·</span>
              <span>Fashion, Handcrafted Footwear, Tech &amp; Essentials</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-black leading-[1.08] tracking-tight text-slate-900 text-balance">
              One destination for{" "}
              <span className="text-emerald-600">
                fashion, electronics, home &amp; daily essentials.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm sm:text-base text-slate-600 leading-relaxed">
              Shop curated studio fashion, handcrafted boots, and everyday tech
              in interactive 3D cards — click Try On beside any product to load
              it directly over your gallery photo.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/shop"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 whitespace-nowrap shrink-0"
              >
                <span>Shop All Departments</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <Link
                to="/try-on"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:border-emerald-600 hover:text-emerald-700 whitespace-nowrap shrink-0"
              >
                <Wand2 className="h-4 w-4 text-emerald-600" />
                <span>Virtual Try-On</span>
              </Link>

              <Link
                to="/compare"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-white hover:border-slate-300 whitespace-nowrap shrink-0"
              >
                <Scale className="h-4 w-4 text-slate-600" />
                <span>Compare Specs</span>
              </Link>
            </div>

            {/* Quick Department Access Strip */}
            <div className="mt-7 border-t border-slate-200/80 pt-5">
              <div className="mb-2.5 text-xs font-bold text-slate-500">
                Browse by Storefront
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {QUICK_DEPT_LINKS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.department}
                      to="/shop"
                      search={{ department: item.department }}
                      className="flex items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2 text-xs font-bold text-slate-800 transition hover:border-emerald-500 hover:bg-white hover:text-emerald-700 whitespace-nowrap"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
                <Link
                  to="/seller"
                  className="flex items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2 text-xs font-bold text-slate-800 transition hover:border-emerald-500 hover:bg-white hover:text-emerald-700 whitespace-nowrap"
                >
                  <Store className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span className="truncate">Sell on Basketo</span>
                </Link>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Truck className="h-3.5 w-3.5 text-emerald-600" />
                Free delivery over {"\u20B9"}499
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                7-day replacement guarantee
              </span>
            </div>
          </div>

          {/* Right Column: Interactive 3D Perspective Showcase Stage */}
          <div className="flex flex-col justify-between gap-3 lg:col-span-6">
            <div
              ref={stageRef}
              onMouseMove={handleStageMove}
              onMouseLeave={handleStageLeave}
              style={{ perspective: "1200px" }}
              className="flex-1"
            >
              <div
                style={{
                  transformStyle: "preserve-3d",
                  transform: stageTilt.active
                    ? `rotateX(${stageTilt.rx}deg) rotateY(${stageTilt.ry}deg) scale3d(1.01, 1.01, 1.01)`
                    : "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
                  transition: stageTilt.active
                    ? "transform 90ms cubic-bezier(0.16, 1, 0.3, 1)"
                    : "transform 420ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
                className="relative aspect-[16/10] w-full h-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-lg"
              >
                {!failedImages[activeSlide.id] ? (
                  <img
                    src={activeSlide.image}
                    alt={activeSlide.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [activeSlide.id]: true,
                      }))
                    }
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-103"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-slate-800 to-emerald-950 p-6 text-white">
                    <div className="text-center">
                      <activeSlide.icon className="mx-auto h-10 w-10 text-emerald-400" />
                      <div className="mt-2 font-display text-lg font-bold">
                        {activeSlide.title}
                      </div>
                    </div>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  style={{
                    opacity: stageTilt.active ? 0.35 : 0,
                    background: `radial-gradient(circle at ${stageTilt.gx}% ${stageTilt.gy}%, rgba(255,255,255,0.65) 0%, transparent 55%)`,
                    transition: "opacity 200ms ease",
                  }}
                  className="pointer-events-none absolute inset-0"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                <div
                  style={{
                    transform: stageTilt.active
                      ? "translateZ(24px)"
                      : "translateZ(0px)",
                    transition: "transform 280ms cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                  className="absolute inset-x-0 bottom-0 flex flex-col sm:flex-row sm:items-end justify-between gap-3 p-5 text-white"
                >
                  <div>
                    <div className="text-xs font-semibold text-emerald-300">
                      {activeSlide.label} · 3D Studio Preview
                    </div>
                    <h2 className="mt-1 font-display text-xl sm:text-2xl font-black text-white">
                      {activeSlide.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-200">
                      {activeSlide.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <Link
                      to="/try-on"
                      search={{
                        slug: activeSlide.slug,
                        img: activeSlide.image,
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-600 whitespace-nowrap shrink-0"
                    >
                      <Wand2 className="h-3.5 w-3.5" />
                      <span>Try On</span>
                    </Link>
                    <Link
                      to="/shop"
                      search={{ department: activeSlide.department }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-900 transition hover:bg-emerald-500 hover:text-white whitespace-nowrap shrink-0"
                    >
                      <span>Explore</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Showcase Selector Strip */}
            <div className="grid grid-cols-5 gap-2">
              {HERO_SHOWCASES.map((slide, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`group relative overflow-hidden rounded-xl border text-left transition ${
                      isSelected
                        ? "border-emerald-600 ring-2 ring-emerald-500/20"
                        : "border-slate-200 opacity-80 hover:opacity-100"
                    }`}
                  >
                    <span className="block aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                      <img
                        src={slide.image}
                        alt={slide.label}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </span>
                    <span className="block bg-white px-2 py-1.5">
                      <span className="block truncate text-[11px] font-bold text-slate-900">
                        {slide.label}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
