import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  User as UserIcon,
  Package,
  MapPin,
  Heart,
  CreditCard,
  RotateCcw,
  Star,
  Bell,
  CheckCircle2,
  Clock,
  Truck,
  ShieldCheck,
  ChevronRight,
  Plus,
  Trash2,
  Pencil,
  AlertCircle,
  ExternalLink,
  ShoppingBag,
  LogOut,
  ArrowRight,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { store } from "@/lib/flipkart-store";
import { listProducts } from "@backend/functions/products.functions";
import { cart } from "@/lib/cart-store";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/account")({
  validateSearch: (search) => ({
    tab:
      typeof search.tab === "string" &&
      [
        "overview",
        "orders",
        "tracking",
        "profile",
        "addresses",
        "wishlist",
        "payments",
        "returns",
        "reviews",
        "notifications",
      ].includes(search.tab)
        ? search.tab
        : undefined,
    orderId: typeof search.orderId === "string" ? search.orderId : undefined,
  }),
  head: () => ({ meta: [{ title: "My Account — Basketo" }] }),
  component: CustomerAccountPage,
});
function CustomerAccountPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [activeTab, setActiveTab] = useState(search.tab || "overview");
  const [selectedOrderId, setSelectedOrderId] = useState(
    search.orderId || null,
  );
  useSyncExternalStore(
    (cb) => store.subscribe(cb),
    store.getSnapshotVersion,
    store.getSnapshotVersion,
  );
  const user = store.currentUser;
  const orders = store.orders;
  const addresses = store.addresses;
  const wishlist = store.wishlist;
  const notifications = store.notifications;
  useEffect(() => {
    if (search.tab) setActiveTab(search.tab);
    if (search.orderId) {
      setSelectedOrderId(search.orderId);
      setActiveTab("tracking");
    }
  }, [search.tab, search.orderId]);
  const totalOrders = orders.length;
  const totalProductsPurchased = orders.reduce(
    (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
    0,
  );
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length;
  const pendingOrders = orders.filter(
    (o) =>
      o.status !== "delivered" &&
      o.status !== "cancelled" &&
      o.status !== "returned",
  ).length;
  const cancelledOrders = orders.filter((o) => o.status === "cancelled").length;
  const totalSpent = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const selectedOrder =
    orders.find((o) => o.id === selectedOrderId) || orders[0];
  if (!user) {
    return _jsxs("div", {
      className: "min-h-screen bg-slate-50/50 pb-16 md:pb-0",
      children: [
        _jsx(Navbar, {}),
        _jsx("main", {
          className: "mx-auto max-w-xl px-4 py-16 text-center",
          children: _jsxs("div", {
            className:
              "rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-sm",
            children: [
              _jsx("div", {
                className:
                  "mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 mb-4",
                children: _jsx(UserIcon, { className: "h-8 w-8" }),
              }),
              _jsx("h1", {
                className:
                  "font-display text-2xl sm:text-3xl font-extrabold text-slate-900",
                children: "Your Basketo Account",
              }),
              _jsx("p", {
                className:
                  "mt-2 text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed",
                children:
                  "Sign in to view your orders, live track 15-minute shipments, manage delivery addresses and save items to your wishlist.",
              }),
              _jsxs("div", {
                className:
                  "mt-6 flex flex-col sm:flex-row items-center justify-center gap-3",
                children: [
                  _jsx(Link, {
                    to: "/auth",
                    search: { redirect_to: "/account" },
                    className:
                      "w-full sm:w-auto rounded-full bg-emerald-600 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-emerald-700 transition",
                    children: "Sign In / Create Account",
                  }),
                  _jsx(Link, {
                    to: "/shop",
                    className:
                      "w-full sm:w-auto rounded-full border border-slate-200 bg-slate-50 px-6 py-3 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-100 transition",
                    children: "Explore Market",
                  }),
                ],
              }),
            ],
          }),
        }),
        _jsx(Footer, {}),
      ],
    });
  }
  return _jsxs("div", {
    className: "bk-customer-dashboard min-h-screen bg-bk-background",
    children: [
      _jsx(Navbar, {}),
      _jsxs("main", {
        className: "mx-auto bk-container pt-6 pb-28 md:py-8",
        children: [
          _jsxs("div", {
            className:
              "mb-8 flex flex-wrap items-center justify-between gap-4 rounded-[2rem] border border-bk-border bg-bk-primary p-6 sm:p-8",
            children: [
              _jsxs("div", {
                className: "flex items-center gap-3.5",
                children: [
                  _jsx("img", {
                    src:
                      user?.avatar ||
                      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
                    alt: user?.name || "Customer",
                    className:
                      "h-14 w-14 rounded-full border-2 border-white/60 object-cover shadow-lg",
                  }),
                  _jsxs("div", {
                    children: [
                      _jsxs("div", {
                        className: "flex items-center gap-2",
                        children: [
                          _jsxs("h1", {
                            className:
                              "font-display text-xl font-bold tracking-tight text-white sm:text-2xl",
                            children: ["Hello, ", user?.name || "Customer"],
                          }),
                          _jsxs("span", {
                            className:
                              "inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold text-white backdrop-blur-sm",
                            children: [
                              _jsx(ShieldCheck, { className: "h-3.5 w-3.5" }),
                              " Verified",
                            ],
                          }),
                        ],
                      }),
                      _jsxs("p", {
                        className: "text-xs text-white/90",
                        children: [user?.email, " \u2022 ", user?.phone],
                      }),
                    ],
                  }),
                ],
              }),
              _jsx("div", {
                className: "flex flex-wrap items-center gap-2",
                children:
                  user?.role === "admin" &&
                  _jsxs("button", {
                    onClick: () => {
                      navigate({ to: "/admin" });
                    },
                    className:
                      "bk-btn bk-btn-ghost border-white/30 text-white hover:bg-white/20",
                    children: [
                      _jsx(ShieldCheck, { className: "h-3.5 w-3.5" }),
                      " Admin Panel",
                    ],
                  }),
              }),
            ],
          }),
          store.persistenceError &&
            _jsxs("div", {
              className:
                "mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950",
              role: "alert",
              children: [
                _jsx("strong", { children: "MongoDB sync is unavailable." }),
                " ",
                "Your account changes are not confirmed as saved to the database. ",
                store.persistenceError,
              ],
            }),
          _jsxs("div", {
            className: "grid gap-6 lg:grid-cols-4",
            children: [
              _jsx("aside", {
                className: "lg:col-span-1",
                children: _jsxs("div", {
                  className: "sticky top-24 space-y-4",
                  children: [
                    _jsxs("nav", {
                      className:
                        "overflow-hidden rounded-xl border border-bk-border bg-bk-surface shadow-sm",
                      children: [
                        [
                          {
                            id: "overview",
                            label: "Dashboard Overview",
                            icon: UserIcon,
                          },
                          {
                            id: "orders",
                            label: "My Orders",
                            icon: Package,
                            badge: totalOrders,
                          },
                          {
                            id: "tracking",
                            label: "Shipment Tracking",
                            icon: Truck,
                          },
                          {
                            id: "addresses",
                            label: "Manage Addresses",
                            icon: MapPin,
                            badge: addresses.length,
                          },
                          {
                            id: "wishlist",
                            label: "My Wishlist",
                            icon: Heart,
                            badge: wishlist.length,
                          },
                          {
                            id: "payments",
                            label: "Payments & Cards",
                            icon: CreditCard,
                          },
                          {
                            id: "returns",
                            label: "Returns & Refunds",
                            icon: RotateCcw,
                          },
                          {
                            id: "reviews",
                            label: "My Reviews & Ratings",
                            icon: Star,
                          },
                          {
                            id: "notifications",
                            label: "Notifications",
                            icon: Bell,
                            badge: notifications.filter((n) => !n.read).length,
                          },
                          {
                            id: "profile",
                            label: "Profile Information",
                            icon: ShieldCheck,
                          },
                        ].map(({ id, label, icon: Icon, badge }) => {
                          const isActive = activeTab === id;
                          return _jsxs(
                            "button",
                            {
                              onClick: () => {
                                setActiveTab(id);
                              },
                              className: `flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-all duration-200 ${
                                isActive
                                  ? "bg-bk-primary text-white shadow-sm"
                                  : "text-bk-muted hover:bg-bk-surface-alt hover:text-bk-primary hover:border-bk-primary/30"
                              } border-transparent ${isActive ? "" : "border-bk-border/60"}`,
                              children: [
                                _jsxs("div", {
                                  className: "flex items-center gap-3",
                                  children: [
                                    _jsx(Icon, {
                                      className: `h-4 w-4 ${isActive ? "text-white" : "text-bk-muted"}`,
                                    }),
                                    _jsx("span", { children: label }),
                                  ],
                                }),
                                badge !== undefined &&
                                  badge > 0 &&
                                  _jsx("span", {
                                    className:
                                      "grid h-5 w-5 place-items-center rounded-full bg-bk-primary/20 text-[10px] font-bold text-bk-primary",
                                    children: badge,
                                  }),
                              ],
                            },
                            id,
                          );
                        }),
                        _jsx("div", { className: "my-2 h-px bg-bk-border/60" }),
                        _jsxs("button", {
                          onClick: () => {
                            store.setCurrentUser(null);
                            toast.info("Signed out");
                            navigate({ to: "/" });
                          },
                          className:
                            "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-bk-error transition hover:bg-rose-50 border-bk-border/60",
                          children: [
                            _jsx(LogOut, { className: "h-4 w-4" }),
                            _jsx("span", { children: "Log Out" }),
                          ],
                        }),
                      ],
                    }),
                    _jsxs("div", {
                      className: "bk-card rounded-xl p-4 mt-4",
                      children: [
                        _jsxs("div", {
                          className:
                            "flex items-center gap-2 font-bold text-bk-ink",
                          children: [
                            _jsx(ShieldCheck, {
                              className: "h-4 w-4 text-bk-primary",
                            }),
                            _jsx("span", {
                              className: "text-sm",
                              children: "Basketo Buyer Protection",
                            }),
                          ],
                        }),
                        _jsx("p", {
                          className: "mt-1.5 text-xs text-bk-muted",
                          children:
                            "100% Genuine Products \u2022 15-Minute Doorstep Delivery \u2022 Hassle-Free Returns.",
                        }),
                      ],
                    }),
                  ],
                }),
              }),
              _jsx("div", {
                className: "lg:col-span-3 min-w-0",
                children: _jsxs(AnimatePresence, {
                  mode: "wait",
                  children: [
                    activeTab === "overview" &&
                      _jsx(
                        OverviewTab,
                        {
                          orders: orders,
                          totalOrders: totalOrders,
                          totalProductsPurchased: totalProductsPurchased,
                          deliveredOrders: deliveredOrders,
                          pendingOrders: pendingOrders,
                          cancelledOrders: cancelledOrders,
                          totalSpent: totalSpent,
                          onTrackOrder: (id) => {
                            setSelectedOrderId(id);
                            setActiveTab("tracking");
                          },
                          onViewOrders: () => setActiveTab("orders"),
                        },
                        "overview",
                      ),
                    activeTab === "orders" &&
                      _jsx(
                        OrdersTab,
                        {
                          orders: orders,
                          onTrackOrder: (id) => {
                            setSelectedOrderId(id);
                            setActiveTab("tracking");
                          },
                          onRequestReturn: (id) => {
                            setSelectedOrderId(id);
                            setActiveTab("returns");
                          },
                        },
                        "orders",
                      ),
                    activeTab === "tracking" &&
                      _jsx(
                        ShipmentTrackingTab,
                        {
                          orders: orders,
                          selectedOrder: selectedOrder,
                          onSelectOrder: setSelectedOrderId,
                        },
                        "tracking",
                      ),
                    activeTab === "addresses" &&
                      _jsx(AddressesTab, { addresses: addresses }, "addresses"),
                    activeTab === "wishlist" &&
                      _jsx(WishlistTab, { wishlist: wishlist }, "wishlist"),
                    activeTab === "payments" &&
                      _jsx(PaymentsTab, { orders: orders }, "payments"),
                    activeTab === "returns" &&
                      _jsx(
                        ReturnsTab,
                        { orders: orders, selectedOrderId: selectedOrderId },
                        "returns",
                      ),
                    activeTab === "reviews" &&
                      _jsx(ReviewsTab, { orders: orders }, "reviews"),
                    activeTab === "notifications" &&
                      _jsx(
                        NotificationsTab,
                        { notifications: notifications },
                        "notifications",
                      ),
                    activeTab === "profile" &&
                      _jsx(ProfileTab, { user: user }, "profile"),
                  ],
                }),
              }),
            ],
          }),
        ],
      }),
      _jsx(Footer, {}),
    ],
  });
}
function OverviewTab({
  orders,
  totalOrders,
  totalProductsPurchased,
  deliveredOrders,
  pendingOrders,
  cancelledOrders,
  totalSpent,
  onTrackOrder,
  onViewOrders,
}) {
  return _jsxs(motion.div, {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    className: "space-y-6",
    children: [
      _jsx("div", {
        className: "grid gap-3 sm:grid-cols-3 lg:grid-cols-4",
        children: [
          {
            label: "Total Orders",
            value: totalOrders,
            icon: Package,
            color: "text-bk-primary",
            bg: "bg-bk-primary/10",
          },
          {
            label: "Products Bought",
            value: totalProductsPurchased,
            icon: ShoppingBag,
            color: "text-bk-error",
            bg: "bg-bk-error/10",
          },
          {
            label: "Delivered",
            value: deliveredOrders,
            icon: CheckCircle2,
            color: "text-bk-success",
            bg: "bg-bk-success/10",
          },
          {
            label: "In Transit",
            value: pendingOrders,
            icon: Clock,
            color: "text-bk-secondary",
            bg: "bg-bk-secondary/10",
          },
          {
            label: "Cancelled",
            value: cancelledOrders,
            icon: AlertCircle,
            color: "text-bk-error",
            bg: "bg-bk-error/10",
          },
          {
            label: "Total Spent",
            value: `₹${Math.round(totalSpent).toLocaleString("en-IN")}`,
            icon: CreditCard,
            color: "text-bk-primary",
            bg: "bg-bk-primary/10",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return _jsxs(
            "div",
            {
              className: "bk-card p-4",
              children: [
                _jsxs("div", {
                  className: "flex items-center justify-between",
                  children: [
                    _jsx("span", {
                      className:
                        "text-xs font-semibold text-bk-muted uppercase tracking-wider",
                      children: stat.label,
                    }),
                    _jsx("div", {
                      className: `grid h-8 w-8 place-items-center rounded-lg ${stat.bg} ${stat.color}`,
                      children: _jsx(Icon, { className: "h-4 w-4" }),
                    }),
                  ],
                }),
                _jsx("div", {
                  className:
                    "mt-2 font-display text-2xl font-black text-bk-ink",
                  children: stat.value,
                }),
              ],
            },
            stat.label,
          );
        }),
      }),
      orders.length === 0 &&
        _jsxs("div", {
          className: "bk-card p-10 text-center",
          children: [
            _jsx(ShoppingBag, {
              className: "mx-auto h-12 w-12 text-bk-primary/30",
            }),
            _jsx("h2", {
              className: "mt-4 font-display text-xl font-bold text-bk-ink",
              children: "Your dashboard is ready \u2014 start shopping!",
            }),
            _jsx("p", {
              className: "mx-auto mt-2 max-w-md text-sm text-bk-muted",
              children:
                "You haven't placed any orders yet. Your orders, total spending, and live shipment tracking will appear here automatically once you make your first purchase.",
            }),
            _jsxs(Link, {
              to: "/shop",
              className:
                "mt-5 bk-btn bk-btn-primary rounded-2xl inline-flex px-6 py-3",
              children: [
                "Browse Shop & Place First Order ",
                _jsx(ArrowRight, { className: "h-4 w-4" }),
              ],
            }),
          ],
        }),
      orders.length > 0 &&
        orders[0].status !== "delivered" &&
        orders[0].status !== "cancelled" &&
        _jsx("div", {
          className: "bk-card rounded-2xl p-5",
          children: _jsxs("div", {
            className: "flex flex-wrap items-center justify-between gap-4",
            children: [
              _jsxs("div", {
                className: "space-y-1",
                children: [
                  _jsxs("span", {
                    className:
                      "inline-flex items-center gap-1.5 rounded-full bg-bk-primary/10 px-2.5 py-0.5 text-xs font-bold text-bk-primary",
                    children: [
                      _jsx(Truck, { className: "h-3.5 w-3.5" }),
                      " Active Delivery",
                    ],
                  }),
                  _jsxs("h3", {
                    className: "font-display text-lg font-bold text-bk-ink",
                    children: [
                      "Order #",
                      orders[0].id,
                      " is ",
                      orders[0].status.replace("_", " ").toUpperCase(),
                    ],
                  }),
                  _jsxs("p", {
                    className: "text-xs text-bk-muted",
                    children: [
                      "Current Location:",
                      " ",
                      _jsx("span", {
                        className: "font-semibold text-bk-ink",
                        children: orders[0].shipment.currentLocation,
                      }),
                      " ",
                      "\u2022 Expected:",
                      " ",
                      _jsx("span", {
                        className: "font-semibold text-bk-ink",
                        children: orders[0].shipment.estimatedDeliveryDate,
                      }),
                    ],
                  }),
                ],
              }),
              _jsxs("button", {
                onClick: () => onTrackOrder(orders[0].id),
                className: "bk-btn bk-btn-primary",
                children: [
                  "Live Visual Tracking ",
                  _jsx(ArrowRight, { className: "h-3.5 w-3.5" }),
                ],
              }),
            ],
          }),
        }),
      _jsxs("div", {
        className: "bk-card rounded-2xl p-6",
        children: [
          _jsxs("div", {
            className:
              "flex items-center justify-between border-b border-bk-border/60 pb-4 mb-4",
            children: [
              _jsxs("div", {
                children: [
                  _jsx("h2", {
                    className: "font-display text-lg font-bold text-bk-ink",
                    children: "Recent Purchases",
                  }),
                  _jsx("p", {
                    className: "text-xs text-bk-muted",
                    children:
                      "Recent transactions and orders placed on Basketo",
                  }),
                ],
              }),
              _jsxs("button", {
                onClick: onViewOrders,
                className: "text-xs font-bold text-bk-primary hover:underline",
                children: ["View all orders (", orders.length, ") \u2192"],
              }),
            ],
          }),
          _jsx("div", {
            className: "mt-4 divide-y divide-bk-border/60",
            children: orders.slice(0, 3).map((order) =>
              _jsxs(
                "div",
                {
                  className:
                    "flex flex-wrap items-center justify-between gap-4 py-4",
                  children: [
                    _jsxs("div", {
                      className: "flex items-center gap-3",
                      children: [
                        _jsx("img", {
                          src:
                            order.items[0]?.image ||
                            "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=200",
                          alt: order.items[0]?.name,
                          className:
                            "h-16 w-16 rounded-xl border border-bk-border object-cover",
                        }),
                        _jsxs("div", {
                          children: [
                            _jsx("div", {
                              className: "font-semibold text-bk-ink",
                              children: order.items[0]?.name,
                            }),
                            _jsxs("div", {
                              className: "text-xs text-bk-muted",
                              children: [
                                "Order #",
                                order.id,
                                " \u2022 ",
                                order.items.length,
                                " item",
                                order.items.length > 1 ? "s" : "",
                              ],
                            }),
                            _jsxs("div", {
                              className: "mt-1 text-xs text-bk-muted",
                              children: [
                                "Ordered on",
                                " ",
                                new Date(order.createdAt).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  },
                                ),
                              ],
                            }),
                          ],
                        }),
                      ],
                    }),
                    _jsxs("div", {
                      className: "flex items-center gap-4 text-right",
                      children: [
                        _jsxs("div", {
                          children: [
                            _jsxs("div", {
                              className:
                                "font-display text-base font-bold text-bk-ink",
                              children: [
                                "\u20B9",
                                Math.round(order.total).toLocaleString("en-IN"),
                              ],
                            }),
                            _jsx("span", {
                              className: `inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                order.status === "delivered"
                                  ? "bg-bk-success/10 text-bk-success"
                                  : order.status === "cancelled"
                                    ? "bg-bk-error/10 text-bk-error"
                                    : "bg-bk-secondary/10 text-bk-secondary"
                              }`,
                              children: order.status.replace("_", " "),
                            }),
                          ],
                        }),
                        _jsx("button", {
                          onClick: () => onTrackOrder(order.id),
                          className:
                            "rounded-full border border-bk-border bg-bk-surface px-3.5 py-1.5 text-xs font-semibold hover:bg-bk-surface-alt",
                          children: "Track",
                        }),
                      ],
                    }),
                  ],
                },
                order.id,
              ),
            ),
          }),
        ],
      }),
    ],
  });
}
function OrdersTab({ orders, onTrackOrder, onRequestReturn }) {
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const filtered = orders.filter((o) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "pending" && o.status === "pending") ||
      (filter === "confirmed" && o.status === "confirmed") ||
      (filter === "processing" &&
        (o.status === "processing" || o.status === "packed")) ||
      (filter === "shipped" &&
        (o.status === "shipped" || o.status === "in_transit")) ||
      (filter === "out_for_delivery" && o.status === "out_for_delivery") ||
      (filter === "delivered" && o.status === "delivered") ||
      (filter === "cancelled" && o.status === "cancelled") ||
      (filter === "returned" && o.status === "returned");
    const matchesSearch =
      !searchQuery ||
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.items.some((i) =>
        i.name.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    return matchesFilter && matchesSearch;
  });
  return _jsxs(motion.div, {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    className: "space-y-6",
    children: [
      _jsx("div", {
        className: "bk-card rounded-2xl p-5",
        children: _jsxs("div", {
          className: "flex flex-wrap items-center justify-between gap-4",
          children: [
            _jsxs("div", {
              children: [
                _jsxs("h2", {
                  className: "font-display text-xl font-bold text-bk-ink",
                  children: ["My Orders (", orders.length, ")"],
                }),
                _jsx("p", {
                  className: "text-xs text-bk-muted",
                  children:
                    "View order invoices, live delivery checkpoints, and return eligibility",
                }),
              ],
            }),
            _jsx("input", {
              value: searchQuery,
              onChange: (e) => setSearchQuery(e.target.value),
              placeholder: "Search by order ID or product...",
              className: "bk-input h-9 w-64 text-xs",
            }),
          ],
        }),
      }),
      _jsx("div", {
        className:
          "flex flex-wrap gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        children: [
          { id: "all", label: "All Orders" },
          { id: "pending", label: "Pending" },
          { id: "confirmed", label: "Confirmed" },
          { id: "processing", label: "Processing" },
          { id: "shipped", label: "Shipped" },
          { id: "out_for_delivery", label: "Out for Delivery" },
          { id: "delivered", label: "Delivered" },
          { id: "cancelled", label: "Cancelled" },
          { id: "returned", label: "Returned" },
        ].map((f) =>
          _jsx(
            "button",
            {
              onClick: () => setFilter(f.id),
              className: `whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                filter === f.id
                  ? "border-bk-primary bg-bk-primary text-white shadow-sm"
                  : "border-bk-border bg-bk-surface text-bk-muted hover:border-bk-primary hover:text-bk-primary"
              }`,
              children: f.label,
            },
            f.id,
          ),
        ),
      }),
      _jsx("div", {
        className: "space-y-4",
        children:
          filtered.length === 0
            ? _jsxs("div", {
                className: "bk-card p-12 text-center",
                children: [
                  _jsx(Package, {
                    className: "mx-auto h-12 w-12 text-bk-muted/40",
                  }),
                  _jsx("h3", {
                    className:
                      "mt-3 font-display text-base font-bold text-bk-ink",
                    children: "No orders found",
                  }),
                  _jsx("p", {
                    className: "text-xs text-bk-muted",
                    children:
                      "Try selecting another filter or browse our market",
                  }),
                  _jsx(Link, {
                    to: "/shop",
                    className:
                      "mt-4 bk-btn bk-btn-primary rounded-2xl inline-flex px-6 py-3",
                    children: "Browse Shop",
                  }),
                ],
              })
            : filtered.map((order) =>
                _jsxs(
                  "div",
                  {
                    className:
                      "bk-card rounded-2xl shadow-sm transition hover:shadow-md",
                    children: [
                      _jsxs("div", {
                        className:
                          "flex flex-wrap items-center justify-between gap-3 border-b border-bk-border/60 bg-bk-surface-alt/50 px-6 py-4",
                        children: [
                          _jsxs("div", {
                            className:
                              "flex flex-wrap items-center gap-4 text-xs",
                            children: [
                              _jsxs("div", {
                                children: [
                                  _jsx("span", {
                                    className: "text-bk-muted",
                                    children: "Order ID: ",
                                  }),
                                  _jsx("span", {
                                    className:
                                      "font-mono font-bold text-bk-ink",
                                    children: order.id,
                                  }),
                                ],
                              }),
                              _jsxs("div", {
                                children: [
                                  _jsx("span", {
                                    className: "text-bk-muted",
                                    children: "Order Date: ",
                                  }),
                                  _jsx("span", {
                                    className: "font-semibold text-bk-ink",
                                    children: new Date(
                                      order.createdAt,
                                    ).toLocaleDateString("en-IN", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    }),
                                  }),
                                ],
                              }),
                              _jsxs("div", {
                                children: [
                                  _jsx("span", {
                                    className: "text-bk-muted",
                                    children: "Payment: ",
                                  }),
                                  _jsx("span", {
                                    className:
                                      "font-semibold uppercase text-bk-ink",
                                    children: order.paymentMethod,
                                  }),
                                ],
                              }),
                            ],
                          }),
                          _jsx("span", {
                            className: `rounded-full px-3 py-1 text-xs font-bold uppercase ${
                              order.status === "delivered"
                                ? "bg-bk-success/10 text-bk-success"
                                : order.status === "cancelled"
                                  ? "bg-bk-error/10 text-bk-error"
                                  : "bg-bk-secondary/10 text-bk-secondary"
                            }`,
                            children: order.status.replace("_", " "),
                          }),
                        ],
                      }),
                      _jsx("div", {
                        className: "divide-y divide-bk-border/60 p-6",
                        children: order.items.map((item) =>
                          _jsxs(
                            "div",
                            {
                              className:
                                "flex flex-wrap items-center justify-between gap-4 py-3 first:pt-0 last:pb-0",
                              children: [
                                _jsxs("div", {
                                  className: "flex items-center gap-4",
                                  children: [
                                    _jsx("img", {
                                      src: item.image,
                                      alt: item.name,
                                      className:
                                        "h-16 w-16 rounded-xl border border-bk-border object-cover",
                                    }),
                                    _jsxs("div", {
                                      children: [
                                        _jsx("h4", {
                                          className:
                                            "font-semibold text-bk-ink",
                                          children: item.name,
                                        }),
                                        _jsxs("p", {
                                          className: "text-xs text-bk-muted",
                                          children: [
                                            "Qty: ",
                                            item.quantity,
                                            " \u00D7 \u20B9",
                                            Math.round(item.price),
                                            " \u2022 ",
                                            item.unit || "unit",
                                          ],
                                        }),
                                      ],
                                    }),
                                  ],
                                }),
                                _jsxs("div", {
                                  className:
                                    "font-display text-base font-bold text-bk-ink",
                                  children: [
                                    "\u20B9",
                                    Math.round(
                                      item.price * item.quantity,
                                    ).toLocaleString("en-IN"),
                                  ],
                                }),
                              ],
                            },
                            item.id,
                          ),
                        ),
                      }),
                      _jsxs("div", {
                        className:
                          "flex flex-wrap items-center justify-between gap-4 border-t border-bk-border/60 bg-bk-surface-alt/50 px-6 py-4",
                        children: [
                          _jsxs("div", {
                            className: "text-xs text-bk-muted",
                            children: [
                              "Deliver to:",
                              " ",
                              _jsxs("span", {
                                className: "font-semibold text-bk-ink",
                                children: [
                                  order.shippingAddress.name,
                                  " (",
                                  order.shippingAddress.city,
                                  " -",
                                  " ",
                                  order.shippingAddress.pinCode,
                                  ")",
                                ],
                              }),
                            ],
                          }),
                          _jsxs("div", {
                            className: "flex items-center gap-2",
                            children: [
                              _jsxs("div", {
                                className:
                                  "mr-3 font-display text-base font-bold text-bk-ink",
                                children: [
                                  "Total: \u20B9",
                                  Math.round(order.total).toLocaleString(
                                    "en-IN",
                                  ),
                                ],
                              }),
                              _jsxs("button", {
                                onClick: () => onTrackOrder(order.id),
                                className:
                                  "inline-flex items-center gap-1.5 rounded-full bg-bk-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-bk-primary/90 transition",
                                children: [
                                  _jsx(Truck, { className: "h-3.5 w-3.5" }),
                                  "Track Shipment",
                                ],
                              }),
                              order.canCancel &&
                                _jsx("button", {
                                  onClick: () => {
                                    const reason = prompt(
                                      "Please provide a cancellation reason:",
                                    );
                                    if (reason) {
                                      store.cancelOrder(order.id, reason);
                                      toast.success("Order cancelled");
                                    }
                                  },
                                  className:
                                    "rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-bk-error hover:bg-rose-100",
                                  children: "Cancel Order",
                                }),
                              order.canReturn &&
                                !order.returnRequest &&
                                _jsx("button", {
                                  onClick: () => onRequestReturn(order.id),
                                  className:
                                    "rounded-full border border-bk-border bg-bk-surface px-3.5 py-2 text-xs font-semibold hover:bg-bk-surface-alt",
                                  children: "Return / Exchange",
                                }),
                              order.returnRequest &&
                                _jsxs("span", {
                                  className:
                                    "rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800",
                                  children: [
                                    "Return ",
                                    order.returnRequest.status.toUpperCase(),
                                  ],
                                }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  },
                  order.id,
                ),
              ),
      }),
    ],
  });
}
function ShipmentTrackingTab({ orders, selectedOrder, onSelectOrder }) {
  if (!selectedOrder) {
    return _jsxs("div", {
      className: "bk-card rounded-2xl p-12 text-center",
      children: [
        _jsx(Truck, { className: "mx-auto h-12 w-12 text-bk-muted/40" }),
        _jsx("h3", {
          className: "mt-3 font-display text-lg font-bold text-bk-ink",
          children: "No active shipment selected",
        }),
        _jsx("p", {
          className: "text-xs text-bk-muted",
          children:
            "Select an order from your order history to view live checkpoints.",
        }),
      ],
    });
  }
  const shipment = selectedOrder.shipment;
  const ALL_CHECKPOINTS = [
    { key: "ORDER_PLACED", label: "Order Placed" },
    { key: "PAYMENT_CONFIRMED", label: "Payment Confirmed" },
    { key: "PROCESSING", label: "Processing at Warehouse" },
    { key: "PACKED", label: "Packed & Label Generated" },
    { key: "SHIPPED", label: "Handed Over to Courier" },
    { key: "IN_TRANSIT", label: "In Transit" },
    { key: "LOCAL_HUB", label: "Reached Local Delivery Hub" },
    { key: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
    { key: "DELIVERED", label: "Delivered to Doorstep" },
  ];
  const completedStatuses = new Set(shipment.events.map((e) => e.status));
  return _jsxs(motion.div, {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    className: "space-y-6",
    children: [
      _jsxs("div", {
        className:
          "flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 rounded-xl border border-bk-border bg-bk-surface p-6 shadow-sm",
        children: [
          _jsxs("div", {
            className: "min-w-0",
            children: [
              _jsxs("div", {
                className: "flex items-center gap-2",
                children: [
                  _jsx("h2", {
                    className: "font-display text-2xl font-bold text-bk-ink",
                    children: "Live Shipment Tracking",
                  }),
                  _jsx("span", {
                    className:
                      "rounded-full bg-bk-primary/15 px-3 py-0.5 text-xs font-bold text-bk-primary",
                    children: "Verified Logistics",
                  }),
                ],
              }),
              _jsx("p", {
                className: "mt-1 text-xs text-bk-muted",
                children:
                  "Real-time delivery milestones powered by Shiprocket API integration",
              }),
            ],
          }),
          orders.length > 1 &&
            _jsx("select", {
              value: selectedOrder.id,
              onChange: (e) => onSelectOrder(e.target.value),
              className: "bk-input h-9 text-xs font-bold",
              children: orders.map((o) =>
                _jsxs(
                  "option",
                  {
                    value: o.id,
                    children: ["Order #", o.id, " (", o.status, ")"],
                  },
                  o.id,
                ),
              ),
            }),
        ],
      }),
      selectedOrder.status === "out_for_delivery" &&
        _jsxs(motion.div, {
          initial: { opacity: 0, y: -10 },
          animate: { opacity: 1, y: 0 },
          className:
            "relative overflow-hidden rounded-2xl border-2 border-emerald-500/40 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 p-5 text-white shadow-lg shadow-emerald-500/30",
          children: [
            _jsx(motion.div, {
              "aria-hidden": true,
              animate: { x: ["-20%", "120%"] },
              transition: { duration: 2.4, repeat: Infinity, ease: "linear" },
              className:
                "pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent",
            }),
            _jsxs("div", {
              className:
                "relative flex flex-wrap items-center justify-between gap-4",
              children: [
                _jsxs("div", {
                  className: "flex items-center gap-3",
                  children: [
                    _jsx(motion.div, {
                      animate: { x: [0, 6, 0] },
                      transition: {
                        duration: 1.4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      },
                      className:
                        "grid h-12 w-12 place-items-center rounded-full bg-white/20 backdrop-blur-xs",
                      children: _jsx(Truck, { className: "h-6 w-6" }),
                    }),
                    _jsxs("div", {
                      children: [
                        _jsx("div", {
                          className:
                            "text-[10px] font-black uppercase tracking-widest text-emerald-100",
                          children: "\uD83D\uDEB4 Your order is on the way",
                        }),
                        _jsx("div", {
                          className:
                            "font-display text-lg font-black leading-tight",
                          children: "Out for delivery \u2014 arriving soon!",
                        }),
                        _jsxs("div", {
                          className: "text-xs text-emerald-50",
                          children: [
                            "Rider is heading to ",
                            selectedOrder.shippingAddress.city,
                            " -",
                            " ",
                            selectedOrder.shippingAddress.pinCode,
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
                _jsxs("div", {
                  className:
                    "rounded-xl bg-white/15 px-3 py-2 backdrop-blur-xs text-xs",
                  children: [
                    _jsx("div", {
                      className:
                        "text-[10px] uppercase font-bold tracking-wider text-emerald-100",
                      children: "Estimated",
                    }),
                    _jsx("div", {
                      className: "font-display text-base font-black",
                      children: shipment.estimatedDeliveryDate,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      selectedOrder.status === "delivered" &&
        _jsx(motion.div, {
          initial: { opacity: 0, scale: 0.96 },
          animate: { opacity: 1, scale: 1 },
          className:
            "relative overflow-hidden rounded-2xl border-2 border-emerald-500/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 shadow-lg shadow-emerald-500/10",
          children: _jsxs("div", {
            className: "flex flex-wrap items-center justify-between gap-4",
            children: [
              _jsxs("div", {
                className: "flex items-center gap-3",
                children: [
                  _jsx(motion.div, {
                    initial: { scale: 0, rotate: -180 },
                    animate: { scale: 1, rotate: 0 },
                    transition: { type: "spring", stiffness: 200, delay: 0.1 },
                    className:
                      "grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/40",
                    children: _jsx(CheckCircle2, {
                      className: "h-7 w-7",
                      strokeWidth: 2.5,
                    }),
                  }),
                  _jsxs("div", {
                    children: [
                      _jsx("div", {
                        className:
                          "text-[10px] font-black uppercase tracking-widest text-emerald-700",
                        children: "\u2705 Order Delivered Successfully",
                      }),
                      _jsx("div", {
                        className:
                          "font-display text-xl font-black leading-tight text-emerald-900",
                        children: "Your order has been delivered!",
                      }),
                      _jsxs("div", {
                        className: "text-xs text-emerald-700",
                        children: [
                          "Delivered to ",
                          selectedOrder.shippingAddress.houseNo,
                          ",",
                          " ",
                          selectedOrder.shippingAddress.street,
                          ", ",
                          selectedOrder.shippingAddress.city,
                          " -",
                          " ",
                          selectedOrder.shippingAddress.pinCode,
                        ],
                      }),
                      selectedOrder.deliveredAt &&
                        _jsxs("div", {
                          className:
                            "mt-1 text-[11px] font-semibold text-emerald-600",
                          children: [
                            "Delivered on",
                            " ",
                            new Date(selectedOrder.deliveredAt).toLocaleString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            ),
                          ],
                        }),
                    ],
                  }),
                ],
              }),
              _jsxs("div", {
                className:
                  "rounded-xl border border-emerald-200 bg-white/80 px-3 py-2 backdrop-blur-xs text-xs",
                children: [
                  _jsx("div", {
                    className:
                      "text-[10px] uppercase font-bold tracking-wider text-emerald-700",
                    children: "Status",
                  }),
                  _jsx("div", {
                    className:
                      "font-display text-base font-black text-emerald-700",
                    children: "DELIVERED \u2713",
                  }),
                ],
              }),
            ],
          }),
        }),
      _jsxs("div", {
        className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
        children: [
          _jsxs("div", {
            className: "bk-card rounded-xl p-4",
            children: [
              _jsx("div", {
                className: "text-xs font-semibold text-bk-muted",
                children: "Courier Partner",
              }),
              _jsx("div", {
                className: "mt-1 font-bold text-bk-ink",
                children: shipment.courierName,
              }),
              _jsx("div", {
                className: "mt-1 text-[11px] text-bk-success",
                children: "Priority Surface Express",
              }),
            ],
          }),
          _jsxs("div", {
            className: "bk-card rounded-xl p-4",
            children: [
              _jsx("div", {
                className: "text-xs font-semibold text-bk-muted",
                children: "Tracking ID & AWB",
              }),
              _jsx("div", {
                className: "mt-1 font-mono font-bold text-bk-ink",
                children: shipment.trackingId,
              }),
              _jsx("div", {
                className: "mt-1 font-mono text-[11px] text-bk-muted",
                children: shipment.awbNumber,
              }),
            ],
          }),
          _jsxs("div", {
            className: "bk-card rounded-xl p-4",
            children: [
              _jsx("div", {
                className: "text-xs font-semibold text-bk-muted",
                children: "Current Verified Checkpoint",
              }),
              _jsx("div", {
                className: "mt-1 font-semibold text-bk-ink",
                children: shipment.currentLocation,
              }),
              _jsx("div", {
                className: "mt-1 text-[11px] text-bk-secondary",
                children: "On Schedule",
              }),
            ],
          }),
          _jsxs("div", {
            className: "bk-card rounded-xl p-4",
            children: [
              _jsx("div", {
                className: "text-xs font-semibold text-bk-muted",
                children: "Estimated Delivery Date",
              }),
              _jsx("div", {
                className:
                  "mt-1 font-display text-lg font-bold text-bk-success",
                children:
                  selectedOrder.status === "delivered" &&
                  selectedOrder.deliveredAt
                    ? new Date(selectedOrder.deliveredAt).toLocaleDateString(
                        "en-IN",
                        {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        },
                      )
                    : shipment.estimatedDeliveryDate,
              }),
              _jsx("div", {
                className: "mt-1 text-[11px] text-bk-muted",
                children:
                  selectedOrder.status === "delivered"
                    ? "🎉 Delivered"
                    : selectedOrder.status === "out_for_delivery"
                      ? "Arriving in minutes"
                      : shipment.daysRemaining === 0
                        ? "Arriving Today"
                        : `${shipment.daysRemaining} Day(s) Remaining`,
              }),
            ],
          }),
        ],
      }),
      _jsxs("div", {
        className: "bk-card rounded-2xl p-6",
        children: [
          _jsx("h3", {
            className: "mb-6 font-display text-lg font-bold text-bk-ink",
            children: "Delivery Journey & Milestones",
          }),
          _jsx("div", {
            className: "bk-timeline",
            children: ALL_CHECKPOINTS.map((cp, idx) => {
              const isCompleted = completedStatuses.has(cp.key);
              const eventDetail = shipment.events.find(
                (e) => e.status === cp.key,
              );
              const isLatest =
                eventDetail &&
                eventDetail === shipment.events[shipment.events.length - 1];
              return _jsxs(
                "div",
                {
                  className: "bk-timeline__step",
                  children: [
                    _jsx("div", {
                      className: `bk-timeline__node ${isCompleted ? "completed" : isLatest ? "current" : "pending"}`,
                      children: isCompleted
                        ? _jsx(CheckCircle2, { className: "h-3.5 w-3.5" })
                        : _jsx("span", {
                            className: "text-[11px] font-bold",
                            children: idx + 1,
                          }),
                    }),
                    _jsxs("div", {
                      className: `bk-timeline__content ${isLatest ? "current" : ""}`,
                      children: [
                        _jsxs("div", {
                          className: "bk-timeline__label",
                          children: [
                            _jsx("span", {
                              className: "bk-timeline__title",
                              children: cp.label,
                            }),
                            isLatest &&
                              _jsx("span", {
                                className:
                                  "rounded-full bg-bk-primary px-2 py-0.5 text-[10px] font-bold uppercase text-white animate-pulse",
                                children: "Current Status",
                              }),
                          ],
                        }),
                        eventDetail &&
                          _jsx("span", {
                            className: "bk-timeline__time",
                            children: eventDetail.timestamp,
                          }),
                        eventDetail &&
                          _jsxs("div", {
                            className: "mt-1.5",
                            children: [
                              _jsx("p", {
                                className: "bk-timeline__desc",
                                children: eventDetail.description,
                              }),
                              _jsxs("p", {
                                className: "bk-timeline__location",
                                children: [
                                  _jsx(MapPin, { className: "h-3 w-3" }),
                                  " ",
                                  eventDetail.location,
                                ],
                              }),
                            ],
                          }),
                      ],
                    }),
                  ],
                },
                cp.key,
              );
            }),
          }),
          _jsxs("div", {
            className:
              "mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-bk-border/60 pt-4 text-xs",
            children: [
              _jsxs("span", {
                className: "text-bk-muted",
                children: [
                  "Delivering to:",
                  " ",
                  _jsxs("strong", {
                    className: "text-bk-ink",
                    children: [
                      selectedOrder.shippingAddress.houseNo,
                      ", ",
                      selectedOrder.shippingAddress.street,
                      ",",
                      " ",
                      selectedOrder.shippingAddress.city,
                      " - ",
                      selectedOrder.shippingAddress.pinCode,
                    ],
                  }),
                ],
              }),
              _jsxs("a", {
                href: shipment.courierUrl,
                target: "_blank",
                rel: "noreferrer",
                className:
                  "inline-flex items-center gap-1.5 font-bold text-bk-primary hover:underline",
                children: [
                  _jsx("span", { children: "Open Carrier Tracking Page" }),
                  _jsx(ExternalLink, { className: "h-3.5 w-3.5" }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
function AddressesTab({ addresses }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddr, setEditingAddr] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [houseNo, setHouseNo] = useState("");
  const [street, setStreet] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [type, setType] = useState("home");
  const [isDefault, setIsDefault] = useState(false);
  function openAddModal() {
    setEditingAddr(null);
    setName("");
    setPhone("");
    setHouseNo("");
    setStreet("");
    setLandmark("");
    setCity("");
    setState("");
    setPinCode("");
    setType("home");
    setIsDefault(addresses.length === 0);
    setModalOpen(true);
  }
  function openEditModal(a) {
    setEditingAddr(a);
    setName(a.name);
    setPhone(a.phone);
    setHouseNo(a.houseNo);
    setStreet(a.street);
    setLandmark(a.landmark || "");
    setCity(a.city);
    setState(a.state);
    setPinCode(a.pinCode);
    setType(a.type);
    setIsDefault(a.isDefault);
    setModalOpen(true);
  }
  function handleSaveAddress(e) {
    e.preventDefault();
    if (!name || !phone || !houseNo || !street || !pinCode) {
      toast.error("Please fill in all required address fields");
      return;
    }
    if (editingAddr) {
      store.updateAddress(editingAddr.id, {
        name,
        phone,
        houseNo,
        street,
        landmark,
        city,
        state,
        pinCode,
        type,
        isDefault,
      });
      toast.success("Address updated successfully");
    } else {
      store.addAddress({
        name,
        phone,
        houseNo,
        street,
        landmark,
        city,
        state,
        pinCode,
        type,
        isDefault,
      });
      toast.success("New address added");
    }
    setModalOpen(false);
  }
  return _jsxs(motion.div, {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    className: "space-y-6",
    children: [
      _jsxs("div", {
        className:
          "flex flex-wrap items-center justify-between gap-4 rounded-xl border border-bk-border bg-bk-surface p-6 shadow-sm",
        children: [
          _jsxs("div", {
            children: [
              _jsx("h2", {
                className: "font-display text-xl font-bold text-bk-ink",
                children: "Manage Delivery Addresses",
              }),
              _jsx("p", {
                className: "text-xs text-bk-muted",
                children:
                  "Save your home, office, and frequent drop-off locations for instant checkout",
              }),
            ],
          }),
          _jsxs("button", {
            onClick: openAddModal,
            className:
              "inline-flex items-center gap-1.5 rounded-full bg-bk-primary px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-bk-primary/90 transition",
            children: [
              _jsx(Plus, { className: "h-4 w-4" }),
              " Add New Address",
            ],
          }),
        ],
      }),
      _jsxs("div", {
        className: "grid gap-4 sm:grid-cols-2",
        children: [
          addresses.length === 0 &&
            _jsxs("div", {
              className: "bk-empty-state sm:col-span-2",
              children: [
                _jsx(MapPin, {
                  className: "mx-auto h-10 w-10 text-bk-primary/40",
                }),
                _jsx("h3", {
                  className:
                    "mt-3 font-display text-base font-bold text-bk-ink",
                  children: "No saved addresses yet",
                }),
                _jsx("p", {
                  className: "mt-1 text-xs text-bk-muted",
                  children:
                    "Add your home or work address for lightning-fast checkout.",
                }),
                _jsxs("button", {
                  onClick: openAddModal,
                  className:
                    "bk-btn bk-btn-primary mt-4 rounded-2xl inline-flex px-6 py-3",
                  children: [
                    _jsx(Plus, { className: "h-4 w-4" }),
                    " Add Your First Address",
                  ],
                }),
              ],
            }),
          addresses.map((a) =>
            _jsxs(
              "div",
              {
                className: `relative overflow-hidden rounded-xl border bg-bk-surface p-5 shadow-sm transition-all duration-300 ${a.isDefault ? "border-bk-primary bg-bk-primary/5" : "border-bk-border/80"}`,
                children: [
                  _jsxs("div", {
                    className: "flex items-center justify-between",
                    children: [
                      _jsxs("div", {
                        className: "flex items-center gap-2",
                        children: [
                          _jsxs("span", {
                            className: `inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                              a.type === "home"
                                ? "bg-bk-primary/10 text-bk-primary"
                                : a.type === "work"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-bk-error/10 text-bk-error"
                            }`,
                            children: [
                              a.type === "home"
                                ? "🏠"
                                : a.type === "work"
                                  ? "🏢"
                                  : "📍",
                              " ",
                              a.type,
                            ],
                          }),
                          a.isDefault &&
                            _jsx("span", {
                              className:
                                "inline-flex items-center gap-1 rounded-full bg-bk-primary px-2.5 py-0.5 text-[10px] font-black text-white shadow-sm",
                              children: "\u2713 Default Address",
                            }),
                        ],
                      }),
                      _jsxs("div", {
                        className: "flex items-center gap-1.5",
                        children: [
                          _jsx("button", {
                            onClick: () => openEditModal(a),
                            className:
                              "grid h-8 w-8 place-items-center rounded-full transition-all duration-200 text-bk-muted hover:bg-bk-primary/10 hover:text-bk-primary",
                            title: "Edit address",
                            children: _jsx(Pencil, { className: "h-4 w-4" }),
                          }),
                          _jsx("button", {
                            onClick: () => {
                              if (confirm("Delete this address?"))
                                store.deleteAddress(a.id);
                            },
                            className:
                              "grid h-8 w-8 place-items-center rounded-full transition-all duration-200 text-bk-muted hover:bg-rose-50 hover:text-bk-error",
                            title: "Delete address",
                            children: _jsx(Trash2, { className: "h-4 w-4" }),
                          }),
                        ],
                      }),
                    ],
                  }),
                  _jsxs("div", {
                    className: "mt-3",
                    children: [
                      _jsx("div", {
                        className:
                          "font-display text-base font-bold text-bk-ink",
                        children: a.name,
                      }),
                      _jsxs("div", {
                        className:
                          "mt-0.5 inline-block rounded-lg px-2 py-0.5 font-mono text-[11px] bg-bk-surface-alt text-bk-muted",
                        children: ["\uD83D\uDCF1 ", a.phone],
                      }),
                      _jsxs("p", {
                        className:
                          "mt-2.5 text-xs leading-relaxed text-bk-muted/80",
                        children: [
                          a.houseNo,
                          ", ",
                          a.street,
                          a.landmark && `, near ${a.landmark}`,
                          _jsx("br", {}),
                          a.city,
                          ", ",
                          a.state,
                          " - ",
                          _jsx("span", {
                            className: "font-bold text-bk-primary",
                            children: a.pinCode,
                          }),
                        ],
                      }),
                      !a.isDefault &&
                        _jsx("div", {
                          className: "mt-4 border-t border-bk-border/60 pt-3",
                          children: _jsxs("button", {
                            onClick: () => store.setDefaultAddress(a.id),
                            className:
                              "inline-flex items-center gap-1.5 text-xs font-bold text-bk-primary transition-all",
                            children: [
                              "Set as Default Address ",
                              _jsx(ChevronRight, { className: "h-3.5 w-3.5" }),
                            ],
                          }),
                        }),
                    ],
                  }),
                ],
              },
              a.id,
            ),
          ),
        ],
      }),
      _jsx(Dialog, {
        open: modalOpen,
        onOpenChange: setModalOpen,
        children: _jsxs(DialogContent, {
          className: "sm:max-w-md",
          children: [
            _jsx(DialogHeader, {
              children: _jsx(DialogTitle, {
                children: editingAddr ? "Edit Address" : "Add Delivery Address",
              }),
            }),
            _jsxs("form", {
              onSubmit: handleSaveAddress,
              className: "space-y-3 pt-2",
              children: [
                _jsxs("div", {
                  className: "grid grid-cols-2 gap-3",
                  children: [
                    _jsxs("label", {
                      className: "block",
                      children: [
                        _jsx("span", {
                          className: "bk-label",
                          children: "Full Name",
                        }),
                        _jsx("input", {
                          value: name,
                          onChange: (e) => setName(e.target.value),
                          className: "bk-input",
                          required: true,
                        }),
                      ],
                    }),
                    _jsxs("label", {
                      className: "block",
                      children: [
                        _jsx("span", {
                          className: "bk-label",
                          children: "Phone Number",
                        }),
                        _jsx("input", {
                          value: phone,
                          onChange: (e) => setPhone(e.target.value),
                          className: "bk-input",
                          required: true,
                        }),
                      ],
                    }),
                  ],
                }),
                _jsxs("label", {
                  className: "block",
                  children: [
                    _jsx("span", {
                      className: "bk-label",
                      children: "Flat / House No / Building Name",
                    }),
                    _jsx("input", {
                      value: houseNo,
                      onChange: (e) => setHouseNo(e.target.value),
                      className: "bk-input",
                      required: true,
                    }),
                  ],
                }),
                _jsxs("label", {
                  className: "block",
                  children: [
                    _jsx("span", {
                      className: "bk-label",
                      children: "Road / Street / Area / Colony",
                    }),
                    _jsx("input", {
                      value: street,
                      onChange: (e) => setStreet(e.target.value),
                      className: "bk-input",
                      required: true,
                    }),
                  ],
                }),
                _jsxs("div", {
                  className: "grid grid-cols-3 gap-2",
                  children: [
                    _jsxs("label", {
                      className: "block",
                      children: [
                        _jsx("span", {
                          className: "bk-label",
                          children: "PIN Code",
                        }),
                        _jsx("input", {
                          value: pinCode,
                          onChange: (e) => setPinCode(e.target.value),
                          className: "bk-input",
                          required: true,
                        }),
                      ],
                    }),
                    _jsxs("label", {
                      className: "block",
                      children: [
                        _jsx("span", {
                          className: "bk-label",
                          children: "City",
                        }),
                        _jsx("input", {
                          value: city,
                          onChange: (e) => setCity(e.target.value),
                          className: "bk-input",
                          required: true,
                        }),
                      ],
                    }),
                    _jsxs("label", {
                      className: "block",
                      children: [
                        _jsx("span", {
                          className: "bk-label",
                          children: "State",
                        }),
                        _jsx("input", {
                          value: state,
                          onChange: (e) => setState(e.target.value),
                          className: "bk-input",
                          required: true,
                        }),
                      ],
                    }),
                  ],
                }),
                _jsxs("label", {
                  className: "block",
                  children: [
                    _jsx("span", {
                      className: "bk-label",
                      children: "Landmark (Optional)",
                    }),
                    _jsx("input", {
                      value: landmark,
                      onChange: (e) => setLandmark(e.target.value),
                      placeholder: "e.g. Near Metro Station",
                      className: "bk-input",
                    }),
                  ],
                }),
                _jsxs("div", {
                  className: "flex items-center gap-4 pt-1",
                  children: [
                    _jsx("span", {
                      className: "text-xs font-semibold text-bk-ink",
                      children: "Type:",
                    }),
                    ["home", "work", "other"].map((t) =>
                      _jsxs(
                        "label",
                        {
                          className:
                            "flex items-center gap-1.5 text-xs capitalize cursor-pointer",
                          children: [
                            _jsx("input", {
                              type: "radio",
                              name: "addrType",
                              checked: type === t,
                              onChange: () => setType(t),
                              className: "accent-bk-primary",
                            }),
                            t,
                          ],
                        },
                        t,
                      ),
                    ),
                  ],
                }),
                _jsxs("label", {
                  className:
                    "flex items-center gap-2 pt-1 text-xs cursor-pointer",
                  children: [
                    _jsx("input", {
                      type: "checkbox",
                      checked: isDefault,
                      onChange: (e) => setIsDefault(e.target.checked),
                      className: "accent-bk-primary",
                    }),
                    _jsx("span", {
                      children: "Set as default delivery address",
                    }),
                  ],
                }),
                _jsxs(DialogFooter, {
                  className: "pt-2",
                  children: [
                    _jsx(Button, {
                      type: "button",
                      variant: "outline",
                      size: "sm",
                      onClick: () => setModalOpen(false),
                      children: "Cancel",
                    }),
                    _jsx(Button, {
                      type: "submit",
                      size: "sm",
                      className: "bg-bk-primary text-white font-bold",
                      children: "Save Address",
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      }),
    ],
  });
}
function WishlistTab({ wishlist }) {
  const {
    data: products = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["products", "wishlist"],
    queryFn: () => listProducts({ data: {} }),
    enabled: wishlist.length > 0,
  });
  const items = products.filter(
    (product) =>
      wishlist.includes(product.id) || wishlist.includes(product.slug),
  );
  return _jsxs(motion.div, {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    className: "space-y-6",
    children: [
      _jsxs("div", {
        className: "bk-card rounded-2xl p-6",
        children: [
          _jsxs("h2", {
            className: "font-display text-xl font-bold text-bk-ink",
            children: ["My Wishlist (", wishlist.length, ")"],
          }),
          _jsx("p", {
            className: "text-xs text-bk-muted",
            children:
              "Save favorite grocery and lifestyle items to buy anytime",
          }),
        ],
      }),
      isLoading
        ? _jsx("div", {
            className: "bk-empty-state",
            role: "status",
            children: "Loading your saved products...",
          })
        : isError
          ? _jsxs("div", {
              className: "bk-empty-state",
              role: "alert",
              children: [
                _jsx(AlertCircle, {
                  className: "mx-auto h-10 w-10 text-bk-error",
                }),
                _jsx("h3", {
                  className:
                    "mt-3 font-display text-base font-bold text-bk-ink",
                  children: "Could not load your wishlist",
                }),
                _jsx("p", {
                  className: "text-xs text-bk-muted",
                  children:
                    error instanceof Error
                      ? error.message
                      : "Please try again later.",
                }),
              ],
            })
          : wishlist.length === 0
            ? _jsxs("div", {
                className: "bk-empty-state",
                children: [
                  _jsx(Heart, {
                    className: "mx-auto h-12 w-12 text-bk-muted/40",
                  }),
                  _jsx("h3", {
                    className:
                      "mt-3 font-display text-base font-bold text-bk-ink",
                    children: "Your wishlist is empty",
                  }),
                  _jsx("p", {
                    className: "text-xs text-bk-muted",
                    children:
                      "Explore farm-fresh groceries and save your favorites",
                  }),
                  _jsx(Link, {
                    to: "/shop",
                    className:
                      "mt-4 inline-flex items-center gap-1.5 rounded-full bg-bk-primary px-5 py-2 text-xs font-bold text-white shadow-sm",
                    children: "Explore Shop",
                  }),
                ],
              })
            : items.length === 0
              ? _jsxs("div", {
                  className: "bk-empty-state",
                  children: [
                    _jsx(AlertCircle, {
                      className: "mx-auto h-10 w-10 text-bk-muted/40",
                    }),
                    _jsx("h3", {
                      className:
                        "mt-3 font-display text-base font-bold text-bk-ink",
                      children: "Saved products are unavailable",
                    }),
                    _jsx("p", {
                      className: "text-xs text-bk-muted",
                      children:
                        "These items are no longer in the catalog. Explore the shop to find alternatives.",
                    }),
                    _jsx(Link, {
                      to: "/shop",
                      className:
                        "mt-4 inline-flex items-center gap-1.5 rounded-full bg-bk-primary px-5 py-2 text-xs font-bold text-white shadow-sm",
                      children: "Explore Shop",
                    }),
                  ],
                })
              : _jsx("div", {
                  className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
                  children: items.map((item) =>
                    _jsxs(
                      "div",
                      {
                        className:
                          "group relative flex flex-col overflow-hidden rounded-xl border border-bk-border bg-bk-surface p-4 shadow-sm transition hover:shadow-md",
                        children: [
                          _jsxs("div", {
                            className:
                              "relative aspect-square overflow-hidden rounded-xl bg-bk-surface-alt",
                            children: [
                              _jsx("img", {
                                src: item.images[0] ?? "",
                                alt: item.name,
                                className:
                                  "h-full w-full object-cover transition duration-500 group-hover:scale-105",
                              }),
                              _jsx("button", {
                                onClick: () => {
                                  store.toggleWishlist(
                                    wishlist.includes(item.id)
                                      ? item.id
                                      : item.slug,
                                  );
                                  toast.info("Removed from wishlist");
                                },
                                className:
                                  "absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-rose-500 shadow-sm backdrop-blur-xs transition hover:scale-110",
                                children: _jsx(Heart, {
                                  className: "h-4 w-4 fill-rose-500",
                                }),
                              }),
                            ],
                          }),
                          _jsxs("div", {
                            className: "mt-3 flex-1",
                            children: [
                              _jsxs("div", {
                                className:
                                  "flex items-center gap-1 text-xs text-bk-muted",
                                children: [
                                  _jsx(Star, {
                                    className:
                                      "h-3.5 w-3.5 fill-amber-400 text-amber-400",
                                  }),
                                  _jsx("span", {
                                    className: "font-bold text-bk-ink",
                                    children: item.rating,
                                  }),
                                ],
                              }),
                              _jsx("h4", {
                                className:
                                  "mt-1 font-semibold text-bk-ink line-clamp-1",
                                children: item.name,
                              }),
                              _jsx("p", {
                                className: "text-xs text-bk-muted",
                                children: item.unit,
                              }),
                              _jsxs("div", {
                                className:
                                  "mt-2 font-display text-lg font-bold text-bk-ink",
                                children: ["\u20B9", item.price],
                              }),
                            ],
                          }),
                          _jsxs("button", {
                            onClick: () => {
                              cart.add({
                                id: item.id,
                                name: item.name,
                                slug: item.slug,
                                price: item.price,
                                image: item.images[0] ?? "",
                                unit: item.unit,
                              });
                              toast.success("Moved to cart");
                            },
                            className:
                              "mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-bk-primary py-2 text-xs font-bold text-white shadow-xs hover:opacity-95",
                            children: [
                              _jsx(ShoppingBag, { className: "h-3.5 w-3.5" }),
                              " Move to Cart",
                            ],
                          }),
                        ],
                      },
                      item.id,
                    ),
                  ),
                }),
    ],
  });
}
function PaymentsTab({ orders }) {
  return _jsxs(motion.div, {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    className: "space-y-6",
    children: [
      _jsxs("div", {
        className: "bk-card rounded-2xl p-6",
        children: [
          _jsx("h2", {
            className: "font-display text-xl font-bold text-bk-ink",
            children: "Payments & Transactions",
          }),
          _jsx("p", {
            className: "text-xs text-bk-muted",
            children:
              "Detailed history of online Razorpay and Cash on Delivery transactions",
          }),
        ],
      }),
      _jsx("div", {
        className: "bk-card rounded-2xl overflow-hidden shadow-sm",
        children: _jsx("div", {
          className: "overflow-x-auto",
          children: _jsxs("table", {
            className: "w-full text-left text-xs",
            children: [
              _jsx("thead", {
                className:
                  "border-b border-bk-border bg-bk-surface-alt font-semibold text-bk-muted",
                children: _jsxs("tr", {
                  children: [
                    _jsx("th", {
                      className: "p-4",
                      children: "Transaction ID",
                    }),
                    _jsx("th", { className: "p-4", children: "Order ID" }),
                    _jsx("th", { className: "p-4", children: "Method" }),
                    _jsx("th", { className: "p-4", children: "Amount" }),
                    _jsx("th", { className: "p-4", children: "Date & Time" }),
                    _jsx("th", { className: "p-4", children: "Status" }),
                  ],
                }),
              }),
              _jsx("tbody", {
                className: "divide-y divide-bk-border/60",
                children: orders.map((o) =>
                  _jsxs(
                    "tr",
                    {
                      className: "hover:bg-bk-surface-alt/50",
                      children: [
                        _jsx("td", {
                          className: "p-4 font-mono font-bold text-bk-ink",
                          children: o.transactionId || `TXN-${o.id}`,
                        }),
                        _jsxs("td", {
                          className: "p-4 font-mono text-bk-muted",
                          children: ["#", o.id],
                        }),
                        _jsx("td", {
                          className:
                            "p-4 font-semibold uppercase text-bk-muted",
                          children: o.paymentMethod,
                        }),
                        _jsxs("td", {
                          className: "p-4 font-display font-bold text-bk-ink",
                          children: [
                            "\u20B9",
                            Math.round(o.total).toLocaleString("en-IN"),
                          ],
                        }),
                        _jsx("td", {
                          className: "p-4 text-bk-muted",
                          children: new Date(o.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            },
                          ),
                        }),
                        _jsx("td", {
                          className: "p-4",
                          children: _jsx("span", {
                            className: `rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                              o.paymentStatus === "paid"
                                ? "bg-bk-success/10 text-bk-success"
                                : o.paymentStatus === "refunded"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-bk-secondary/10 text-bk-secondary"
                            }`,
                            children: o.paymentStatus,
                          }),
                        }),
                      ],
                    },
                    o.id,
                  ),
                ),
              }),
            ],
          }),
        }),
      }),
    ],
  });
}
function ReturnsTab({ orders, selectedOrderId }) {
  const [returnOrderId, setReturnOrderId] = useState(
    selectedOrderId || orders[0]?.id || "",
  );
  const [reason, setReason] = useState("Damaged product received");
  const [comments, setComments] = useState("");
  const returnOrders = orders.filter(
    (o) => o.returnRequest || o.status === "returned",
  );
  function submitReturn(e) {
    e.preventDefault();
    if (!returnOrderId) {
      toast.error("Please select an eligible delivered order");
      return;
    }
    const success = store.requestReturn(returnOrderId, reason, comments);
    if (success) {
      toast.success("Return request submitted for verification!");
      setComments("");
    } else {
      toast.error("Order is not eligible for return");
    }
  }
  const eligibleOrders = orders.filter((o) => o.canReturn && !o.returnRequest);
  return _jsxs(motion.div, {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    className: "space-y-6",
    children: [
      _jsxs("div", {
        className: "bk-card rounded-2xl p-6",
        children: [
          _jsx("h2", {
            className: "font-display text-xl font-bold text-bk-ink",
            children: "Returns & Refund Requests",
          }),
          _jsx("p", {
            className: "text-xs text-bk-muted",
            children:
              "Basketo Quality Guarantee: Returns accepted within 48 hours of delivery with instant refund",
          }),
        ],
      }),
      eligibleOrders.length > 0 &&
        _jsxs("div", {
          className: "bk-card rounded-2xl p-6",
          children: [
            _jsx("h3", {
              className: "font-display text-base font-bold text-bk-ink",
              children: "Request Return / Exchange",
            }),
            _jsxs("form", {
              onSubmit: submitReturn,
              className: "mt-4 space-y-4",
              children: [
                _jsxs("div", {
                  children: [
                    _jsx("label", {
                      className: "bk-label",
                      children: "Select Order",
                    }),
                    _jsx("select", {
                      value: returnOrderId,
                      onChange: (e) => setReturnOrderId(e.target.value),
                      className: "bk-input h-10",
                      children: eligibleOrders.map((o) =>
                        _jsxs(
                          "option",
                          {
                            value: o.id,
                            children: [
                              "Order #",
                              o.id,
                              " \u2022 Total: \u20B9",
                              o.total,
                              " (",
                              o.items[0]?.name,
                              ")",
                            ],
                          },
                          o.id,
                        ),
                      ),
                    }),
                  ],
                }),
                _jsxs("div", {
                  children: [
                    _jsx("label", {
                      className: "bk-label",
                      children: "Return Reason",
                    }),
                    _jsxs("select", {
                      value: reason,
                      onChange: (e) => setReason(e.target.value),
                      className: "bk-input h-10",
                      children: [
                        _jsx("option", {
                          value: "Damaged product received",
                          children: "Damaged product or broken seal",
                        }),
                        _jsx("option", {
                          value: "Expired or poor freshness",
                          children: "Expired or poor freshness / quality",
                        }),
                        _jsx("option", {
                          value: "Wrong product received",
                          children: "Wrong product received",
                        }),
                        _jsx("option", {
                          value: "Missing items in packet",
                          children: "Missing items in packet",
                        }),
                      ],
                    }),
                  ],
                }),
                _jsxs("div", {
                  children: [
                    _jsx("label", {
                      className: "bk-label",
                      children: "Comments / Evidence",
                    }),
                    _jsx("textarea", {
                      value: comments,
                      onChange: (e) => setComments(e.target.value),
                      placeholder:
                        "Describe the issue with the delivered produce...",
                      className: "bk-input h-24 p-3",
                    }),
                  ],
                }),
                _jsx(Button, {
                  type: "submit",
                  size: "sm",
                  className: "bg-bk-primary text-white font-bold",
                  children: "Submit Return Request",
                }),
              ],
            }),
          ],
        }),
      _jsxs("div", {
        className: "bk-card rounded-2xl p-6",
        children: [
          _jsx("h3", {
            className: "font-display text-base font-bold text-bk-ink",
            children: "Return Status & History",
          }),
          returnOrders.length === 0
            ? _jsx("p", {
                className: "mt-2 text-xs text-bk-muted",
                children: "No returns requested yet.",
              })
            : _jsx("div", {
                className: "mt-4 divide-y divide-bk-border/60",
                children: returnOrders.map((o) =>
                  _jsxs(
                    "div",
                    {
                      className: "py-4 first:pt-0 last:pb-0",
                      children: [
                        _jsxs("div", {
                          className:
                            "flex flex-wrap items-center justify-between gap-2",
                          children: [
                            _jsxs("div", {
                              className:
                                "font-mono text-xs font-bold text-bk-ink",
                              children: ["Order #", o.id],
                            }),
                            _jsx("span", {
                              className:
                                "rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 uppercase",
                              children: o.returnRequest?.status || o.status,
                            }),
                          ],
                        }),
                        _jsxs("div", {
                          className: "mt-1 text-xs text-bk-muted",
                          children: [
                            "Reason: ",
                            _jsx("strong", {
                              className: "text-bk-ink",
                              children: o.returnRequest?.reason,
                            }),
                            o.returnRequest?.comments &&
                              ` — "${o.returnRequest.comments}"`,
                          ],
                        }),
                        _jsxs("div", {
                          className: "mt-1 text-[11px] text-bk-muted",
                          children: [
                            "Requested on",
                            " ",
                            new Date(
                              o.returnRequest?.requestedAt || o.createdAt,
                            ).toLocaleDateString("en-IN"),
                            "\u2022 Refund Amount: \u20B9",
                            o.total,
                          ],
                        }),
                      ],
                    },
                    o.id,
                  ),
                ),
              }),
        ],
      }),
    ],
  });
}
function ReviewsTab({ orders }) {
  const [rating, setRating] = useState(5);
  const [headline, setHeadline] = useState("");
  const [comment, setComment] = useState("");
  const reviews = store.reviews;
  const purchasedProducts = orders.flatMap((o) => o.items);
  function handleAddReview(e) {
    e.preventDefault();
    if (!comment) return;
    store.addReview({
      productId: purchasedProducts[0]?.productId || "1",
      rating,
      headline: headline || "Great Fresh Produce",
      comment,
    });
    toast.success("Review submitted! Thank you for rating Basketo.");
    setHeadline("");
    setComment("");
  }
  return _jsxs(motion.div, {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    className: "space-y-6",
    children: [
      _jsxs("div", {
        className: "bk-card rounded-2xl p-6",
        children: [
          _jsx("h2", {
            className: "font-display text-xl font-bold text-bk-ink",
            children: "My Reviews & Customer Ratings",
          }),
          _jsx("p", {
            className: "text-xs text-bk-muted",
            children:
              "Rate your purchased farm produce and share feedback with the community",
          }),
        ],
      }),
      _jsxs("div", {
        className: "bk-card rounded-2xl p-6",
        children: [
          _jsx("h3", {
            className: "font-display text-base font-bold text-bk-ink",
            children: "Write a Verified Buyer Review",
          }),
          _jsxs("form", {
            onSubmit: handleAddReview,
            className: "mt-4 space-y-4",
            children: [
              _jsxs("div", {
                children: [
                  _jsx("label", {
                    className: "bk-label",
                    children: "Select Rating",
                  }),
                  _jsxs("div", {
                    className: "mt-1 flex items-center gap-1.5",
                    children: [
                      [1, 2, 3, 4, 5].map((star) =>
                        _jsx(
                          "button",
                          {
                            type: "button",
                            onClick: () => setRating(star),
                            className:
                              "rounded-md p-1 transition hover:scale-120",
                            children: _jsx(Star, {
                              className: `h-6 w-6 ${star <= rating ? "fill-amber-400 text-amber-400" : "text-bk-muted/30"}`,
                            }),
                          },
                          star,
                        ),
                      ),
                      _jsxs("span", {
                        className: "ml-2 text-xs font-bold text-bk-ink",
                        children: [rating, " out of 5 stars"],
                      }),
                    ],
                  }),
                ],
              }),
              _jsxs("div", {
                children: [
                  _jsx("label", {
                    className: "bk-label",
                    children: "Review Headline",
                  }),
                  _jsx("input", {
                    value: headline,
                    onChange: (e) => setHeadline(e.target.value),
                    placeholder: "e.g. Incredibly sweet and juicy apples!",
                    className: "bk-input h-9",
                  }),
                ],
              }),
              _jsxs("div", {
                children: [
                  _jsx("label", {
                    className: "bk-label",
                    children: "Detailed Review",
                  }),
                  _jsx("textarea", {
                    value: comment,
                    onChange: (e) => setComment(e.target.value),
                    placeholder:
                      "What did you like or dislike? How was the packaging & delivery speed?",
                    className: "bk-input h-24 p-3",
                    required: true,
                  }),
                ],
              }),
              _jsx(Button, {
                type: "submit",
                size: "sm",
                className: "bg-bk-primary text-white font-bold",
                children: "Post Customer Review",
              }),
            ],
          }),
        ],
      }),
      _jsxs("div", {
        className: "bk-card rounded-2xl p-6",
        children: [
          _jsxs("h3", {
            className: "font-display text-base font-bold text-bk-ink",
            children: ["My Submitted Reviews (", reviews.length, ")"],
          }),
          reviews.length === 0
            ? _jsx("p", {
                className: "mt-2 text-xs text-bk-muted",
                children: "No reviews submitted yet.",
              })
            : _jsx("div", {
                className: "mt-4 space-y-4",
                children: reviews.map((r) =>
                  _jsxs(
                    "div",
                    {
                      className:
                        "rounded-xl border border-bk-border/60 bg-bk-surface-alt p-4",
                      children: [
                        _jsxs("div", {
                          className: "flex items-center gap-2",
                          children: [
                            _jsx("div", {
                              className: "flex text-amber-400",
                              children: [...Array(r.rating)].map((_, i) =>
                                _jsx(
                                  Star,
                                  { className: "h-4 w-4 fill-amber-400" },
                                  i,
                                ),
                              ),
                            }),
                            _jsx("span", {
                              className: "font-bold text-bk-ink text-sm",
                              children: r.headline,
                            }),
                          ],
                        }),
                        _jsx("p", {
                          className: "mt-2 text-xs text-bk-muted",
                          children: r.comment,
                        }),
                        _jsxs("div", {
                          className:
                            "mt-2 flex items-center gap-2 text-[11px] text-bk-success",
                          children: [
                            _jsx(ShieldCheck, { className: "h-3.5 w-3.5" }),
                            _jsxs("span", {
                              children: [
                                "Verified Purchase \u2022 ",
                                new Date(r.createdAt).toLocaleDateString(
                                  "en-IN",
                                ),
                              ],
                            }),
                          ],
                        }),
                      ],
                    },
                    r.id,
                  ),
                ),
              }),
        ],
      }),
    ],
  });
}
function NotificationsTab({ notifications }) {
  return _jsxs(motion.div, {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    className: "space-y-6",
    children: [
      _jsxs("div", {
        className:
          "flex items-center justify-between rounded-xl border border-bk-border bg-bk-surface p-6 shadow-sm",
        children: [
          _jsxs("div", {
            children: [
              _jsx("h2", {
                className: "font-display text-xl font-bold text-bk-ink",
                children: "Notification Center",
              }),
              _jsx("p", {
                className: "text-xs text-bk-muted",
                children:
                  "Real-time alerts regarding your orders, dispatch updates and rewards",
              }),
            ],
          }),
          _jsx("button", {
            onClick: () => store.markAllNotificationsRead(),
            className: "text-xs font-bold text-bk-primary hover:underline",
            children: "Mark all as read",
          }),
        ],
      }),
      _jsx("div", {
        className:
          "rounded-xl border border-bk-border bg-bk-surface divide-y divide-bk-border/60 overflow-hidden shadow-sm",
        children:
          notifications.length === 0
            ? _jsx("div", {
                className: "p-8 text-center text-xs text-bk-muted",
                children: "No notifications at the moment.",
              })
            : notifications.map((n) =>
                _jsxs(
                  "div",
                  {
                    onClick: () => store.markNotificationRead(n.id),
                    className: `flex items-start gap-4 p-5 cursor-pointer transition ${n.read ? "bg-bk-surface" : "bg-bk-primary/5 font-medium"}`,
                    children: [
                      _jsx("div", {
                        className: `grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                          n.type === "shipment"
                            ? "bg-blue-100 text-blue-600"
                            : n.type === "order"
                              ? "bg-bk-success/10 text-bk-success"
                              : "bg-amber-100 text-amber-600"
                        }`,
                        children: _jsx(Bell, { className: "h-4 w-4" }),
                      }),
                      _jsxs("div", {
                        className: "flex-1",
                        children: [
                          _jsxs("div", {
                            className: "flex items-center justify-between",
                            children: [
                              _jsx("h4", {
                                className: "text-sm font-bold text-bk-ink",
                                children: n.title,
                              }),
                              _jsx("span", {
                                className: "text-[11px] text-bk-muted",
                                children: new Date(
                                  n.createdAt,
                                ).toLocaleTimeString("en-IN", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }),
                              }),
                            ],
                          }),
                          _jsx("p", {
                            className:
                              "mt-1 text-xs text-bk-muted leading-relaxed",
                            children: n.message,
                          }),
                        ],
                      }),
                    ],
                  },
                  n.id,
                ),
              ),
      }),
    ],
  });
}
function ProfileTab({ user }) {
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  function handleSaveProfile(e) {
    e.preventDefault();
    store.updateProfile(name, phone);
    toast.success("Profile updated successfully!");
  }
  function handleChangePassword(e) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    toast.success("Password updated securely!");
    setNewPassword("");
    setConfirmPassword("");
  }
  return _jsxs(motion.div, {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    className: "space-y-6",
    children: [
      _jsxs("div", {
        className: "bk-card rounded-2xl p-6",
        children: [
          _jsx("h2", {
            className: "font-display text-xl font-bold text-bk-ink",
            children: "Personal Information",
          }),
          _jsx("p", {
            className: "text-xs text-bk-muted",
            children:
              "Manage your identity, phone number, and security credentials",
          }),
          _jsxs("form", {
            onSubmit: handleSaveProfile,
            className: "mt-6 max-w-lg space-y-4",
            children: [
              _jsxs("label", {
                className: "block",
                children: [
                  _jsx("span", {
                    className: "bk-label",
                    children: "Full Name",
                  }),
                  _jsx("input", {
                    value: name,
                    onChange: (e) => setName(e.target.value),
                    className: "bk-input",
                    required: true,
                  }),
                ],
              }),
              _jsxs("label", {
                className: "block",
                children: [
                  _jsx("span", {
                    className: "bk-label",
                    children: "Email Address (Verified)",
                  }),
                  _jsx("input", {
                    value: user?.email || "",
                    disabled: true,
                    className: "bk-input bg-bk-surface-alt/50 text-bk-muted",
                  }),
                ],
              }),
              _jsxs("label", {
                className: "block",
                children: [
                  _jsx("span", {
                    className: "bk-label",
                    children: "Phone Number",
                  }),
                  _jsx("input", {
                    value: phone,
                    onChange: (e) => setPhone(e.target.value),
                    className: "bk-input",
                    required: true,
                  }),
                ],
              }),
              _jsx(Button, {
                type: "submit",
                size: "sm",
                className: "bg-bk-primary text-white font-bold",
                children: "Save Profile Changes",
              }),
            ],
          }),
        ],
      }),
      _jsxs("div", {
        className: "bk-card rounded-2xl p-6",
        children: [
          _jsx("h3", {
            className: "font-display text-base font-bold text-bk-ink",
            children: "Change Password",
          }),
          _jsx("p", {
            className: "text-xs text-bk-muted",
            children: "Ensure your account uses a strong password",
          }),
          _jsxs("form", {
            onSubmit: handleChangePassword,
            className: "mt-4 max-w-lg space-y-4",
            children: [
              _jsxs("label", {
                className: "block",
                children: [
                  _jsx("span", {
                    className: "bk-label",
                    children: "New Password",
                  }),
                  _jsx("input", {
                    type: "password",
                    value: newPassword,
                    onChange: (e) => setNewPassword(e.target.value),
                    className: "bk-input",
                  }),
                ],
              }),
              _jsxs("label", {
                className: "block",
                children: [
                  _jsx("span", {
                    className: "bk-label",
                    children: "Confirm New Password",
                  }),
                  _jsx("input", {
                    type: "password",
                    value: confirmPassword,
                    onChange: (e) => setConfirmPassword(e.target.value),
                    className: "bk-input",
                  }),
                ],
              }),
              _jsx(Button, {
                type: "submit",
                size: "sm",
                variant: "outline",
                className: "font-bold border-bk-border",
                children: "Update Password",
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
