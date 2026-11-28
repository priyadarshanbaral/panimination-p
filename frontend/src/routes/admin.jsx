import {
  jsx as _jsx,
  jsxs as _jsxs,
  Fragment as _Fragment,
} from "react/jsx-runtime";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ShoppingCart,
  Users,
  DollarSign,
  Plus,
  Truck,
  RotateCcw,
  Tag,
  Shield,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Chatbot } from "@/components/admin/Chatbot";
import { store } from "@/lib/flipkart-store";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Portal — Basketo Operations" }] }),
  component: AdminPage,
});
function AdminPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [selectedOrderForDispatch, setSelectedOrderForDispatch] =
    useState(null);
  const [newStatus, setNewStatus] = useState("shipped");
  const [newLocation, setNewLocation] = useState(
    "Khandagiri Sorting Hub, Bhubaneswar",
  );
  const [newDescription, setNewDescription] = useState(
    "Package scanned and departed facility",
  );
  const [riderName, setRiderName] = useState("");
  const [riderPhone, setRiderPhone] = useState("");
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [discountVal, setDiscountVal] = useState(50);
  const [minOrder, setMinOrder] = useState(499);
  const [couponType, setCouponType] = useState("flat");
  const [orderSearch, setOrderSearch] = useState("");
  // Live business analytics fetched from MongoDB aggregates
  const [analytics, setAnalytics] = useState(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/admin-analytics")
      .then((r) => r.json())
      .then((d) => {
        if (alive && d.ok) setAnalytics(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  // Subscribe to live store
  useSyncExternalStore(
    (cb) => store.subscribe(cb),
    () => store.snapshotVersion,
  );
  const currentUser = store.currentUser;
  // All customer orders across every user (admin global view).
  const [allOrders, setAllOrders] = useState([]);
  const [loadingAllOrders, setLoadingAllOrders] = useState(false);
  useEffect(() => {
    let alive = true;
    async function load() {
      setLoadingAllOrders(true);
      try {
        const fetched = await store.fetchAllOrders();
        if (alive) setAllOrders(fetched);
      } finally {
        if (alive) setLoadingAllOrders(false);
      }
    }
    load();
    return () => {
      alive = false;
    };
  }, []);
  // --- ADMIN-ONLY GUARD ---
  if (!currentUser || currentUser.role !== "admin") {
    return _jsx("div", {
      className:
        "grid min-h-screen place-items-center bg-linear-to-br from-rose-50 via-background to-background px-4 dark:from-rose-950/20",
      children: _jsxs("div", {
        className:
          "w-full max-w-md rounded-3xl border border-rose-500/20 bg-card p-10 text-center shadow-xl shadow-rose-500/10",
        children: [
          _jsx("div", {
            className:
              "mx-auto grid h-16 w-16 place-items-center rounded-full bg-rose-500/10",
            children: _jsx(Shield, { className: "h-8 w-8 text-rose-500" }),
          }),
          _jsx("h1", {
            className:
              "mt-5 font-display text-2xl font-black tracking-tight text-foreground",
            children: "Access Restricted",
          }),
          _jsx("p", {
            className: "mt-2 text-sm leading-relaxed text-muted-foreground",
            children:
              "This area is reserved for authorised Basketo administrators only. If you believe this is a mistake, please contact support.",
          }),
          _jsxs("div", {
            className: "mt-7 flex flex-col gap-2.5",
            children: [
              _jsx("button", {
                onClick: () => navigate({ to: "/" }),
                className:
                  "rounded-full bg-linear-to-r from-emerald-600 to-emerald-500 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-500/30 transition hover:scale-[1.02] active:scale-95",
                children: "\u2190 Back to Home",
              }),
              _jsx("button", {
                onClick: () => navigate({ to: "/auth" }),
                className:
                  "rounded-full border border-border bg-card px-6 py-2.5 text-sm font-semibold text-muted-foreground transition hover:bg-muted",
                children: "Sign in as Admin",
              }),
            ],
          }),
        ],
      }),
    });
  }
  const orders = loadingAllOrders
    ? store.orders
    : allOrders.length
      ? allOrders
      : store.orders;
  const coupons = store.coupons;
  // Key metrics
  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((s, o) => s + o.total, 0);
  const totalOrders = orders.length;
  const deliveredCount = orders.filter((o) => o.status === "delivered").length;
  const pendingCount = orders.filter(
    (o) =>
      o.status !== "delivered" &&
      o.status !== "cancelled" &&
      o.status !== "returned",
  ).length;
  const returnsCount = orders.filter((o) => o.returnRequest).length;
  async function handleDispatchEvent(e) {
    e.preventDefault();
    if (!selectedOrderForDispatch) return;
    // Build a rich description that includes rider info when present.
    let description = newDescription;
    if (newStatus === "out_for_delivery") {
      if (riderName)
        description += ` • Rider: ${riderName}${riderPhone ? ` (${riderPhone})` : ""}`;
    }
    const result = await store.adminUpdateOrderStatus({
      orderId: selectedOrderForDispatch.id,
      status: newStatus,
      location: newLocation,
      description,
      riderName,
      riderPhone,
    });
    if (!result.ok) {
      toast.error(result.error || "Failed to update order status");
      return;
    }
    if (newStatus === "out_for_delivery") {
      toast.success(
        `🚚 Order #${selectedOrderForDispatch.id} is now OUT FOR DELIVERY. Customer tracking updated.`,
      );
    } else {
      toast.success(
        `Shipment milestone dispatched for Order #${selectedOrderForDispatch.id}!`,
      );
    }
    setDispatchModalOpen(false);
    setRiderName("");
    setRiderPhone("");
  }
  function openDispatchModal(order, presetStatus) {
    setSelectedOrderForDispatch(order);
    setNewStatus(presetStatus);
    setNewLocation(
      presetStatus === "delivered"
        ? `${order.shippingAddress.city} ${order.shippingAddress.pinCode}`
        : presetStatus === "out_for_delivery"
          ? `${order.shippingAddress.city} Delivery Route`
          : "Khandagiri Sorting Hub, Bhubaneswar",
    );
    setNewDescription(
      presetStatus === "delivered"
        ? "Package handed over to customer. OTP verified."
        : presetStatus === "out_for_delivery"
          ? "Delivery executive en route with your package."
          : "Package scanned and departed facility",
    );
    setRiderName("Suresh K");
    setRiderPhone("+91 98450 11223");
    setDispatchModalOpen(true);
  }
  function handleAddCoupon(e) {
    e.preventDefault();
    if (!newCode) return;
    store.coupons.push({
      id: `coup-${Date.now()}`,
      code: newCode.toUpperCase(),
      discountType: couponType,
      discountValue: discountVal,
      minOrder,
      expiryDate: "2026-12-31",
      description: `${couponType === "flat" ? `₹${discountVal}` : `${discountVal}%`} OFF on orders above ₹${minOrder}`,
    });
    store.notify();
    store.persist();
    toast.success(`Coupon ${newCode.toUpperCase()} created!`);
    setNewCode("");
    setCouponModalOpen(false);
  }
  return _jsxs("div", {
    className: "bk-admin-dashboard min-h-screen bg-muted/20 text-foreground",
    children: [
      _jsx(Navbar, {}),
      _jsxs("main", {
        className: "mx-auto max-w-7xl px-4 py-8 sm:px-6",
        children: [
          _jsxs("div", {
            className:
              "mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border/80 bg-card p-6 shadow-xs",
            children: [
              _jsxs("div", {
                children: [
                  _jsxs("div", {
                    className: "flex items-center gap-2",
                    children: [
                      _jsx("span", {
                        className:
                          "rounded-full bg-emerald-500/15 p-1 text-emerald-600",
                        children: _jsx(Shield, { className: "h-5 w-5" }),
                      }),
                      _jsx("h1", {
                        className:
                          "font-display text-2xl font-black tracking-tight text-foreground sm:text-3xl",
                        children: "Store Operations & Logistics Center",
                      }),
                    ],
                  }),
                  _jsx("p", {
                    className: "mt-1 text-xs text-muted-foreground",
                    children:
                      "Shiprocket courier dispatcher, order fulfillment, return approvals & inventory management",
                  }),
                ],
              }),
              _jsx("div", {
                className: "flex items-center gap-2",
                children: _jsx("button", {
                  onClick: () => {
                    store.setCurrentUser(null);
                    toast.info("Signed out from admin session");
                  },
                  className:
                    "rounded-full border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 shadow-xs transition hover:bg-rose-100",
                  children: "Sign Out",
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
                "Admin changes are not confirmed as saved to the database. ",
                store.persistenceError,
              ],
            }),
          _jsx("div", {
            className:
              "mb-6 flex flex-wrap gap-2 border-b border-border/60 pb-3",
            children: [
              {
                id: "overview",
                label: "Overview & Analytics",
                icon: DollarSign,
              },
              {
                id: "analytics",
                label: "Profit & Business Reports",
                icon: ShoppingCart,
              },
              {
                id: "orders",
                label: "Order & Shipment Dispatcher",
                icon: Truck,
                badge: orders.length,
              },
              {
                id: "returns",
                label: "Returns & Refund Requests",
                icon: RotateCcw,
                badge: returnsCount,
              },
              {
                id: "coupons",
                label: "Coupon Discounts",
                icon: Tag,
                badge: coupons.length,
              },
              { id: "customers", label: "Registered Customers", icon: Users },
            ].map(({ id, label, icon: Icon, badge }) =>
              _jsxs(
                "button",
                {
                  onClick: () => setTab(id),
                  className: `flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                    tab === id
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "border border-border/80 bg-card text-muted-foreground hover:bg-muted"
                  }`,
                  children: [
                    _jsx(Icon, { className: "h-3.5 w-3.5" }),
                    _jsx("span", { children: label }),
                    badge !== undefined &&
                      badge > 0 &&
                      _jsx("span", {
                        className:
                          "rounded-full bg-white/20 px-1.5 py-0.2 text-[10px]",
                        children: badge,
                      }),
                  ],
                },
                id,
              ),
            ),
          }),
          tab === "overview" &&
            _jsxs("div", {
              className: "space-y-6",
              children: [
                _jsxs("div", {
                  className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
                  children: [
                    _jsxs("div", {
                      className:
                        "rounded-2xl border border-border/80 bg-card p-5 shadow-xs",
                      children: [
                        _jsx("div", {
                          className:
                            "text-xs font-semibold text-muted-foreground",
                          children: "Gross Revenue (Live)",
                        }),
                        _jsxs("div", {
                          className:
                            "mt-2 font-display text-2xl font-black text-foreground",
                          children: [
                            "\u20B9",
                            Math.round(
                              analytics?.totals.grossRevenue ?? totalRevenue,
                            ).toLocaleString("en-IN"),
                          ],
                        }),
                        _jsx("div", {
                          className:
                            "mt-1 text-[11px] text-emerald-600 font-semibold",
                          children: "Computed from MongoDB orders",
                        }),
                      ],
                    }),
                    _jsxs("div", {
                      className:
                        "rounded-2xl border border-border/80 bg-card p-5 shadow-xs",
                      children: [
                        _jsx("div", {
                          className:
                            "text-xs font-semibold text-muted-foreground",
                          children: "Total Orders",
                        }),
                        _jsx("div", {
                          className:
                            "mt-2 font-display text-2xl font-black text-foreground",
                          children:
                            analytics?.totals.totalOrders ?? totalOrders,
                        }),
                        _jsx("div", {
                          className: "mt-1 text-[11px] text-muted-foreground",
                          children: "From web & mobile app",
                        }),
                      ],
                    }),
                    _jsxs("div", {
                      className:
                        "rounded-2xl border border-border/80 bg-card p-5 shadow-xs",
                      children: [
                        _jsx("div", {
                          className:
                            "text-xs font-semibold text-muted-foreground",
                          children: "Estimated Profit",
                        }),
                        _jsxs("div", {
                          className:
                            "mt-2 font-display text-2xl font-black text-emerald-600",
                          children: [
                            "\u20B9",
                            Math.round(
                              analytics?.totals.estimatedProfit ?? 0,
                            ).toLocaleString("en-IN"),
                          ],
                        }),
                        _jsxs("div", {
                          className: "mt-1 text-[11px] text-muted-foreground",
                          children: [
                            "@ ",
                            analytics?.totals.marginPercent ?? 18,
                            "% assumed margin",
                          ],
                        }),
                      ],
                    }),
                    _jsxs("div", {
                      className:
                        "rounded-2xl border border-border/80 bg-card p-5 shadow-xs",
                      children: [
                        _jsx("div", {
                          className:
                            "text-xs font-semibold text-muted-foreground",
                          children: "Products Sold",
                        }),
                        _jsx("div", {
                          className:
                            "mt-2 font-display text-2xl font-black text-[#0033a0]",
                          children: analytics?.totals.totalUnitsSold ?? 0,
                        }),
                        _jsx("div", {
                          className: "mt-1 text-[11px] text-muted-foreground",
                          children: "Units across all orders",
                        }),
                      ],
                    }),
                  ],
                }),
                _jsxs("div", {
                  className:
                    "rounded-3xl border border-border/80 bg-card p-6 shadow-xs",
                  children: [
                    _jsx("h2", {
                      className: "font-display text-lg font-bold",
                      children: "Latest Incoming Orders",
                    }),
                    _jsx("div", {
                      className: "mt-4 divide-y divide-border/60",
                      children: orders.slice(0, 5).map((o) =>
                        _jsxs(
                          "div",
                          {
                            className:
                              "flex flex-wrap items-center justify-between gap-3 py-3",
                            children: [
                              _jsxs("div", {
                                children: [
                                  _jsxs("div", {
                                    className:
                                      "font-mono text-xs font-bold text-foreground",
                                    children: ["Order #", o.id],
                                  }),
                                  _jsxs("div", {
                                    className: "text-xs text-muted-foreground",
                                    children: [
                                      o.customerName,
                                      " \u2022 ",
                                      o.items.length,
                                      " items \u2022 ",
                                      o.shippingAddress.city,
                                    ],
                                  }),
                                ],
                              }),
                              _jsxs("div", {
                                className: "flex items-center gap-3",
                                children: [
                                  _jsxs("div", {
                                    className: "text-right",
                                    children: [
                                      _jsxs("div", {
                                        className:
                                          "font-display text-sm font-bold",
                                        children: [
                                          "\u20B9",
                                          Math.round(o.total),
                                        ],
                                      }),
                                      _jsx("span", {
                                        className:
                                          "text-[10px] uppercase font-bold text-muted-foreground",
                                        children: o.paymentMethod,
                                      }),
                                    ],
                                  }),
                                  _jsx("span", {
                                    className: `rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                      o.status === "delivered"
                                        ? "bg-emerald-100 text-emerald-800"
                                        : "bg-blue-100 text-blue-800"
                                    }`,
                                    children: o.status.replace("_", " "),
                                  }),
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
            }),
          tab === "analytics" &&
            _jsx("div", {
              className: "space-y-6",
              children: !analytics
                ? _jsxs("div", {
                    className:
                      "rounded-3xl border border-border/80 bg-card p-12 text-center",
                    children: [
                      _jsx(Clock, {
                        className:
                          "mx-auto h-10 w-10 text-muted-foreground/50 animate-pulse",
                      }),
                      _jsx("p", {
                        className: "mt-3 text-sm text-muted-foreground",
                        children:
                          "Loading live business analytics from MongoDB\u2026",
                      }),
                    ],
                  })
                : _jsxs(_Fragment, {
                    children: [
                      _jsx("div", {
                        className:
                          "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5",
                        children: [
                          {
                            label: "Gross Revenue",
                            value: `₹${analytics?.totals?.grossRevenue?.toLocaleString("en-IN") ?? "0"}`,
                            color: "text-foreground",
                          },
                          {
                            label: "Estimated Profit",
                            value: `₹${analytics?.totals?.estimatedProfit?.toLocaleString("en-IN") ?? "0"}`,
                            color: "text-emerald-600",
                          },
                          {
                            label: "Total Orders",
                            value: analytics?.totals?.validOrders ?? 0,
                            color: "text-[#0033a0]",
                          },
                          {
                            label: "Units Sold",
                            value: analytics?.totals?.totalUnitsSold ?? 0,
                            color: "text-amber-600",
                          },
                          {
                            label: "Avg. Order Value",
                            value: `₹${analytics?.totals?.averageOrderValue?.toLocaleString("en-IN") ?? "0"}`,
                            color: "text-rose-600",
                          },
                        ].map((m) =>
                          _jsxs(
                            "div",
                            {
                              className:
                                "rounded-2xl border border-border/80 bg-card p-5 shadow-xs",
                              children: [
                                _jsx("div", {
                                  className:
                                    "text-xs font-semibold text-muted-foreground",
                                  children: m.label,
                                }),
                                _jsx("div", {
                                  className: `mt-2 font-display text-2xl font-black ${m.color}`,
                                  children: m.value,
                                }),
                              ],
                            },
                            m.label,
                          ),
                        ),
                      }),
                      _jsxs("div", {
                        className:
                          "rounded-3xl border border-border/80 bg-card p-6 shadow-xs",
                        children: [
                          _jsx("h2", {
                            className: "font-display text-lg font-bold",
                            children: "Revenue by Day",
                          }),
                          analytics?.salesByDay?.length === 0
                            ? _jsx("p", {
                                className: "mt-3 text-xs text-muted-foreground",
                                children: "No orders recorded yet.",
                              })
                            : _jsx("div", {
                                className: "mt-5 flex h-40 items-end gap-2",
                                children: analytics?.salesByDay?.map((d) => {
                                  const max = Math.max(
                                    ...(analytics?.salesByDay?.map(
                                      (x) => x.revenue,
                                    ) ?? [0]),
                                    1,
                                  );
                                  return _jsxs(
                                    "div",
                                    {
                                      className:
                                        "flex flex-1 flex-col items-center gap-1",
                                      children: [
                                        _jsx("div", {
                                          title: `${d.date}: ₹${d.revenue} (${d.orders} orders)`,
                                          className:
                                            "w-full rounded-t-lg bg-gradient-to-t from-[#0033a0] to-[#e30613] transition-all hover:opacity-80",
                                          style: {
                                            height: `${Math.max(6, (d.revenue / max) * 130)}px`,
                                          },
                                        }),
                                        _jsx("span", {
                                          className:
                                            "text-[9px] text-muted-foreground",
                                          children: d.date.slice(5),
                                        }),
                                      ],
                                    },
                                    d.date,
                                  );
                                }),
                              }),
                        ],
                      }),
                      _jsxs("div", {
                        className:
                          "rounded-3xl border border-border/80 bg-card p-6 shadow-xs",
                        children: [
                          _jsx("h2", {
                            className: "font-display text-lg font-bold",
                            children: "Top Products Sold (Units & Revenue)",
                          }),
                          analytics?.topProducts?.length === 0
                            ? _jsx("p", {
                                className: "mt-3 text-xs text-muted-foreground",
                                children: "No products sold yet.",
                              })
                            : _jsxs("table", {
                                className: "mt-4 w-full text-left text-xs",
                                children: [
                                  _jsx("thead", {
                                    className: "text-muted-foreground",
                                    children: _jsxs("tr", {
                                      children: [
                                        _jsx("th", {
                                          className: "pb-2",
                                          children: "Product",
                                        }),
                                        _jsx("th", {
                                          className: "pb-2 text-right",
                                          children: "Units Sold",
                                        }),
                                        _jsx("th", {
                                          className: "pb-2 text-right",
                                          children: "Revenue",
                                        }),
                                      ],
                                    }),
                                  }),
                                  _jsx("tbody", {
                                    className: "divide-y divide-border/60",
                                    children: analytics?.topProducts?.map((p) =>
                                      _jsxs(
                                        "tr",
                                        {
                                          children: [
                                            _jsx("td", {
                                              className:
                                                "py-2.5 font-semibold text-foreground",
                                              children: p.name,
                                            }),
                                            _jsx("td", {
                                              className:
                                                "py-2.5 text-right font-bold",
                                              children: p.units,
                                            }),
                                            _jsxs("td", {
                                              className:
                                                "py-2.5 text-right font-bold",
                                              children: [
                                                "\u20B9",
                                                Math.round(
                                                  p.revenue,
                                                ).toLocaleString("en-IN"),
                                              ],
                                            }),
                                          ],
                                        },
                                        p.productId,
                                      ),
                                    ),
                                  }),
                                ],
                              }),
                        ],
                      }),
                      _jsxs("div", {
                        className:
                          "rounded-3xl border border-border/80 bg-card p-6 shadow-xs",
                        children: [
                          _jsx("h2", {
                            className: "font-display text-lg font-bold",
                            children: "Order Status Breakdown",
                          }),
                          _jsx("div", {
                            className: "mt-4 flex flex-wrap gap-2",
                            children:
                              analytics?.statusBreakdown?.length === 0
                                ? _jsx("p", {
                                    className: "text-xs text-muted-foreground",
                                    children: "No orders recorded yet.",
                                  })
                                : analytics?.statusBreakdown?.map((s) =>
                                    _jsxs(
                                      "span",
                                      {
                                        className:
                                          "rounded-full border border-border bg-muted/30 px-3.5 py-1.5 text-xs font-bold capitalize",
                                        children: [
                                          s.status.replace("_", " "),
                                          ": ",
                                          s.count,
                                        ],
                                      },
                                      s.status,
                                    ),
                                  ),
                          }),
                        ],
                      }),
                    ],
                  }),
            }),
          tab === "orders" &&
            _jsxs("div", {
              className: "space-y-6",
              children: [
                _jsxs("div", {
                  className:
                    "flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border/80 bg-card p-5 shadow-xs",
                  children: [
                    _jsxs("div", {
                      children: [
                        _jsx("h2", {
                          className: "font-display text-xl font-bold",
                          children: "Fulfillment & Shipment Dispatcher",
                        }),
                        _jsx("p", {
                          className: "text-xs text-muted-foreground",
                          children:
                            "Update package status and broadcast live checkpoints directly to customer tracking timelines",
                        }),
                      ],
                    }),
                    _jsx("input", {
                      value: orderSearch,
                      onChange: (e) => setOrderSearch(e.target.value),
                      placeholder: "Search by order ID or customer...",
                      className:
                        "h-9 w-64 rounded-full border border-border bg-muted/40 px-3.5 text-xs outline-none focus:border-primary",
                    }),
                  ],
                }),
                _jsx("div", {
                  className: "space-y-4",
                  children: orders
                    .filter(
                      (o) =>
                        !orderSearch ||
                        o.id
                          .toLowerCase()
                          .includes(orderSearch.toLowerCase()) ||
                        o.customerName
                          .toLowerCase()
                          .includes(orderSearch.toLowerCase()),
                    )
                    .map((o) =>
                      _jsxs(
                        "div",
                        {
                          className:
                            "rounded-3xl border border-border/80 bg-card p-5 shadow-xs space-y-4",
                          children: [
                            _jsxs("div", {
                              className:
                                "flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3",
                              children: [
                                _jsxs("div", {
                                  children: [
                                    _jsxs("div", {
                                      className: "flex items-center gap-2",
                                      children: [
                                        _jsxs("span", {
                                          className:
                                            "font-mono text-sm font-bold text-foreground",
                                          children: ["Order #", o.id],
                                        }),
                                        _jsxs("span", {
                                          className:
                                            "rounded-full bg-muted px-2 py-0.2 text-[10px] font-bold uppercase",
                                          children: [
                                            o.paymentMethod,
                                            " (",
                                            o.paymentStatus,
                                            ")",
                                          ],
                                        }),
                                      ],
                                    }),
                                    _jsxs("div", {
                                      className:
                                        "mt-0.5 text-xs text-muted-foreground",
                                      children: [
                                        "Customer: ",
                                        _jsx("strong", {
                                          className: "text-foreground",
                                          children: o.customerName,
                                        }),
                                        " (",
                                        o.customerPhone,
                                        ") \u2022 Destination: ",
                                        o.shippingAddress.city,
                                        " -",
                                        " ",
                                        o.shippingAddress.pinCode,
                                      ],
                                    }),
                                  ],
                                }),
                                _jsxs("div", {
                                  className: "flex items-center gap-2",
                                  children: [
                                    _jsxs("select", {
                                      value: o.status,
                                      onChange: async (e) => {
                                        const stat = e.target.value;
                                        const result =
                                          await store.adminUpdateOrderStatus({
                                            orderId: o.id,
                                            status: stat,
                                            location:
                                              o.shipment.currentLocation,
                                            description: `Admin updated order status to ${stat.replace("_", " ")}.`,
                                          });
                                        if (result.ok) {
                                          toast.success(
                                            `Order #${o.id} status updated to ${stat}`,
                                          );
                                        } else {
                                          toast.error(
                                            result.error ||
                                              "Failed to update order status",
                                          );
                                        }
                                      },
                                      className:
                                        "rounded-full border border-border bg-muted/50 px-3 py-1.5 text-xs font-bold outline-none uppercase",
                                      children: [
                                        _jsx("option", {
                                          value: "pending",
                                          children: "Pending",
                                        }),
                                        _jsx("option", {
                                          value: "confirmed",
                                          children: "Confirmed",
                                        }),
                                        _jsx("option", {
                                          value: "processing",
                                          children: "Processing",
                                        }),
                                        _jsx("option", {
                                          value: "packed",
                                          children: "Packed",
                                        }),
                                        _jsx("option", {
                                          value: "shipped",
                                          children: "Shipped",
                                        }),
                                        _jsx("option", {
                                          value: "in_transit",
                                          children: "In Transit",
                                        }),
                                        _jsx("option", {
                                          value: "out_for_delivery",
                                          children: "Out for Delivery",
                                        }),
                                        _jsx("option", {
                                          value: "delivered",
                                          children: "Delivered",
                                        }),
                                        _jsx("option", {
                                          value: "cancelled",
                                          children: "Cancelled",
                                        }),
                                      ],
                                    }),
                                    _jsxs("button", {
                                      onClick: () =>
                                        openDispatchModal(o, o.status),
                                      className:
                                        "inline-flex items-center gap-1.5 rounded-full bg-white border border-border px-3.5 py-1.5 text-xs font-bold text-black shadow-xs hover:bg-gray-50",
                                      children: [
                                        _jsx(Truck, {
                                          className: "h-3.5 w-3.5 text-black",
                                        }),
                                        _jsx("span", {
                                          children: "Dispatch Checkpoint",
                                        }),
                                      ],
                                    }),
                                    (o.status === "out_for_delivery" ||
                                      o.status === "in_transit" ||
                                      o.status === "shipped" ||
                                      o.status === "packed" ||
                                      o.status === "processing") &&
                                      _jsxs("button", {
                                        onClick: () =>
                                          openDispatchModal(
                                            o,
                                            "out_for_delivery",
                                          ),
                                        className:
                                          "inline-flex items-center gap-1.5 rounded-full bg-white border border-border px-3.5 py-1.5 text-xs font-bold text-black shadow-xs hover:bg-gray-50",
                                        children: [
                                          _jsx(CheckCircle2, {
                                            className: "h-3.5 w-3.5 text-black",
                                          }),
                                          _jsx("span", {
                                            children: "Mark Delivered",
                                          }),
                                        ],
                                      }),
                                  ],
                                }),
                              ],
                            }),
                            _jsxs("div", {
                              className:
                                "flex flex-wrap items-center justify-between gap-4 text-xs",
                              children: [
                                _jsxs("div", {
                                  children: [
                                    _jsx("span", {
                                      className: "text-muted-foreground",
                                      children: "Items: ",
                                    }),
                                    _jsx("span", {
                                      className:
                                        "font-semibold text-foreground",
                                      children: o.items
                                        .map(
                                          (i) => `${i.name} (×${i.quantity})`,
                                        )
                                        .join(", "),
                                    }),
                                  ],
                                }),
                                _jsxs("div", {
                                  className: "font-display text-sm font-bold",
                                  children: [
                                    "Total Invoice: \u20B9",
                                    Math.round(o.total).toLocaleString("en-IN"),
                                  ],
                                }),
                              ],
                            }),
                            _jsxs("div", {
                              className:
                                "rounded-2xl border border-border/60 bg-muted/20 p-3 text-xs",
                              children: [
                                _jsxs("div", {
                                  className:
                                    "font-semibold text-muted-foreground flex items-center justify-between",
                                  children: [
                                    _jsxs("span", {
                                      children: [
                                        "Shiprocket AWB: ",
                                        o.shipment.awbNumber,
                                        " \u2022 ",
                                        o.shipment.courierName,
                                      ],
                                    }),
                                    _jsxs("span", {
                                      className: "text-emerald-600 font-bold",
                                      children: [
                                        "Current Hub: ",
                                        o.shipment.currentLocation,
                                      ],
                                    }),
                                  ],
                                }),
                                _jsx("div", {
                                  className:
                                    "mt-1 flex flex-wrap gap-2 text-[11px]",
                                  children: o.shipment.events.map((e, idx) =>
                                    _jsxs(
                                      "span",
                                      {
                                        className:
                                          "inline-flex items-center gap-1 rounded-full bg-card border border-border px-2 py-0.5 font-medium",
                                        children: [
                                          _jsx(CheckCircle2, {
                                            className:
                                              "h-3 w-3 text-emerald-600",
                                          }),
                                          e.status,
                                        ],
                                      },
                                      e.id,
                                    ),
                                  ),
                                }),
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
          tab === "returns" &&
            _jsxs("div", {
              className: "space-y-6",
              children: [
                _jsxs("div", {
                  className:
                    "rounded-3xl border border-border/80 bg-card p-6 shadow-xs",
                  children: [
                    _jsx("h2", {
                      className: "font-display text-xl font-bold",
                      children: "Customer Return & Refund Requests",
                    }),
                    _jsx("p", {
                      className: "text-xs text-muted-foreground",
                      children:
                        "Approve or reject customer requests to initiate automated payment gateway refunds",
                    }),
                  ],
                }),
                _jsx("div", {
                  className: "space-y-4",
                  children:
                    returnsCount === 0
                      ? _jsx("div", {
                          className:
                            "rounded-3xl border border-dashed border-border bg-card p-12 text-center text-xs text-muted-foreground",
                          children: "No return requests pending review.",
                        })
                      : orders
                          .filter((o) => o.returnRequest)
                          .map((o) =>
                            _jsxs(
                              "div",
                              {
                                className:
                                  "rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4",
                                children: [
                                  _jsxs("div", {
                                    className:
                                      "flex flex-wrap items-center justify-between gap-3",
                                    children: [
                                      _jsxs("div", {
                                        children: [
                                          _jsxs("div", {
                                            className:
                                              "font-mono text-xs font-bold text-foreground",
                                            children: ["Order #", o.id],
                                          }),
                                          _jsxs("div", {
                                            className:
                                              "text-xs text-muted-foreground",
                                            children: [
                                              "Customer: ",
                                              o.customerName,
                                              " (",
                                              o.customerEmail,
                                              ")",
                                            ],
                                          }),
                                        ],
                                      }),
                                      _jsx("span", {
                                        className:
                                          "rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase text-amber-800",
                                        children: o.returnRequest?.status,
                                      }),
                                    ],
                                  }),
                                  _jsxs("div", {
                                    className:
                                      "rounded-2xl border border-border/60 bg-muted/20 p-4 text-xs",
                                    children: [
                                      _jsxs("div", {
                                        className:
                                          "font-semibold text-foreground",
                                        children: [
                                          "Reason: ",
                                          o.returnRequest?.reason,
                                        ],
                                      }),
                                      o.returnRequest?.comments &&
                                        _jsxs("div", {
                                          className:
                                            "mt-1 text-muted-foreground",
                                          children: [
                                            '"',
                                            o.returnRequest.comments,
                                            '"',
                                          ],
                                        }),
                                      _jsxs("div", {
                                        className: "mt-2 text-muted-foreground",
                                        children: [
                                          "Refund Amount: ",
                                          _jsxs("strong", {
                                            className: "text-foreground",
                                            children: ["\u20B9", o.total],
                                          }),
                                          " ",
                                          "(Payment Method: ",
                                          o.paymentMethod,
                                          ")",
                                        ],
                                      }),
                                    ],
                                  }),
                                  o.returnRequest?.status === "pending" &&
                                    _jsx("div", {
                                      className: "flex items-center gap-2",
                                      children: _jsx(Button, {
                                        size: "sm",
                                        onClick: () => {
                                          store.approveReturn(o.id);
                                          toast.success(
                                            `Return for order #${o.id} approved and refund issued!`,
                                          );
                                        },
                                        className:
                                          "bg-emerald-600 text-white font-bold",
                                        children: "Approve Return & Refund",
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
          tab === "coupons" &&
            _jsxs("div", {
              className: "space-y-6",
              children: [
                _jsxs("div", {
                  className:
                    "flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border/80 bg-card p-6 shadow-xs",
                  children: [
                    _jsxs("div", {
                      children: [
                        _jsx("h2", {
                          className: "font-display text-xl font-bold",
                          children: "Discount Coupons & Offers",
                        }),
                        _jsx("p", {
                          className: "text-xs text-muted-foreground",
                          children:
                            "Manage active discount vouchers for cart checkout",
                        }),
                      ],
                    }),
                    _jsxs("button", {
                      onClick: () => setCouponModalOpen(true),
                      className:
                        "inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-xs",
                      children: [
                        _jsx(Plus, { className: "h-4 w-4" }),
                        " Create Coupon",
                      ],
                    }),
                  ],
                }),
                _jsx("div", {
                  className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
                  children: coupons.map((c) =>
                    _jsxs(
                      "div",
                      {
                        className:
                          "rounded-3xl border border-border/80 bg-card p-5 shadow-xs",
                        children: [
                          _jsxs("div", {
                            className: "flex items-center justify-between",
                            children: [
                              _jsx("span", {
                                className:
                                  "font-mono text-base font-extrabold text-foreground",
                                children: c.code,
                              }),
                              _jsx("span", {
                                className:
                                  "rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-600",
                                children:
                                  c.discountType === "flat"
                                    ? `₹${c.discountValue} FLAT`
                                    : `${c.discountValue}% OFF`,
                              }),
                            ],
                          }),
                          _jsx("p", {
                            className: "mt-2 text-xs text-muted-foreground",
                            children: c.description,
                          }),
                          _jsxs("div", {
                            className:
                              "mt-4 border-t border-border/60 pt-3 text-[11px] text-muted-foreground",
                            children: [
                              "Min order: \u20B9",
                              c.minOrder,
                              " \u2022 Valid until ",
                              c.expiryDate,
                            ],
                          }),
                        ],
                      },
                      c.id,
                    ),
                  ),
                }),
              ],
            }),
          tab === "customers" &&
            _jsxs("div", {
              className: "space-y-6",
              children: [
                _jsxs("div", {
                  className:
                    "rounded-3xl border border-border/80 bg-card p-6 shadow-xs",
                  children: [
                    _jsx("h2", {
                      className: "font-display text-xl font-bold",
                      children: "Registered Customers",
                    }),
                    _jsx("p", {
                      className: "text-xs text-muted-foreground",
                      children:
                        "Customer identity, contact information, and lifetime value",
                    }),
                  ],
                }),
                _jsx("div", {
                  className:
                    "rounded-3xl border border-border/80 bg-card overflow-hidden shadow-xs",
                  children: _jsxs("table", {
                    className: "w-full text-left text-xs",
                    children: [
                      _jsx("thead", {
                        className:
                          "border-b border-border bg-muted/30 font-semibold text-muted-foreground",
                        children: _jsxs("tr", {
                          children: [
                            _jsx("th", {
                              className: "p-4",
                              children: "Customer Name",
                            }),
                            _jsx("th", { className: "p-4", children: "Email" }),
                            _jsx("th", { className: "p-4", children: "Phone" }),
                            _jsx("th", { className: "p-4", children: "Role" }),
                            _jsx("th", {
                              className: "p-4",
                              children: "Verification",
                            }),
                          ],
                        }),
                      }),
                      _jsx("tbody", {
                        className: "divide-y divide-border/60",
                        children: (() => {
                          const registered = store.registeredUsers || [];
                          const buyers = analytics?.customers || [];
                          if (registered.length === 0 && buyers.length === 0) {
                            return _jsx("tr", {
                              children: _jsx("td", {
                                colSpan: 5,
                                className:
                                  "p-10 text-center text-muted-foreground",
                                children:
                                  "No customers registered yet. Customers appear here as soon as someone signs up on the website.",
                              }),
                            });
                          }
                          return _jsxs(_Fragment, {
                            children: [
                              registered.map((u) =>
                                _jsxs(
                                  "tr",
                                  {
                                    className: "hover:bg-muted/20",
                                    children: [
                                      _jsx("td", {
                                        className:
                                          "p-4 font-bold text-foreground",
                                        children: u.name,
                                      }),
                                      _jsx("td", {
                                        className: "p-4 text-muted-foreground",
                                        children: u.email,
                                      }),
                                      _jsx("td", {
                                        className:
                                          "p-4 font-mono text-muted-foreground",
                                        children: u.phone,
                                      }),
                                      _jsx("td", {
                                        className:
                                          "p-4 uppercase font-semibold",
                                        children: u.role,
                                      }),
                                      _jsx("td", {
                                        className: "p-4",
                                        children: _jsx("span", {
                                          className: `rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                            u.isVerified
                                              ? "bg-emerald-100 text-emerald-800"
                                              : "bg-amber-100 text-amber-800"
                                          }`,
                                          children: u.isVerified
                                            ? "Verified"
                                            : "Pending",
                                        }),
                                      }),
                                    ],
                                  },
                                  u.id,
                                ),
                              ),
                              buyers
                                .filter(
                                  (b) =>
                                    !registered.some(
                                      (r) => r.email === b.email,
                                    ),
                                )
                                .map((b) =>
                                  _jsxs(
                                    "tr",
                                    {
                                      className: "hover:bg-muted/20",
                                      children: [
                                        _jsx("td", {
                                          className:
                                            "p-4 font-bold text-foreground",
                                          children: b.name,
                                        }),
                                        _jsx("td", {
                                          className:
                                            "p-4 text-muted-foreground",
                                          children: b.email,
                                        }),
                                        _jsx("td", {
                                          className:
                                            "p-4 font-mono text-muted-foreground",
                                          children: b.phone,
                                        }),
                                        _jsx("td", {
                                          className:
                                            "p-4 uppercase font-semibold",
                                          children: "Customer",
                                        }),
                                        _jsx("td", {
                                          className: "p-4",
                                          children: _jsxs("span", {
                                            className:
                                              "rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800",
                                            children: [
                                              b.orders,
                                              " orders \u2022 \u20B9",
                                              Math.round(
                                                b.spent,
                                              ).toLocaleString("en-IN"),
                                            ],
                                          }),
                                        }),
                                      ],
                                    },
                                    b.email || b.id,
                                  ),
                                ),
                            ],
                          });
                        })(),
                      }),
                    ],
                  }),
                }),
              ],
            }),
        ],
      }),
      _jsx(Dialog, {
        open: dispatchModalOpen,
        onOpenChange: setDispatchModalOpen,
        children: _jsxs(DialogContent, {
          className: "sm:max-w-md bg-white text-foreground",
          children: [
            _jsx(DialogHeader, {
              children: _jsx(DialogTitle, {
                className: "text-foreground",
                children: "Broadcast Courier Checkpoint",
              }),
            }),
            _jsxs("form", {
              onSubmit: handleDispatchEvent,
              className: "space-y-4 pt-2",
              children: [
                _jsxs("p", {
                  className: "text-xs text-muted-foreground",
                  children: [
                    "Posting a checkpoint for Order",
                    " ",
                    _jsxs("strong", {
                      className: "text-foreground",
                      children: ["#", selectedOrderForDispatch?.id],
                    }),
                    ". This milestone will appear instantly on the customer's visual shipment timeline.",
                  ],
                }),
                _jsxs("div", {
                  children: [
                    _jsx("label", {
                      className: "block text-xs font-semibold text-black",
                      children: "Milestone Status",
                    }),
                    _jsxs("select", {
                      value: newStatus,
                      onChange: (e) => setNewStatus(e.target.value),
                      className:
                        "mt-1 h-10 w-full rounded-xl border border-black/30 bg-white px-3 text-black text-xs outline-none focus:border-black",
                      children: [
                        _jsx("option", {
                          value: "processing",
                          children: "PROCESSING (At Sorting Facility)",
                        }),
                        _jsx("option", {
                          value: "packed",
                          children: "PACKED (Thermal Box Sealed)",
                        }),
                        _jsx("option", {
                          value: "shipped",
                          children: "SHIPPED (Handed to Carrier)",
                        }),
                        _jsx("option", {
                          value: "in_transit",
                          children: "IN TRANSIT (On Line Haul Vehicle)",
                        }),
                        _jsx("option", {
                          value: "out_for_delivery",
                          children: "OUT FOR DELIVERY (With Local Rider)",
                        }),
                        _jsx("option", {
                          value: "delivered",
                          children:
                            "\u2705 DELIVERED (Doorstep Delivery Complete)",
                        }),
                      ],
                    }),
                  ],
                }),
                _jsxs("div", {
                  children: [
                    _jsx("label", {
                      className: "block text-xs font-semibold text-black",
                      children: "Checkpoint Location",
                    }),
                    _jsx("input", {
                      value: newLocation,
                      onChange: (e) => setNewLocation(e.target.value),
                      placeholder: "e.g. Khandagiri Sector 2 Hub, Bhubaneswar",
                      className:
                        "mt-1 h-10 w-full rounded-xl border border-black/30 bg-white px-3 text-black text-xs outline-none focus:border-black",
                      required: true,
                    }),
                  ],
                }),
                _jsxs("div", {
                  children: [
                    _jsx("label", {
                      className: "block text-xs font-semibold text-black",
                      children: "Checkpoint Description",
                    }),
                    _jsx("textarea", {
                      value: newDescription,
                      onChange: (e) => setNewDescription(e.target.value),
                      placeholder:
                        "e.g. Package arrived at local delivery hub, rider Suresh assigned.",
                      className:
                        "mt-1 h-20 w-full rounded-xl border border-black/30 bg-white p-3 text-black text-xs outline-none focus:border-black",
                      required: true,
                    }),
                  ],
                }),
                newStatus === "out_for_delivery" &&
                  _jsxs("div", {
                    className:
                      "rounded-2xl border border-black/20 bg-white p-3 space-y-2.5 shadow-sm",
                    children: [
                      _jsx("p", {
                        className:
                          "text-[11px] font-bold uppercase tracking-wider text-black",
                        children: "\uD83D\uDEB4 Delivery Rider Details",
                      }),
                      _jsxs("div", {
                        className: "grid grid-cols-2 gap-2.5",
                        children: [
                          _jsxs("div", {
                            children: [
                              _jsx("label", {
                                className:
                                  "block text-[11px] font-semibold text-black/70",
                                children: "Rider Name",
                              }),
                              _jsx("input", {
                                value: riderName,
                                onChange: (e) => setRiderName(e.target.value),
                                placeholder: "e.g. Suresh K",
                                className:
                                  "mt-1 h-9 w-full rounded-lg border border-black/30 bg-white px-2.5 text-black text-xs outline-none focus:border-black",
                              }),
                            ],
                          }),
                          _jsxs("div", {
                            children: [
                              _jsx("label", {
                                className:
                                  "block text-[11px] font-semibold text-black/70",
                                children: "Rider Phone",
                              }),
                              _jsx("input", {
                                value: riderPhone,
                                onChange: (e) => setRiderPhone(e.target.value),
                                placeholder: "+91 98xxx xxxxx",
                                className:
                                  "mt-1 h-9 w-full rounded-lg border border-black/30 bg-white px-2.5 text-black text-xs outline-none focus:border-black",
                              }),
                            ],
                          }),
                        ],
                      }),
                      _jsx("p", {
                        className: "text-[10px] text-black/50",
                        children:
                          "These details are shown to the customer on their tracking page so they can identify the rider.",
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
                      onClick: () => {
                        setDispatchModalOpen(false);
                        setRiderName("");
                        setRiderPhone("");
                      },
                      children: "Cancel",
                    }),
                    _jsx(Button, {
                      type: "submit",
                      size: "sm",
                      className:
                        newStatus === "out_for_delivery"
                          ? "bg-white border border-black text-black font-bold"
                          : "bg-white border border-black text-black font-bold",
                      children:
                        newStatus === "out_for_delivery"
                          ? "✅ Confirm Out for Delivery"
                          : "Broadcast Event",
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      }),
      _jsx(Dialog, {
        open: couponModalOpen,
        onOpenChange: setCouponModalOpen,
        children: _jsxs(DialogContent, {
          className: "sm:max-w-md bg-white text-foreground",
          children: [
            _jsx(DialogHeader, {
              children: _jsx(DialogTitle, {
                className: "text-foreground",
                children: "Create Discount Voucher",
              }),
            }),
            _jsxs("form", {
              onSubmit: handleAddCoupon,
              className: "space-y-4 pt-2",
              children: [
                _jsxs("div", {
                  children: [
                    _jsx("label", {
                      className: "block text-xs font-semibold text-black",
                      children: "Coupon Code",
                    }),
                    _jsx("input", {
                      value: newCode,
                      onChange: (e) => setNewCode(e.target.value.toUpperCase()),
                      placeholder: "e.g. MEGA100",
                      className:
                        "mt-1 h-10 w-full rounded-xl border border-black/30 bg-white px-3 text-black text-xs font-mono uppercase outline-none focus:border-black",
                      required: true,
                    }),
                  ],
                }),
                _jsxs("div", {
                  className: "grid grid-cols-2 gap-3",
                  children: [
                    _jsxs("div", {
                      children: [
                        _jsx("label", {
                          className: "block text-xs font-semibold text-black",
                          children: "Discount Type",
                        }),
                        _jsxs("select", {
                          value: couponType,
                          onChange: (e) => setCouponType(e.target.value),
                          className:
                            "mt-1 h-10 w-full rounded-xl border border-black/30 bg-white px-3 text-black text-xs outline-none focus:border-black",
                          children: [
                            _jsx("option", {
                              value: "flat",
                              children: "Flat Amount (\u20B9)",
                            }),
                            _jsx("option", {
                              value: "percent",
                              children: "Percentage (%)",
                            }),
                          ],
                        }),
                      ],
                    }),
                    _jsxs("div", {
                      children: [
                        _jsx("label", {
                          className: "block text-xs font-semibold text-black",
                          children: "Discount Value",
                        }),
                        _jsx("input", {
                          type: "number",
                          value: discountVal,
                          onChange: (e) =>
                            setDiscountVal(Number(e.target.value)),
                          className:
                            "mt-1 h-10 w-full rounded-xl border border-black/30 bg-white px-3 text-black text-xs outline-none focus:border-black",
                          required: true,
                        }),
                      ],
                    }),
                  ],
                }),
                _jsxs("div", {
                  children: [
                    _jsx("label", {
                      className: "block text-xs font-semibold text-black",
                      children: "Minimum Order Spend (\u20B9)",
                    }),
                    _jsx("input", {
                      type: "number",
                      value: minOrder,
                      onChange: (e) => setMinOrder(Number(e.target.value)),
                      className:
                        "mt-1 h-10 w-full rounded-xl border border-black/30 bg-white px-3 text-black text-xs outline-none focus:border-black",
                      required: true,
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
                      onClick: () => setCouponModalOpen(false),
                      children: "Cancel",
                    }),
                    _jsx(Button, {
                      type: "submit",
                      size: "sm",
                      className:
                        "bg-white border border-black text-black font-bold",
                      children: "Save Coupon",
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      }),
      _jsx(Chatbot, { analytics, allOrders }),
      _jsx(Footer, {}),
    ],
  });
}
