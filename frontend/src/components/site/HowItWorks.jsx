import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { Search, ShoppingBag, Truck } from "lucide-react";
const STEPS = [
  {
    icon: Search,
    title: "Pick your basket",
    desc: "Browse thousands of hand-picked essentials from local farms and stores.",
    grad: "from-emerald-400 via-emerald-500 to-teal-600",
    ring: "shadow-emerald-500/30",
  },
  {
    icon: ShoppingBag,
    title: "Checkout in a tap",
    desc: "Secure payments, saved addresses and instant order confirmation.",
    grad: "from-amber-400 via-orange-500 to-rose-500",
    ring: "shadow-orange-500/30",
  },
  {
    icon: Truck,
    title: "Delivered in 15 min",
    desc: "Track your Basketo rider live from store to your doorstep.",
    grad: "from-sky-400 via-blue-500 to-indigo-600",
    ring: "shadow-blue-500/30",
  },
];
export function HowItWorks() {
  return _jsxs("section", {
    className: "mx-auto max-w-7xl px-6 py-16",
    children: [
      _jsxs("div", {
        className: "text-center",
        children: [
          _jsx("span", {
            className:
              "inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary",
            children: "How Basketo works",
          }),
          _jsx("h2", {
            className: "mt-3 font-display text-3xl font-bold md:text-4xl",
            children: "Three taps to fresh",
          }),
          _jsx("p", {
            className: "mt-1 text-muted-foreground",
            children: "From craving to kitchen in under fifteen minutes.",
          }),
        ],
      }),
      _jsx("div", {
        className: "mt-10 grid gap-5 md:grid-cols-3",
        children: STEPS.map((s, i) =>
          _jsxs(
            motion.div,
            {
              initial: { opacity: 0, y: 24 },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true },
              transition: { delay: i * 0.1 },
              whileHover: { y: -6 },
              className:
                "group relative overflow-hidden rounded-3xl border border-border/60 bg-card p-6 shadow-sm transition hover:shadow-xl",
              children: [
                _jsx("span", {
                  className:
                    "pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br opacity-20 blur-2xl transition group-hover:opacity-40 group-hover:scale-125",
                  style: {
                    backgroundImage:
                      "linear-gradient(135deg, currentColor, currentColor)",
                  },
                }),
                _jsx("div", {
                  className: `inline-grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${s.grad} text-white shadow-lg ${s.ring}`,
                  children: _jsx(s.icon, { className: "h-6 w-6" }),
                }),
                _jsx("div", {
                  className: "mt-4 flex items-center gap-2",
                  children: _jsxs("span", {
                    className:
                      "font-display text-xs font-bold text-muted-foreground",
                    children: ["STEP 0", i + 1],
                  }),
                }),
                _jsx("h3", {
                  className: "mt-1 font-display text-xl font-bold",
                  children: s.title,
                }),
                _jsx("p", {
                  className: "mt-2 text-sm text-muted-foreground",
                  children: s.desc,
                }),
              ],
            },
            s.title,
          ),
        ),
      }),
    ],
  });
}
