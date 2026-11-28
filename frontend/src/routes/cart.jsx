import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  MapPin,
  Tag,
  CreditCard,
  ShieldCheck,
  Truck,
  ArrowRight,
  Lock,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { cart, useCart } from "@/lib/cart-store";
import { store } from "@/lib/flipkart-store";
import { toast } from "sonner";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "My Shopping Cart & Checkout — Basketo" }] }),
  component: CartPage,
});
function CartPage() {
  const { items, subtotal, count } = useCart();
  const navigate = useNavigate();
  useSyncExternalStore(
    (cb) => store.subscribe(cb),
    store.getSnapshotVersion,
    store.getSnapshotVersion,
  );
  const user = store.currentUser;
  const addresses = store.addresses;
  const coupons = store.coupons;
  const [step, setStep] = useState(1);
  const [selectedAddressId, setSelectedAddressId] = useState(
    addresses.find((a) => a.isDefault)?.id || addresses[0]?.id || "",
  );
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [placing, setPlacing] = useState(false);
  const isFreeDelivery = subtotal >= 499 || appliedCoupon === "FREESHIP";
  const deliveryFee = subtotal === 0 ? 0 : isFreeDelivery ? 0 : 40;
  const total = Math.max(0, subtotal + deliveryFee - discountAmount);
  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0];
  function applyCoupon(codeToApply) {
    const code = (codeToApply || couponCode).trim().toUpperCase();
    const coupon = coupons.find((c) => c.code === code);
    if (!coupon) {
      toast.error("Invalid coupon code");
      return;
    }
    if (subtotal < coupon.minOrder) {
      toast.error(
        `Minimum order amount of ₹${coupon.minOrder} required for ${coupon.code}`,
      );
      return;
    }
    let discount = 0;
    if (coupon.discountType === "flat") {
      discount = coupon.discountValue;
    } else {
      discount = Math.min(
        coupon.maxDiscount || 500,
        Math.round((subtotal * coupon.discountValue) / 100),
      );
    }
    setDiscountAmount(discount);
    setAppliedCoupon(coupon.code);
    toast.success(`Coupon ${coupon.code} applied! Saved ₹${discount}`);
  }
  function removeCoupon() {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponCode("");
    toast.info("Coupon removed");
  }
  async function handleConfirmOrder() {
    if (!user) {
      toast.info("Please sign in to proceed with checkout");
      navigate({ to: "/auth", search: { redirect_to: "/cart" } });
      return;
    }
    if (user.role === "admin") {
      toast.error("Administrators cannot place orders.");
      navigate({ to: "/admin" });
      return;
    }
    if (!selectedAddress) {
      toast.error("Please add or select a delivery address");
      return;
    }
    setPlacing(true);
    setTimeout(() => {
      const orderItems = items.map((i) => ({
        id: `ord-item-${Date.now()}-${i.id}`,
        productId: i.id,
        name: i.name,
        slug: i.slug,
        price: i.price,
        quantity: i.quantity,
        image: i.image,
        unit: i.unit,
      }));
      const newOrder = store.createOrder({
        items: orderItems,
        subtotal,
        deliveryFee,
        discount: discountAmount,
        total,
        paymentMethod,
        shippingAddress: selectedAddress,
      });
      cart.clear();
      setPlacing(false);
      toast.success("Order Placed Successfully! Directing to live tracking...");
      navigate({
        to: "/account",
        search: { tab: "tracking", orderId: newOrder.id },
      });
    }, 700);
  }
  return _jsxs("div", {
    className: "min-h-screen bg-bk-background",
    children: [
      _jsx(Navbar, {}),
      _jsxs("main", {
        className: "mx-auto bk-container pt-4 pb-28 sm:py-8",
        children: [
          _jsxs("div", {
            className: "mb-6 flex items-center justify-between",
            children: [
              _jsxs("div", {
                className: "flex-1 min-w-0",
                children: [
                  _jsx("h1", {
                    className:
                      "font-display text-3xl font-extrabold tracking-tight text-bk-ink sm:text-4xl",
                    children: step === 1 ? "Shopping Cart" : "Secure Checkout",
                  }),
                  _jsxs("p", {
                    className: "mt-1 text-xs text-bk-muted",
                    children: [
                      count,
                      " item",
                      count !== 1 ? "s" : "",
                      " \u2022 Express delivery by Basketo",
                    ],
                  }),
                ],
              }),
              _jsxs("div", {
                className: "flex items-center gap-2 text-xs font-semibold",
                children: [
                  _jsx("span", {
                    className: `rounded-full px-3 py-1 ${
                      step === 1
                        ? "bg-bk-primary text-white font-bold shadow-sm"
                        : "bg-bk-border text-bk-muted"
                    }`,
                    children: "1. Cart",
                  }),
                  _jsx("span", {
                    className: "text-bk-muted",
                    children: "\u2192",
                  }),
                  _jsx("span", {
                    className: `rounded-full px-3 py-1 ${
                      step === 2
                        ? "bg-bk-primary text-white font-bold shadow-sm"
                        : "bg-bk-border text-bk-muted"
                    }`,
                    children: "2. Delivery & Payment",
                  }),
                ],
              }),
            ],
          }),
          items.length === 0
            ? _jsxs("div", {
                className: "mt-10 bk-empty-state",
                children: [
                  _jsx("div", {
                    className: "bk-empty-state__icon",
                    children: _jsx(ShoppingBag, { className: "h-10 w-10" }),
                  }),
                  _jsx("h2", {
                    className: "bk-empty-state__title",
                    children: "Your cart is empty",
                  }),
                  _jsx("p", {
                    className: "bk-empty-state__subtitle",
                    children:
                      "Explore freshly harvested fruits, vegetables and dairy products.",
                  }),
                  _jsx(Link, {
                    to: "/shop",
                    className: "mt-6 bk-btn bk-btn-primary bk-btn-lg",
                    children: "Start shopping",
                  }),
                ],
              })
            : _jsxs("div", {
                className: "grid gap-6 lg:grid-cols-[1fr_380px]",
                children: [
                  _jsx("div", {
                    children:
                      step === 1
                        ? _jsxs("div", {
                            className: "space-y-4",
                            children: [
                              _jsx("div", {
                                className:
                                  "bk-card rounded-2xl p-5 divide-y divide-bk-border/60",
                                children: _jsx(AnimatePresence, {
                                  initial: false,
                                  children: items.map((item) =>
                                    _jsxs(
                                      motion.div,
                                      {
                                        layout: true,
                                        initial: { opacity: 0, y: 10 },
                                        animate: { opacity: 1, y: 0 },
                                        exit: { opacity: 0, x: -20 },
                                        className:
                                          "flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0",
                                        children: [
                                          _jsxs("div", {
                                            className:
                                              "flex items-center gap-3",
                                            children: [
                                              _jsx(Link, {
                                                to: "/product/$slug",
                                                params: { slug: item.slug },
                                                children: _jsx("img", {
                                                  src: item.image,
                                                  alt: item.name,
                                                  className:
                                                    "h-14 w-14 sm:h-20 sm:w-20 rounded-xl border border-bk-border bg-bk-surface-alt object-cover shrink-0",
                                                }),
                                              }),
                                              _jsxs("div", {
                                                children: [
                                                  _jsx(Link, {
                                                    to: "/product/$slug",
                                                    params: { slug: item.slug },
                                                    className:
                                                      "font-semibold text-bk-ink hover:text-bk-primary transition line-clamp-1",
                                                    children: item.name,
                                                  }),
                                                  _jsx("div", {
                                                    className:
                                                      "text-xs text-bk-muted",
                                                    children: item.unit,
                                                  }),
                                                  _jsxs("div", {
                                                    className:
                                                      "mt-1 font-display text-sm font-bold text-bk-ink",
                                                    children: [
                                                      "\u20B9",
                                                      Math.round(
                                                        item.price,
                                                      ).toLocaleString("en-IN"),
                                                    ],
                                                  }),
                                                ],
                                              }),
                                            ],
                                          }),
                                          _jsxs("div", {
                                            className:
                                              "flex items-center gap-3",
                                            children: [
                                              _jsxs("div", {
                                                className:
                                                  "flex items-center rounded-full border border-bk-border bg-bk-surface-alt p-1 shrink-0",
                                                children: [
                                                  _jsx("button", {
                                                    onClick: () =>
                                                      cart.setQty(
                                                        item.id,
                                                        item.quantity - 1,
                                                      ),
                                                    className:
                                                      "grid h-7 w-7 place-items-center rounded-full hover:bg-bk-border active:scale-95 text-bk-ink",
                                                    children: _jsx(Minus, {
                                                      className: "h-3.5 w-3.5",
                                                    }),
                                                  }),
                                                  _jsx("span", {
                                                    className:
                                                      "w-8 text-center text-xs font-bold text-bk-ink",
                                                    children: item.quantity,
                                                  }),
                                                  _jsx("button", {
                                                    onClick: () =>
                                                      cart.setQty(
                                                        item.id,
                                                        item.quantity + 1,
                                                      ),
                                                    className:
                                                      "grid h-7 w-7 place-items-center rounded-full hover:bg-bk-border active:scale-95 text-bk-ink",
                                                    children: _jsx(Plus, {
                                                      className: "h-3.5 w-3.5",
                                                    }),
                                                  }),
                                                ],
                                              }),
                                              _jsx("button", {
                                                onClick: () =>
                                                  cart.remove(item.id),
                                                className:
                                                  "rounded-full p-2 text-bk-muted hover:bg-rose-50 hover:text-bk-error transition shrink-0",
                                                "aria-label": "Remove item",
                                                children: _jsx(Trash2, {
                                                  className: "h-4 w-4",
                                                }),
                                              }),
                                            ],
                                          }),
                                        ],
                                      },
                                      item.id,
                                    ),
                                  ),
                                }),
                              }),
                              _jsxs("div", {
                                className:
                                  "flex items-center justify-between rounded-xl border border-bk-border/80 bg-bk-surface p-4 shadow-sm",
                                children: [
                                  _jsxs("div", {
                                    className:
                                      "flex items-center gap-2 text-xs text-bk-muted",
                                    children: [
                                      _jsx(Truck, {
                                        className: "h-4 w-4 text-bk-success",
                                      }),
                                      _jsx("span", {
                                        children: isFreeDelivery
                                          ? "🎉 You've unlocked FREE express delivery!"
                                          : `Add ₹${499 - subtotal} more for FREE delivery`,
                                      }),
                                    ],
                                  }),
                                  _jsx(Link, {
                                    to: "/shop",
                                    className:
                                      "text-xs font-bold text-bk-primary hover:underline",
                                    children: "+ Add more items",
                                  }),
                                ],
                              }),
                            ],
                          })
                        : _jsxs("div", {
                            className: "space-y-6",
                            children: [
                              _jsxs("div", {
                                className: "bk-card rounded-2xl p-4 sm:p-6",
                                children: [
                                  _jsxs("div", {
                                    className:
                                      "flex items-center justify-between mb-4",
                                    children: [
                                      _jsxs("div", {
                                        className: "flex items-center gap-2",
                                        children: [
                                          _jsx(MapPin, {
                                            className:
                                              "h-4 w-4 text-bk-success",
                                          }),
                                          _jsx("h3", {
                                            className:
                                              "font-display text-base font-bold text-bk-ink",
                                            children: "1. Delivery Address",
                                          }),
                                        ],
                                      }),
                                      _jsx(Link, {
                                        to: "/account",
                                        search: { tab: "addresses" },
                                        className:
                                          "text-xs font-bold text-bk-primary hover:underline",
                                        children: "+ Add / Edit Addresses",
                                      }),
                                    ],
                                  }),
                                  _jsxs("div", {
                                    className: "mt-4 space-y-3",
                                    children: [
                                      addresses.length === 0 &&
                                        _jsxs("div", {
                                          className: "bk-empty-state p-8",
                                          children: [
                                            _jsx(MapPin, {
                                              className:
                                                "mx-auto h-8 w-8 text-bk-muted/40",
                                            }),
                                            _jsx("p", {
                                              className:
                                                "mt-2 text-xs font-bold text-bk-ink",
                                              children:
                                                "No delivery address yet",
                                            }),
                                            _jsx("p", {
                                              className:
                                                "mt-1 text-[11px] text-bk-muted",
                                              children:
                                                "Add your first address to place an order.",
                                            }),
                                            _jsx(Link, {
                                              to: "/account",
                                              search: { tab: "addresses" },
                                              className:
                                                "mt-3 inline-flex items-center rounded-full bg-bk-primary px-4 py-1.5 text-[11px] font-bold text-white shadow-sm hover:opacity-90",
                                              children: "+ Add Address",
                                            }),
                                          ],
                                        }),
                                      addresses.map((a) =>
                                        _jsxs(
                                          "label",
                                          {
                                            className: `flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition ${
                                              selectedAddressId === a.id
                                                ? "border-bk-primary bg-bk-primary/5 dark:bg-bk-primary/10"
                                                : "border-bk-border/80 bg-bk-surface hover:bg-bk-surface-alt"
                                            }`,
                                            children: [
                                              _jsx("input", {
                                                type: "radio",
                                                name: "deliveryAddress",
                                                checked:
                                                  selectedAddressId === a.id,
                                                onChange: () =>
                                                  setSelectedAddressId(a.id),
                                                className:
                                                  "mt-1 accent-bk-primary",
                                              }),
                                              _jsxs("div", {
                                                className: "flex-1 text-xs",
                                                children: [
                                                  _jsxs("div", {
                                                    className:
                                                      "flex items-center gap-2",
                                                    children: [
                                                      _jsx("span", {
                                                        className:
                                                          "font-bold text-bk-ink",
                                                        children: a.name,
                                                      }),
                                                      _jsx("span", {
                                                        className:
                                                          "rounded-full bg-bk-border px-2 py-0.5 text-[10px] font-bold uppercase",
                                                        children: a.type,
                                                      }),
                                                      a.isDefault &&
                                                        _jsx("span", {
                                                          className:
                                                            "text-[10px] text-bk-success font-bold",
                                                          children: "Default",
                                                        }),
                                                    ],
                                                  }),
                                                  _jsxs("p", {
                                                    className:
                                                      "mt-1 text-bk-muted leading-relaxed",
                                                    children: [
                                                      a.houseNo,
                                                      ", ",
                                                      a.street,
                                                      ", ",
                                                      a.city,
                                                      ", ",
                                                      a.state,
                                                      " -",
                                                      " ",
                                                      _jsx("strong", {
                                                        children: a.pinCode,
                                                      }),
                                                    ],
                                                  }),
                                                  _jsxs("div", {
                                                    className:
                                                      "mt-1 text-[11px] text-bk-muted",
                                                    children: [
                                                      "Mobile: ",
                                                      a.phone,
                                                    ],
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
                                ],
                              }),
                              _jsxs("div", {
                                className: "bk-card rounded-2xl p-4 sm:p-6",
                                children: [
                                  _jsxs("div", {
                                    className: "flex items-center gap-2 mb-4",
                                    children: [
                                      _jsx(CreditCard, {
                                        className: "h-4 w-4 text-bk-success",
                                      }),
                                      _jsx("h3", {
                                        className:
                                          "font-display text-base font-bold text-bk-ink",
                                        children: "2. Payment Method",
                                      }),
                                    ],
                                  }),
                                  _jsxs("div", {
                                    className: "space-y-3",
                                    children: [
                                      _jsxs("label", {
                                        className: `flex items-center justify-between rounded-xl border p-4 cursor-pointer transition ${
                                          paymentMethod === "razorpay"
                                            ? "border-bk-primary bg-bk-primary/5"
                                            : "border-bk-border/80 bg-bk-surface hover:bg-bk-surface-alt"
                                        }`,
                                        children: [
                                          _jsxs("div", {
                                            className:
                                              "flex items-center gap-3",
                                            children: [
                                              _jsx("input", {
                                                type: "radio",
                                                name: "paymentOption",
                                                checked:
                                                  paymentMethod === "razorpay",
                                                onChange: () =>
                                                  setPaymentMethod("razorpay"),
                                                className: "accent-bk-primary",
                                              }),
                                              _jsxs("div", {
                                                children: [
                                                  _jsx("div", {
                                                    className:
                                                      "font-bold text-xs text-bk-ink",
                                                    children:
                                                      "Razorpay Online Payment (UPI, Cards, NetBanking)",
                                                  }),
                                                  _jsx("div", {
                                                    className:
                                                      "text-[11px] text-bk-muted",
                                                    children:
                                                      "Instant verification & faster order dispatch",
                                                  }),
                                                ],
                                              }),
                                            ],
                                          }),
                                          _jsx("span", {
                                            className:
                                              "rounded-full bg-bk-primary/10 px-2 py-0.5 text-[10px] font-bold text-bk-success",
                                            children: "Recommended",
                                          }),
                                        ],
                                      }),
                                      _jsx("label", {
                                        className: `flex items-center justify-between rounded-xl border p-4 cursor-pointer transition ${
                                          paymentMethod === "cod"
                                            ? "border-bk-primary bg-bk-primary/5"
                                            : "border-bk-border/80 bg-bk-surface hover:bg-bk-surface-alt"
                                        }`,
                                        children: _jsxs("div", {
                                          className: "flex items-center gap-3",
                                          children: [
                                            _jsx("input", {
                                              type: "radio",
                                              name: "paymentOption",
                                              checked: paymentMethod === "cod",
                                              onChange: () =>
                                                setPaymentMethod("cod"),
                                              className: "accent-bk-primary",
                                            }),
                                            _jsxs("div", {
                                              children: [
                                                _jsx("div", {
                                                  className:
                                                    "font-bold text-xs text-bk-ink",
                                                  children:
                                                    "Cash on Delivery (COD)",
                                                }),
                                                _jsx("div", {
                                                  className:
                                                    "text-[11px] text-bk-muted",
                                                  children:
                                                    "Pay with cash or UPI at your doorstep",
                                                }),
                                              ],
                                            }),
                                          ],
                                        }),
                                      }),
                                    ],
                                  }),
                                ],
                              }),
                            ],
                          }),
                  }),
                  _jsxs("div", {
                    className: "space-y-4",
                    children: [
                      _jsxs("div", {
                        className: "bk-card rounded-2xl p-5",
                        children: [
                          _jsxs("div", {
                            className:
                              "flex items-center gap-2 text-xs font-bold text-bk-ink",
                            children: [
                              _jsx(Tag, {
                                className: "h-4 w-4 text-amber-500",
                              }),
                              _jsx("span", { children: "Apply Coupons" }),
                            ],
                          }),
                          appliedCoupon
                            ? _jsxs("div", {
                                className:
                                  "mt-3 flex items-center justify-between rounded-xl border border-bk-primary/30 bg-bk-primary/5 p-3 text-xs",
                                children: [
                                  _jsxs("div", {
                                    children: [
                                      _jsxs("span", {
                                        className: "font-bold text-bk-success",
                                        children: [appliedCoupon, " applied"],
                                      }),
                                      _jsxs("div", {
                                        className: "text-[11px] text-bk-muted",
                                        children: [
                                          "You saved \u20B9",
                                          discountAmount,
                                        ],
                                      }),
                                    ],
                                  }),
                                  _jsx("button", {
                                    onClick: removeCoupon,
                                    className:
                                      "font-bold text-bk-error hover:underline",
                                    children: "Remove",
                                  }),
                                ],
                              })
                            : _jsxs("div", {
                                className: "mt-3 flex gap-2",
                                children: [
                                  _jsx("input", {
                                    value: couponCode,
                                    onChange: (e) =>
                                      setCouponCode(
                                        e.target.value.toUpperCase(),
                                      ),
                                    placeholder: "e.g. FLIPKART50",
                                    className:
                                      "bk-input h-9 flex-1 text-xs uppercase",
                                  }),
                                  _jsx(Button, {
                                    type: "button",
                                    size: "sm",
                                    onClick: () => applyCoupon(),
                                    className:
                                      "rounded-xl bg-bk-primary text-white font-bold text-xs px-3",
                                    children: "Apply",
                                  }),
                                ],
                              }),
                          _jsx("div", {
                            className: "mt-3 flex flex-wrap gap-1.5",
                            children: coupons.map((c) =>
                              _jsx(
                                "button",
                                {
                                  onClick: () => applyCoupon(c.code),
                                  className:
                                    "rounded-full border border-dashed border-bk-border bg-bk-surface-alt px-2.5 py-1 text-[11px] font-semibold text-bk-muted hover:border-bk-primary hover:text-bk-primary",
                                  children: c.code,
                                },
                                c.code,
                              ),
                            ),
                          }),
                        ],
                      }),
                      _jsxs("div", {
                        className: "bk-card rounded-2xl p-6 space-y-3",
                        children: [
                          _jsxs("h3", {
                            className:
                              "font-display text-sm font-bold border-b border-bk-border/60 pb-3 text-bk-ink",
                            children: ["Price Details (", count, " items)"],
                          }),
                          _jsxs("div", {
                            className: "space-y-2 text-xs",
                            children: [
                              _jsxs("div", {
                                className: "flex justify-between",
                                children: [
                                  _jsx("span", {
                                    className: "text-bk-muted",
                                    children: "Total MRP / Subtotal",
                                  }),
                                  _jsxs("span", {
                                    className: "font-semibold text-bk-ink",
                                    children: [
                                      "\u20B9",
                                      Math.round(subtotal).toLocaleString(
                                        "en-IN",
                                      ),
                                    ],
                                  }),
                                ],
                              }),
                              discountAmount > 0 &&
                                _jsxs("div", {
                                  className:
                                    "flex justify-between text-bk-success font-semibold",
                                  children: [
                                    _jsx("span", {
                                      children: "Coupon Discount",
                                    }),
                                    _jsxs("span", {
                                      children: ["-\u20B9", discountAmount],
                                    }),
                                  ],
                                }),
                              _jsxs("div", {
                                className: "flex justify-between",
                                children: [
                                  _jsx("span", {
                                    className: "text-bk-muted",
                                    children: "Express Delivery Fee",
                                  }),
                                  _jsx("span", {
                                    className: "font-semibold text-bk-ink",
                                    children:
                                      deliveryFee === 0
                                        ? _jsx("span", {
                                            className: "text-bk-success",
                                            children: "FREE",
                                          })
                                        : `₹${deliveryFee}`,
                                  }),
                                ],
                              }),
                              _jsx("div", {
                                className: "my-2 h-px bg-bk-border/60",
                              }),
                              _jsxs("div", {
                                className: "flex justify-between text-sm",
                                children: [
                                  _jsx("span", {
                                    className: "font-bold text-bk-ink",
                                    children: "Total Payable Amount",
                                  }),
                                  _jsxs("span", {
                                    className:
                                      "font-display font-extrabold text-bk-ink text-lg",
                                    children: [
                                      "\u20B9",
                                      Math.round(total).toLocaleString("en-IN"),
                                    ],
                                  }),
                                ],
                              }),
                            ],
                          }),
                          _jsx("div", {
                            className: "pt-2",
                            children:
                              step === 1
                                ? _jsxs(Button, {
                                    onClick: () => setStep(2),
                                    className:
                                      "h-12 w-full rounded-full bg-gradient-to-r from-bk-primary to-emerald-500 font-bold text-white shadow-md shadow-bk-primary/25 transition hover:scale-[1.02]",
                                    children: [
                                      _jsx("span", {
                                        children: "Proceed to Checkout",
                                      }),
                                      _jsx(ArrowRight, {
                                        className: "h-4 w-4 ml-1",
                                      }),
                                    ],
                                  })
                                : _jsxs(Button, {
                                    onClick: handleConfirmOrder,
                                    disabled: placing,
                                    className:
                                      "h-12 w-full rounded-full bg-gradient-to-r from-bk-primary to-emerald-500 font-bold text-white shadow-md shadow-bk-primary/25 transition hover:scale-[1.02]",
                                    children: [
                                      _jsx(Lock, {
                                        className: "h-4 w-4 mr-1.5",
                                      }),
                                      _jsx("span", {
                                        children: placing
                                          ? "Authorizing Order..."
                                          : `Pay ₹${Math.round(total).toLocaleString("en-IN")}`,
                                      }),
                                    ],
                                  }),
                          }),
                          _jsxs("div", {
                            className:
                              "flex items-center justify-center gap-1.5 pt-1 text-[11px] text-bk-muted text-center",
                            children: [
                              _jsx(ShieldCheck, {
                                className: "h-3.5 w-3.5 text-bk-success",
                              }),
                              _jsx("span", {
                                children: "100% Safe & Secure Payments",
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
        ],
      }),
      items.length > 0 &&
        _jsxs("div", {
          className:
            "fixed bottom-16 sm:hidden left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-4 py-2.5 flex items-center justify-between gap-3 shadow-lg",
          children: [
            _jsxs("div", {
              children: [
                _jsxs("div", {
                  className:
                    "text-[10px] text-slate-500 uppercase font-bold tracking-wider",
                  children: ["Total (", count, " items)"],
                }),
                _jsxs("div", {
                  className: "font-display text-base font-black text-slate-900",
                  children: [
                    "\u20B9",
                    Math.round(total).toLocaleString("en-IN"),
                  ],
                }),
              ],
            }),
            _jsx("div", {
              children:
                step === 1
                  ? _jsxs(Button, {
                      onClick: () => setStep(2),
                      className:
                        "h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-md active:scale-95 transition",
                      children: [
                        _jsx("span", { children: "Checkout" }),
                        _jsx(ArrowRight, { className: "h-3.5 w-3.5 ml-1" }),
                      ],
                    })
                  : _jsxs(Button, {
                      onClick: handleConfirmOrder,
                      disabled: placing,
                      className:
                        "h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-md active:scale-95 transition",
                      children: [
                        _jsx(Lock, { className: "h-3.5 w-3.5 mr-1" }),
                        _jsx("span", {
                          children: placing ? "Authorizing..." : "Pay Now",
                        }),
                      ],
                    }),
            }),
          ],
        }),
      _jsx(Footer, {}),
    ],
  });
}
