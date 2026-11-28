import { Link, useNavigate } from "@tanstack/react-router";
import {
  ShoppingBag,
  Search,
  User as UserIcon,
  LogOut,
  MapPin,
  X,
  Menu,
  Heart,
  Sparkles,
  ChevronDown,
  Package,
  ShieldCheck,
  Scale,
  Store,
  Wand2,
  ArrowRight,
} from "lucide-react";
import {
  useState,
  useEffect,
  useRef,
  useMemo,
  useSyncExternalStore,
} from "react";
import { BrandLogo } from "@/components/site/BrandLogo";
import { useCart, cart } from "@/lib/cart-store";
import { store } from "@/lib/flipkart-store";
import { useCompare } from "@/lib/compare-store";
import { useSellerProducts } from "@/lib/seller-store";
import { CURATED_BASKETO_PRODUCTS } from "@backend/functions/products.functions";
import { MARKETPLACE_DEPARTMENTS } from "../../../../shared/marketplace-catalog.js";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const QUICK_DEPARTMENTS = [
  { name: "All Marketplace", department: "all" },
  { name: "Fashion", department: "fashion", icon: "👔" },
  { name: "Electronics", department: "electronics", icon: "💻" },
  { name: "Home & Kitchen", department: "home-kitchen", icon: "🛋️" },
  { name: "Beauty & Care", department: "beauty", icon: "✨" },
  { name: "Sports & Fitness", department: "sports", icon: "🏋️" },
  { name: "Footwear & Bags", department: "footwear", icon: "👟" },
  { name: "Fresh Groceries", department: "groceries", icon: "🥦" },
];

export function Navbar() {
  const { count } = useCart();
  const { count: compareCount } = useCompare();
  const sellerProducts = useSellerProducts();
  useSyncExternalStore(
    (cb) => store.subscribe(cb),
    store.getSnapshotVersion,
    store.getSnapshotVersion,
  );
  const user = store.currentUser;
  const wishlistCount = store.wishlist.length;
  const navigate = useNavigate();

  const [q, setQ] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [selectedCity, setSelectedCity] = useState(
    "Kolathia, Khandagiri Vihar (751019)",
  );
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  useEffect(() => {
    cart.setUser(user?.id ?? null);
  }, [user?.id]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    function handleOutside(e) {
      const inDesktop = desktopSearchRef.current?.contains(e.target);
      const inMobile = mobileSearchRef.current?.contains(e.target);
      if (!inDesktop && !inMobile) {
        setSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const autocompleteResults = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return { products: [], departments: [] };
    const catalog = [...sellerProducts, ...CURATED_BASKETO_PRODUCTS];
    const matchedProducts = catalog
      .filter(
        (p) =>
          p.name?.toLowerCase().includes(term) ||
          p.brand?.toLowerCase().includes(term) ||
          p.category_id?.toLowerCase().includes(term) ||
          p.department?.toLowerCase().includes(term) ||
          p.description?.toLowerCase().includes(term),
      )
      .slice(0, 6);
    const matchedDepartments = MARKETPLACE_DEPARTMENTS.filter(
      (d) =>
        d.id !== "all" &&
        (d.name.toLowerCase().includes(term) ||
          d.tagline.toLowerCase().includes(term)),
    ).slice(0, 3);
    return { products: matchedProducts, departments: matchedDepartments };
  }, [q, sellerProducts]);

  const showDropdown =
    searchFocused &&
    q.trim().length > 0 &&
    (autocompleteResults.products.length > 0 ||
      autocompleteResults.departments.length > 0);

  function handleSignOut() {
    store.setCurrentUser(null);
    toast.info("Successfully signed out");
    navigate({ to: "/" });
    setIsOpen(false);
  }

  function handleSearch(e) {
    e.preventDefault();
    if (!q.trim()) return;
    setSearchFocused(false);
    navigate({ to: "/shop", search: { q: q.trim() } });
    setIsOpen(false);
  }

  function renderAutocompleteMenu() {
    if (!showDropdown) return null;
    return (
      <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {autocompleteResults.departments.length > 0 && (
          <div className="border-b border-slate-100 bg-slate-50/70 px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Departments
            </div>
            <div className="flex flex-wrap gap-1.5">
              {autocompleteResults.departments.map((dept) => (
                <Link
                  key={dept.id}
                  to="/shop"
                  search={{ department: dept.id }}
                  onClick={() => {
                    setSearchFocused(false);
                    setQ("");
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:border-emerald-500 hover:text-emerald-700"
                >
                  <span>{dept.name}</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {autocompleteResults.products.length > 0 && (
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {autocompleteResults.products.map((item) => (
              <Link
                key={item.id}
                to="/product/$slug"
                params={{ slug: item.slug }}
                onClick={() => {
                  setSearchFocused(false);
                }}
                className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-emerald-50/60 transition"
              >
                <img
                  src={
                    (item.images && item.images[0]) ||
                    "/images/marketplace/marketplace_home_living_1795846689347.jpg"
                  }
                  alt={item.name}
                  className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-50"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-slate-900">
                    {item.name}
                  </div>
                  <div className="truncate text-[11px] text-slate-500">
                    {item.brand ? `${item.brand} · ` : ""}
                    {item.categories?.name || item.category_id}
                  </div>
                </div>
                <span className="shrink-0 text-xs font-black text-slate-900 tabular-nums">
                  {"\u20B9"}
                  {Math.round(item.price).toLocaleString("en-IN")}
                </span>
              </Link>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={handleSearch}
          className="flex w-full items-center justify-between border-t border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
        >
          <span>Search all products for &ldquo;{q.trim()}&rdquo;</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full border-b border-slate-200/90 bg-white/95 backdrop-blur-md transition-all duration-200 ${scrolled ? "shadow-md" : "shadow-xs"}`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/"
              className="flex items-center transition hover:opacity-90 active:scale-98"
              aria-label="Basketo home"
            >
              <span className="sm:hidden">
                <BrandLogo size="xs" withWordmark={false} />
              </span>
              <span className="hidden sm:inline-flex">
                <BrandLogo size="md" />
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setShowLocationModal(true)}
              className="hidden xl:flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs text-slate-700 hover:border-emerald-500/60 hover:bg-emerald-50/50 transition cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span className="flex flex-col text-left">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                  Delivering To
                </span>
                <span className="font-semibold text-slate-900 line-clamp-1 max-w-[160px]">
                  {selectedCity.replace(/\s*\((\d{6})\)/, " $1")}
                </span>
              </span>
              <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[9px] font-black text-white">
                15m
              </span>
            </button>
          </div>

          <div
            ref={desktopSearchRef}
            className="hidden sm:block relative flex-1 max-w-md lg:max-w-lg"
          >
            <div className="flex items-center rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
              <Search className="h-4 w-4 text-slate-400 shrink-0" />
              <form
                onSubmit={handleSearch}
                className="flex w-full items-center gap-2"
              >
                <input
                  value={q}
                  onFocus={() => setSearchFocused(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setSearchFocused(false);
                  }}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search laptops, linen shirts, mangoes, skincare..."
                  className="w-full bg-transparent px-2 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQ("")}
                    className="text-slate-400 hover:text-slate-600 p-0.5"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition whitespace-nowrap shrink-0"
                >
                  Search
                </button>
              </form>
            </div>
            {renderAutocompleteMenu()}
          </div>

          <nav className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/shop"
              className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:text-emerald-600 transition whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Shop
            </Link>

            <Link
              to="/try-on"
              className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:text-emerald-600 transition whitespace-nowrap shrink-0"
            >
              <Wand2 className="h-3.5 w-3.5 text-emerald-600" />
              Try-On
            </Link>

            <Link
              to="/compare"
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:text-emerald-600 transition whitespace-nowrap shrink-0"
            >
              <Scale className="h-3.5 w-3.5 text-slate-600" />
              <span>Compare</span>
              {compareCount > 0 && (
                <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-black text-white tabular-nums">
                  {compareCount}
                </span>
              )}
            </Link>

            <Link
              to="/seller"
              className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:text-emerald-600 transition whitespace-nowrap shrink-0"
            >
              <Store className="h-3.5 w-3.5 text-slate-600" />
              Seller
            </Link>

            <Link
              to="/wishlist"
              className="hidden sm:grid relative h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-500 hover:text-emerald-600 hover:bg-emerald-50/50 shrink-0"
              aria-label="Wishlist"
            >
              <Heart
                className={`h-4 w-4 ${wishlistCount > 0 ? "fill-rose-500 text-rose-500" : ""}`}
              />
              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-rose-500 text-[9px] font-black text-white shadow-xs tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative flex items-center justify-center h-9 w-9 sm:h-10 sm:w-auto sm:px-3 sm:py-2 rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-emerald-500 hover:text-emerald-600 hover:bg-emerald-50/50 shrink-0"
              aria-label="Shopping cart"
            >
              <div className="relative">
                <ShoppingBag className="h-4 w-4" />
                {count > 0 && (
                  <span className="absolute -right-2 -top-2 grid h-4 w-4 place-items-center rounded-full bg-linear-to-r from-emerald-600 to-emerald-500 text-[9px] font-black text-white shadow-xs tabular-nums">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </div>
              <span className="hidden md:inline text-xs font-bold ml-1.5 whitespace-nowrap">
                Cart
              </span>
            </Link>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-slate-200 bg-white p-1 sm:pl-1.5 sm:pr-2.5 sm:py-1 text-xs font-bold text-slate-800 transition hover:border-emerald-500 cursor-pointer shrink-0">
                    <img
                      src={
                        user.avatar ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`
                      }
                      alt={user.name}
                      className="h-7 w-7 rounded-full object-cover border border-slate-200"
                    />
                    <span className="hidden sm:inline whitespace-nowrap">
                      {user.name.split(" ")[0]}
                    </span>
                    <ChevronDown className="hidden sm:block h-3 w-3 text-slate-400" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-56 border-slate-200 bg-white p-1 shadow-xl rounded-2xl"
                >
                  <DropdownMenuLabel className="p-3 bg-slate-50 rounded-xl mb-1">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900">
                        {user.name}
                      </span>
                      <span className="text-[11px] text-slate-500 line-clamp-1">
                        {user.email || user.phone}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuItem
                    onClick={() => navigate({ to: "/account" })}
                    className="rounded-lg gap-2 cursor-pointer py-2"
                  >
                    <UserIcon className="h-4 w-4 text-emerald-600" /> My Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      navigate({ to: "/account", search: { tab: "orders" } })
                    }
                    className="rounded-lg gap-2 cursor-pointer py-2"
                  >
                    <Package className="h-4 w-4 text-emerald-600" /> My Orders &
                    Tracking
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => navigate({ to: "/wishlist" })}
                    className="rounded-lg gap-2 cursor-pointer py-2"
                  >
                    <Heart className="h-4 w-4 text-rose-500" /> My Wishlist (
                    {wishlistCount})
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => navigate({ to: "/seller" })}
                    className="rounded-lg gap-2 cursor-pointer py-2"
                  >
                    <Store className="h-4 w-4 text-emerald-600" /> Seller
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      navigate({ to: "/account", search: { tab: "addresses" } })
                    }
                    className="rounded-lg gap-2 cursor-pointer py-2"
                  >
                    <MapPin className="h-4 w-4 text-emerald-600" /> Saved
                    Addresses
                  </DropdownMenuItem>
                  {user.role === "admin" && (
                    <DropdownMenuItem
                      onClick={() => navigate({ to: "/admin" })}
                      className="rounded-lg gap-2 cursor-pointer py-2 font-bold text-amber-600"
                    >
                      <ShieldCheck className="h-4 w-4 text-amber-600" /> Admin
                      Operations
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator className="my-1 bg-slate-100" />
                  <DropdownMenuItem
                    onClick={handleSignOut}
                    className="rounded-lg gap-2 cursor-pointer py-2 text-rose-600 focus:text-rose-600 focus:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="sm:hidden inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 active:scale-95 whitespace-nowrap shrink-0"
                >
                  <UserIcon className="h-3.5 w-3.5" />
                  <span>Login</span>
                </Link>
                <Link
                  to="/auth"
                  className="hidden sm:inline-flex rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95 whitespace-nowrap shrink-0"
                >
                  Sign In
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="lg:hidden grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-800 transition hover:bg-slate-100 active:scale-95 shrink-0"
              aria-label="Open Navigation Drawer"
            >
              <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </nav>
        </div>

        <div
          ref={mobileSearchRef}
          className="sm:hidden relative border-t border-slate-100 bg-slate-50/90 px-4 py-2"
        >
          <form
            onSubmit={handleSearch}
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5"
          >
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              value={q}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setQ(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search fashion, laptops, groceries..."
              className="w-full bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                className="text-slate-400 p-0.5"
                aria-label="Clear search"
              >
                <X className="h-3 w-3" />
              </button>
            )}
            <button
              type="submit"
              className="rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white whitespace-nowrap"
            >
              Go
            </button>
          </form>
          {renderAutocompleteMenu()}
        </div>

        <div className="hidden lg:block border-t border-slate-100 bg-slate-50/60">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-6 py-2 scrollbar-none text-xs">
            {QUICK_DEPARTMENTS.map((dept) => (
              <Link
                key={dept.department}
                to="/shop"
                search={
                  dept.department !== "all"
                    ? { department: dept.department }
                    : {}
                }
                className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 font-semibold text-slate-700 hover:bg-white hover:text-emerald-600 hover:shadow-xs transition shrink-0"
              >
                {dept.icon && <span>{dept.icon}</span>}
                <span>{dept.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </header>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsOpen(false)}
          />
          <div className="relative flex w-full max-w-xs flex-1 flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-4">
              <BrandLogo size="sm" />
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                aria-label="Close drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {user ? (
              <div className="border-b border-slate-100 bg-emerald-50/60 p-4">
                <div className="flex items-center gap-3">
                  <img
                    src={
                      user.avatar ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`
                    }
                    alt={user.name}
                    className="h-10 w-10 rounded-full border border-emerald-200 object-cover"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {user.name}
                    </h4>
                    <p className="text-xs text-slate-500 line-clamp-1">
                      {user.email || user.phone}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="border-b border-slate-100 bg-slate-50 p-4">
                <p className="text-xs text-slate-600 mb-2">
                  Sign in to track orders, save wishlist & access member deals.
                </p>
                <Link
                  to="/auth"
                  onClick={() => setIsOpen(false)}
                  className="block w-full rounded-xl bg-emerald-600 py-2 text-center text-xs font-bold text-white shadow-xs"
                >
                  Sign In or Register
                </Link>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div>
                <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                  Marketplace Features
                </h5>
                <nav className="space-y-1">
                  <Link
                    to="/"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <span>🏠</span> Home
                  </Link>
                  <Link
                    to="/shop"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <span>🛍️</span> Shop Full Catalog
                  </Link>
                  <Link
                    to="/try-on"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <span>✨</span> AI Virtual Try-On
                  </Link>
                  <Link
                    to="/compare"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <span className="flex items-center gap-3">
                      <span>⚖️</span> Compare Products
                    </span>
                    {compareCount > 0 && (
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-black text-white">
                        {compareCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/seller"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <span>🏪</span> Seller Dashboard
                  </Link>
                  <Link
                    to="/wishlist"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <span className="flex items-center gap-3">
                      <span>❤️</span> Wishlist
                    </span>
                    {wishlistCount > 0 && (
                      <span className="rounded-full bg-rose-500 px-2 py-0.5 text-xs font-black text-white">
                        {wishlistCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/cart"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <span className="flex items-center gap-3">
                      <span>🛒</span> Shopping Cart
                    </span>
                    {count > 0 && (
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-black text-white">
                        {count}
                      </span>
                    )}
                  </Link>
                  <Link
                    to={user ? "/account" : "/auth"}
                    search={
                      user
                        ? { tab: "orders" }
                        : { redirect_to: "/account?tab=orders" }
                    }
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <span>📦</span> My Orders & Tracking
                  </Link>
                  {user?.role === "admin" && (
                    <Link
                      to="/admin"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-amber-700 bg-amber-50"
                    >
                      <ShieldCheck className="h-4 w-4" /> Admin Operations
                    </Link>
                  )}
                </nav>
              </div>

              <div>
                <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                  Shop by Department
                </h5>
                <div className="grid grid-cols-2 gap-1.5">
                  {QUICK_DEPARTMENTS.filter((d) => d.department !== "all").map(
                    (d) => (
                      <Link
                        key={d.department}
                        to="/shop"
                        search={{ department: d.department }}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2 text-xs font-semibold text-slate-700 hover:bg-white hover:border-emerald-500"
                      >
                        <span>{d.icon}</span>
                        <span className="truncate">{d.name}</span>
                      </Link>
                    ),
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 p-4">
              {user ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-100 transition"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              ) : (
                <p className="text-center text-xs text-slate-400">
                  Basketo • All-in-One Marketplace
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {showLocationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setShowLocationModal(false)}
          />
          <div className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-emerald-600" />
                <h3 className="font-display font-bold text-base text-slate-900">
                  Choose Delivery Hub
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLocationModal(false)}
                className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {[
                "Kolathia, Khandagiri Vihar (751019)",
                "Saheed Nagar Hub (751007)",
                "Patia Tech Corridor (751024)",
              ].map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => {
                    setSelectedCity(loc);
                    setShowLocationModal(false);
                    toast.success(
                      `Switched delivery location to ${loc.split("(")[0]}`,
                    );
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-left text-xs transition ${
                    selectedCity === loc
                      ? "border-emerald-500 bg-emerald-50/50 font-bold text-emerald-800"
                      : "border-slate-200 hover:border-slate-300 text-slate-700"
                  }`}
                >
                  <span>{loc}</span>
                  <span className="rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.5 text-[10px] font-bold">
                    15m ETA
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
