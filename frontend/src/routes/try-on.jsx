import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ImagePlus,
  Sparkles,
  RotateCcw,
  Download,
  ShoppingBag,
  SlidersHorizontal,
  Wand2,
  CheckCircle2,
  Zap,
  Columns2,
  Move,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import {
  CURATED_BASKETO_PRODUCTS,
  getProduct,
} from "@backend/functions/products.functions";
import { MARKETPLACE_FLAGSHIP_PRODUCTS } from "../../../shared/marketplace-catalog.js";
import { useSellerProducts } from "@/lib/seller-store";
import { cart } from "@/lib/cart-store";
import { store } from "@/lib/flipkart-store";
import { toast } from "sonner";

const FALLBACK_PRODUCT_IMG =
  "/images/fashion/fashion_linen_shirt_1795849349176.jpg";

export const Route = createFileRoute("/try-on")({
  validateSearch: (search) => ({
    slug: search.slug || undefined,
    img: search.img || undefined,
  }),
  head: () => ({
    meta: [{ title: "AI Virtual Try-On Dashboard — Basketo" }],
  }),
  component: TryOnPage,
});

const STUDIO_MODELS = [
  {
    id: "studio-neutral",
    name: "Studio Model",
    skin: "#E2B49A",
    hair: "#1E293B",
    bgTop: "#F8FAFC",
    bgBottom: "#E2E8F0",
  },
  {
    id: "studio-warm",
    name: "Daylight Look",
    skin: "#B97D56",
    hair: "#0F172A",
    bgTop: "#FFFBEB",
    bgBottom: "#FDE68A",
  },
  {
    id: "studio-cool",
    name: "Editorial Pose",
    skin: "#F3D2C1",
    hair: "#334155",
    bgTop: "#EEF2FF",
    bgBottom: "#E0E7FF",
  },
];

function drawStudioAvatar(ctx, w, h, preset) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, preset.bgTop);
  grad.addColorStop(1, preset.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(15, 23, 42, 0.04)";
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  const cx = w / 2;
  // Subtle lower silhouette / legs
  ctx.fillStyle = "#94A3B8";
  ctx.fillRect(cx - 56, 405, 46, 135);
  ctx.fillRect(cx + 10, 405, 46, 135);

  // Shoulders & Torso
  ctx.fillStyle = "#CBD5E1";
  ctx.beginPath();
  ctx.moveTo(cx - 120, 425);
  ctx.quadraticCurveTo(cx - 110, 250, cx - 42, 220);
  ctx.lineTo(cx + 42, 220);
  ctx.quadraticCurveTo(cx + 110, 250, cx + 120, 425);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = preset.skin;
  ctx.fillRect(cx - 20, 180, 40, 48);

  // Head
  ctx.beginPath();
  ctx.ellipse(cx, 132, 42, 54, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair cap
  ctx.fillStyle = preset.hair;
  ctx.beginPath();
  ctx.ellipse(cx, 102, 44, 28, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Facial features
  ctx.fillStyle = "#1E293B";
  ctx.beginPath();
  ctx.arc(cx - 14, 128, 3, 0, Math.PI * 2);
  ctx.arc(cx + 14, 128, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#7C2D12";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, 146, 10, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // Forearm hint for watch try-on
  ctx.fillStyle = preset.skin;
  ctx.beginPath();
  ctx.roundRect(cx + 80, 340, 28, 125, 14);
  ctx.fill();
}

/**
 * Creates a clean transparent-background canvas cutout from a studio product photo
 * by removing bright/neutral studio background pixels while softly feathering edges.
 */
function buildCutoutCanvas(img, removeBg, sensitivity) {
  const off = document.createElement("canvas");
  const maxDim = 560;
  const ratio = Math.min(maxDim / img.width, maxDim / img.height, 1);
  off.width = Math.max(1, Math.round(img.width * ratio));
  off.height = Math.max(1, Math.round(img.height * ratio));
  const octx = off.getContext("2d");
  octx.drawImage(img, 0, 0, off.width, off.height);

  if (!removeBg) return off;

  try {
    const imgData = octx.getImageData(0, 0, off.width, off.height);
    const data = imgData.data;
    // Sample average corner color to adaptively detect studio background
    const corners = [
      0,
      (off.width - 1) * 4,
      (off.height - 1) * off.width * 4,
      (off.height * off.width - 1) * 4,
    ];
    let bgR = 0;
    let bgG = 0;
    let bgB = 0;
    for (const idx of corners) {
      bgR += data[idx];
      bgG += data[idx + 1];
      bgB += data[idx + 2];
    }
    bgR /= 4;
    bgG /= 4;
    bgB /= 4;

    const threshold = sensitivity; // ~36 default
    const feather = 22;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const dist = Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);
      const isNeutralLight =
        r > 185 &&
        g > 185 &&
        b > 185 &&
        Math.max(r, g, b) - Math.min(r, g, b) < 26;

      if (dist < threshold || (isNeutralLight && dist < threshold + 28)) {
        data[i + 3] = 0;
      } else if (dist < threshold + feather) {
        const alphaScale = (dist - threshold) / feather;
        data[i + 3] = Math.round(data[i + 3] * alphaScale);
      }
    }
    octx.putImageData(imgData, 0, 0);
  } catch {
    // If cross-origin canvas read is restricted, gracefully fall back to full image
  }
  return off;
}

function getDefaultTransform(tryOnType) {
  if (tryOnType === "eyewear") {
    return { x: 240, y: 128, scale: 0.34, rotate: 0, opacity: 0.96 };
  }
  if (tryOnType === "watch") {
    return { x: 334, y: 398, scale: 0.28, rotate: 0, opacity: 0.96 };
  }
  if (tryOnType === "shoes") {
    return { x: 240, y: 455, scale: 0.56, rotate: 0, opacity: 0.95 };
  }
  if (tryOnType === "dress") {
    return { x: 240, y: 338, scale: 0.72, rotate: 0, opacity: 0.95 };
  }
  return { x: 240, y: 315, scale: 0.66, rotate: 0, opacity: 0.95 };
}

function TryOnPage() {
  useSyncExternalStore(
    (cb) => store.subscribe(cb),
    store.getSnapshotVersion,
    store.getSnapshotVersion,
  );
  const { slug, img: searchImg } = Route.useSearch();
  const sellerProducts = useSellerProducts();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const draggingRef = useRef(false);
  const dragStartRef = useRef({ px: 0, py: 0, tx: 240, ty: 315 });
  const user = store.currentUser;

  const { data: fetchedProduct } = useQuery({
    queryKey: ["tryon-product", slug],
    queryFn: () => getProduct({ data: { slug } }),
    enabled: Boolean(slug),
  });

  const allTryOnProducts = useMemo(() => {
    const map = new Map();
    for (const p of [
      ...(fetchedProduct ? [fetchedProduct] : []),
      ...sellerProducts,
      ...MARKETPLACE_FLAGSHIP_PRODUCTS,
      ...CURATED_BASKETO_PRODUCTS,
    ]) {
      if (p?.id && !map.has(p.id)) {
        map.set(p.id, p);
      }
    }
    return [...map.values()].sort((a, b) => {
      const aScore = a.tryOnType ? 1 : 0;
      const bScore = b.tryOnType ? 1 : 0;
      return bScore - aScore;
    });
  }, [fetchedProduct, sellerProducts]);

  const matchedFromRoute = useMemo(() => {
    if (slug) {
      const found = allTryOnProducts.find(
        (p) => p.slug === slug || p.id === slug,
      );
      if (found) return found;
    }
    return allTryOnProducts[0] || null;
  }, [slug, allTryOnProducts]);

  const [selectedId, setSelectedId] = useState(matchedFromRoute?.id || "");

  useEffect(() => {
    if (slug && matchedFromRoute?.id) {
      setSelectedId(matchedFromRoute.id);
    }
  }, [slug, matchedFromRoute?.id]);

  const activeProduct =
    allTryOnProducts.find((p) => p.id === selectedId) ||
    matchedFromRoute ||
    allTryOnProducts[0] ||
    null;

  const activeProductImgUrl =
    (slug && activeProduct?.slug === slug && searchImg) ||
    (Array.isArray(activeProduct?.images) && activeProduct.images[0]) ||
    searchImg ||
    FALLBACK_PRODUCT_IMG;

  const [selectedColor, setSelectedColor] = useState(
    activeProduct?.colors?.[0]?.hex || "#059669",
  );
  const [selectedSize, setSelectedSize] = useState(
    activeProduct?.sizes?.[1] || activeProduct?.sizes?.[0] || "M",
  );
  const [modelPreset, setModelPreset] = useState(STUDIO_MODELS[0]);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState(null);
  const [loadedUserPhoto, setLoadedUserPhoto] = useState(null);
  const [loadedProductPhoto, setLoadedProductPhoto] = useState(null);
  const [cutoutEnabled, setCutoutEnabled] = useState(true);
  const [cutoutSensitivity, setCutoutSensitivity] = useState(38);
  const [showCompareResult, setShowCompareResult] = useState(false);
  const [resultDataUrl, setResultDataUrl] = useState(null);
  const [transform, setTransform] = useState(() =>
    getDefaultTransform(activeProduct?.tryOnType || "shirt"),
  );

  useEffect(() => {
    if (!activeProduct) return;
    setSelectedColor(activeProduct.colors?.[0]?.hex || "#059669");
    setSelectedSize(
      activeProduct.sizes?.[1] ||
        activeProduct.sizes?.[0] ||
        activeProduct.unit ||
        "Standard",
    );
    setTransform(getDefaultTransform(activeProduct.tryOnType));
  }, [activeProduct]);

  useEffect(() => {
    if (!uploadedPhotoUrl) {
      setLoadedUserPhoto(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      setLoadedUserPhoto(img);
      setShowCompareResult(true);
    };
    img.src = uploadedPhotoUrl;
  }, [uploadedPhotoUrl]);

  useEffect(() => {
    if (!activeProductImgUrl) {
      setLoadedProductPhoto(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => setLoadedProductPhoto(img);
    img.onerror = () => setLoadedProductPhoto(null);
    img.src = activeProductImgUrl;
  }, [activeProductImgUrl]);

  const cutoutCanvas = useMemo(() => {
    if (!loadedProductPhoto || typeof document === "undefined") return null;
    return buildCutoutCanvas(
      loadedProductPhoto,
      cutoutEnabled,
      cutoutSensitivity,
    );
  }, [loadedProductPhoto, cutoutEnabled, cutoutSensitivity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeProduct) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (loadedUserPhoto) {
      const scale = Math.max(
        w / loadedUserPhoto.width,
        h / loadedUserPhoto.height,
      );
      const dw = loadedUserPhoto.width * scale;
      const dh = loadedUserPhoto.height * scale;
      ctx.drawImage(loadedUserPhoto, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else {
      drawStudioAvatar(ctx, w, h, modelPreset);
    }

    if (cutoutCanvas) {
      ctx.save();
      ctx.globalAlpha = transform.opacity;
      ctx.translate(transform.x, transform.y);
      ctx.rotate((transform.rotate * Math.PI) / 180);
      const drawW = cutoutCanvas.width * transform.scale;
      const drawH = cutoutCanvas.height * transform.scale;
      ctx.shadowColor = "rgba(15, 23, 42, 0.25)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      ctx.drawImage(cutoutCanvas, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }

    try {
      setResultDataUrl(canvas.toDataURL("image/png"));
    } catch {
      // Ignore tainted canvas snapshot error on external CORS images
    }
  }, [activeProduct, cutoutCanvas, modelPreset, loadedUserPhoto, transform]);

  function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedPhotoUrl(String(reader.result));
      toast.success(
        "Photo selected from gallery! Product placed automatically — drag to adjust.",
      );
    };
    reader.readAsDataURL(file);
  }

  function handleCanvasPointerDown(e) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    draggingRef.current = true;
    dragStartRef.current = {
      px: (e.clientX - rect.left) * scaleX,
      py: (e.clientY - rect.top) * scaleY,
      tx: transform.x,
      ty: transform.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }

  function handleCanvasPointerMove(e) {
    if (!draggingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const nx = (e.clientX - rect.left) * scaleX;
    const ny = (e.clientY - rect.top) * scaleY;
    setTransform((prev) => ({
      ...prev,
      x: Math.max(
        40,
        Math.min(440, dragStartRef.current.tx + (nx - dragStartRef.current.px)),
      ),
      y: Math.max(
        40,
        Math.min(500, dragStartRef.current.ty + (ny - dragStartRef.current.py)),
      ),
    }));
  }

  function handleCanvasPointerUp() {
    draggingRef.current = false;
  }

  function handleDownloadPreview() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const url = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = url;
      link.download = `basketo-tryon-${activeProduct?.slug || "preview"}.png`;
      link.click();
      toast.success("Virtual Try-On result saved as PNG!");
    } catch {
      toast.info("Preview ready on screen");
    }
  }

  function handleAddToCart() {
    if (!activeProduct) return;
    if (!user) {
      navigate({
        to: "/auth",
        search: { redirect_to: `/try-on?slug=${activeProduct.slug}` },
      });
      toast.info("Please sign in to add items to cart");
      return;
    }
    cart.add({
      id: activeProduct.id,
      name: activeProduct.name,
      slug: activeProduct.slug,
      price: Number(activeProduct.price),
      image: activeProductImgUrl,
      unit: selectedSize ? `Size ${selectedSize}` : activeProduct.unit,
    });
    toast.success(`Added ${activeProduct.name} (${selectedSize}) to cart`);
  }

  function handleBuyNow() {
    if (!activeProduct) return;
    if (!user) {
      navigate({
        to: "/auth",
        search: { redirect_to: `/try-on?slug=${activeProduct.slug}` },
      });
      toast.info("Please sign in to proceed to checkout");
      return;
    }
    cart.add({
      id: activeProduct.id,
      name: activeProduct.name,
      slug: activeProduct.slug,
      price: Number(activeProduct.price),
      image: activeProductImgUrl,
      unit: selectedSize ? `Size ${selectedSize}` : activeProduct.unit,
    });
    navigate({ to: "/cart" });
  }

  return (
    <div className="min-h-screen bg-slate-50/60 pb-28 sm:pb-0">
      <Navbar />

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-7 sm:px-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Wand2 className="h-3.5 w-3.5" />
              <span>AI Virtual Try-On Dashboard</span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-black text-slate-900">
              Virtual Try-On Studio
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Your selected product image is loaded automatically — pick a photo
              from your gallery to preview the final look before buying.
            </p>
          </div>
          <Link
            to="/shop"
            search={{ department: "fashion" }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
          >
            Browse Fashion &amp; Footwear
          </Link>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Gallery Photo Picker & Auto-Loaded Product Switcher */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  1. Select Photo from Gallery
                </h2>
                {uploadedPhotoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedPhotoUrl(null);
                      setShowCompareResult(false);
                    }}
                    className="text-xs font-bold text-rose-600 hover:underline"
                  >
                    Use Studio Model
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-emerald-500 bg-emerald-50/70 py-3.5 px-3 text-xs font-bold text-emerald-900 hover:bg-emerald-100/70 transition cursor-pointer"
              >
                <ImagePlus className="h-4 w-4 text-emerald-700" />
                <span>
                  {uploadedPhotoUrl
                    ? "Change Photo from Gallery"
                    : "Select Your Photo from Gallery"}
                </span>
              </button>

              <div className="grid grid-cols-3 gap-2">
                {STUDIO_MODELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setUploadedPhotoUrl(null);
                      setModelPreset(m);
                    }}
                    className={`rounded-xl border p-2 text-center text-[11px] font-bold transition ${
                      !uploadedPhotoUrl && modelPreset.id === m.id
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className="mx-auto mb-1.5 block h-5 w-5 rounded-full border border-slate-300"
                      style={{ backgroundColor: m.skin }}
                    />
                    <span className="line-clamp-1">{m.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  2. Active Product Image (Auto-Added)
                </h2>
                <span className="text-[11px] font-semibold text-emerald-700">
                  {allTryOnProducts.length} items
                </span>
              </div>

              {activeProduct && (
                <div className="flex items-center gap-3 rounded-xl border border-emerald-500/60 bg-emerald-50/60 p-2.5">
                  <img
                    src={activeProductImgUrl}
                    alt={activeProduct.name}
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Loaded in Studio</span>
                    </div>
                    <div className="truncate text-xs font-bold text-slate-900">
                      {activeProduct.name}
                    </div>
                    <div className="text-[11px] font-bold text-slate-600 tabular-nums">
                      {"\u20B9"}
                      {Math.round(activeProduct.price).toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {allTryOnProducts.slice(0, 18).map((item) => {
                  const selected = activeProduct?.id === item.id;
                  const itemImg =
                    (item.images && item.images[0]) || FALLBACK_PRODUCT_IMG;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition ${
                        selected
                          ? "border-emerald-600 bg-emerald-50/70"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <img
                        src={itemImg}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 shrink-0 rounded-lg object-cover border border-slate-200 bg-slate-50"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-bold text-slate-900">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.brand || item.unit} · {"\u20B9"}
                          {Math.round(item.price).toLocaleString("en-IN")}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Center: Interactive Live Try-On Canvas & Result */}
          <div className="lg:col-span-5 flex flex-col items-center rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
            <div className="flex w-full flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Move className="h-3.5 w-3.5 text-emerald-600" />
                <span>Drag Product to Position</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setTransform(
                      getDefaultTransform(activeProduct?.tryOnType || "shirt"),
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Sparkles className="h-3 w-3 text-emerald-600" />
                  <span>Auto-Fit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowCompareResult((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                    showCompareResult
                      ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Columns2 className="h-3 w-3" />
                  <span>
                    {showCompareResult ? "Hide Result" : "Show Result"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPreview}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-600"
                >
                  <Download className="h-3 w-3" />
                  <span>Save</span>
                </button>
              </div>
            </div>

            <div className="w-full max-w-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-inner touch-none">
              <canvas
                ref={canvasRef}
                width={480}
                height={540}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={handleCanvasPointerUp}
                className="w-full h-auto block cursor-grab active:cursor-grabbing"
              />
            </div>

            {!uploadedPhotoUrl && (
              <p className="mt-3 text-center text-xs text-slate-500">
                Tip: Click{" "}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="font-bold text-emerald-700 underline"
                >
                  Select Your Photo from Gallery
                </button>{" "}
                to see this product on your own photo.
              </p>
            )}
          </div>

          {/* Right: Fit Controls, Cutout Blend & Instant Purchase */}
          <div className="lg:col-span-3 space-y-5">
            {activeProduct && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    {activeProduct.brand || "Basketo Studio"}
                  </div>
                  <Link
                    to="/product/$slug"
                    params={{ slug: activeProduct.slug }}
                    className="mt-0.5 block font-display text-base font-bold text-slate-900 hover:text-emerald-700"
                  >
                    {activeProduct.name}
                  </Link>
                  <div className="mt-1 font-display text-xl font-black text-slate-900 tabular-nums">
                    {"\u20B9"}
                    {Math.round(activeProduct.price).toLocaleString("en-IN")}
                  </div>
                </div>

                {activeProduct.colors?.length > 0 && (
                  <div>
                    <div className="text-xs font-bold text-slate-700 mb-2">
                      Colorway
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeProduct.colors.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedColor(c.hex)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
                            selectedColor === c.hex
                              ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                              : "border-slate-200 text-slate-700"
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

                {activeProduct.sizes?.length > 0 && (
                  <div>
                    <div className="text-xs font-bold text-slate-700 mb-2">
                      Select Size
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeProduct.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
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

                <div className="border-t border-slate-100 pt-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-600" />
                      Fit &amp; Blend Controls
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setTransform(
                          getDefaultTransform(activeProduct.tryOnType),
                        )
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900"
                    >
                      <RotateCcw className="h-3 w-3" /> Reset
                    </button>
                  </div>

                  <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>Auto-Remove Backdrop</span>
                    <input
                      type="checkbox"
                      checked={cutoutEnabled}
                      onChange={(e) => setCutoutEnabled(e.target.checked)}
                      className="h-4 w-4 accent-emerald-600 rounded"
                    />
                  </label>

                  {cutoutEnabled && (
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Cutout Sensitivity: {cutoutSensitivity}
                      <input
                        type="range"
                        min="15"
                        max="85"
                        value={cutoutSensitivity}
                        onChange={(e) =>
                          setCutoutSensitivity(Number(e.target.value))
                        }
                        className="mt-1 w-full accent-emerald-600"
                      />
                    </label>
                  )}

                  <label className="block text-[11px] font-semibold text-slate-600">
                    Scale: {transform.scale.toFixed(2)}x
                    <input
                      type="range"
                      min="0.2"
                      max="1.2"
                      step="0.02"
                      value={transform.scale}
                      onChange={(e) =>
                        setTransform((prev) => ({
                          ...prev,
                          scale: Number(e.target.value),
                        }))
                      }
                      className="mt-1 w-full accent-emerald-600"
                    />
                  </label>

                  <label className="block text-[11px] font-semibold text-slate-600">
                    Horizontal (X): {Math.round(transform.x)}px
                    <input
                      type="range"
                      min="40"
                      max="440"
                      value={transform.x}
                      onChange={(e) =>
                        setTransform((prev) => ({
                          ...prev,
                          x: Number(e.target.value),
                        }))
                      }
                      className="mt-1 w-full accent-emerald-600"
                    />
                  </label>

                  <label className="block text-[11px] font-semibold text-slate-600">
                    Vertical (Y): {Math.round(transform.y)}px
                    <input
                      type="range"
                      min="40"
                      max="500"
                      value={transform.y}
                      onChange={(e) =>
                        setTransform((prev) => ({
                          ...prev,
                          y: Number(e.target.value),
                        }))
                      }
                      className="mt-1 w-full accent-emerald-600"
                    />
                  </label>

                  <label className="block text-[11px] font-semibold text-slate-600">
                    Rotation: {transform.rotate}°
                    <input
                      type="range"
                      min="-30"
                      max="30"
                      value={transform.rotate}
                      onChange={(e) =>
                        setTransform((prev) => ({
                          ...prev,
                          rotate: Number(e.target.value),
                        }))
                      }
                      className="mt-1 w-full accent-emerald-600"
                    />
                  </label>

                  <label className="block text-[11px] font-semibold text-slate-600">
                    Blend Opacity: {Math.round(transform.opacity * 100)}%
                    <input
                      type="range"
                      min="0.4"
                      max="1"
                      step="0.02"
                      value={transform.opacity}
                      onChange={(e) =>
                        setTransform((prev) => ({
                          ...prev,
                          opacity: Number(e.target.value),
                        }))
                      }
                      className="mt-1 w-full accent-emerald-600"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-3 text-xs font-bold text-white hover:bg-emerald-600 transition whitespace-nowrap"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    <span>Buy Now</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition whitespace-nowrap"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dedicated Virtual Try-On Side-by-Side Result Card */}
        {showCompareResult && resultDataUrl && (
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <div className="text-xs font-bold text-emerald-700">
                  Virtual Try-On Result
                </div>
                <h2 className="font-display text-xl font-black text-slate-900">
                  Your Photo + {activeProduct?.name}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPreview}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 transition"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Result PNG</span>
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Buy This Look</span>
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="mb-2 text-xs font-bold text-slate-600">
                  Selected Product
                </div>
                <div className="aspect-[4/4.5] overflow-hidden rounded-xl bg-white">
                  <img
                    src={activeProductImgUrl}
                    alt={activeProduct?.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="mb-2 text-xs font-bold text-slate-600">
                  {uploadedPhotoUrl ? "Your Gallery Photo" : "Studio Model"}
                </div>
                <div className="aspect-[4/4.5] overflow-hidden rounded-xl bg-white flex items-center justify-center">
                  {uploadedPhotoUrl ? (
                    <img
                      src={uploadedPhotoUrl}
                      alt="Your selected gallery photo"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="p-4 text-center text-xs text-slate-500">
                      Select a photo from your gallery to compare against your
                      original portrait.
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border-2 border-emerald-500/60 bg-emerald-50/40 p-3">
                <div className="mb-2 text-xs font-bold text-emerald-800">
                  Final Virtual Try-On Result
                </div>
                <div className="aspect-[4/4.5] overflow-hidden rounded-xl bg-white">
                  <img
                    src={resultDataUrl}
                    alt="Final Virtual Try-On Result"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
