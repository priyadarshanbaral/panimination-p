import {
  jsx as _jsx,
  jsxs as _jsxs,
  Fragment as _Fragment,
} from "react/jsx-runtime";
import { useState } from "react";
import {
  MessageCircle,
  Send,
  Bot,
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ShieldCheck,
  Truck,
  User,
  MapPin,
  Clock,
  Package,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function fmtInr(n) {
  return Number(n ?? 0).toLocaleString("en-IN");
}

function daysBetween(createdAt, deliveredAt) {
  if (!createdAt || !deliveredAt) return null;
  const a = new Date(createdAt).getTime();
  const b = new Date(deliveredAt).getTime();
  return Math.max(0, Math.round((b - a) / (1000 * 60 * 60 * 24)));
}

function deliveryAgentFromOrder(o) {
  const evt = (o?.shipment?.events ?? []).find(
    (e) => e.status === "OUT_FOR_DELIVERY" || e.status === "DELIVERED",
  );
  if (evt && evt.location && evt.location.includes("executive")) {
    const m = evt.location.match(/executive ([^+]+)/);
    return m ? m[1].trim() : "Delivery Partner";
  }
  return "Delivery Partner";
}

export function Chatbot({ analytics, allOrders }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "bot",
      text: "Hello! I'm your Basketo Admin Assistant. Ask about profit & loss, product orders, delivery times, delivery agents, or customer details.",
    },
  ]);

  const totals = analytics?.totals ?? {};
  const customers = analytics?.customers ?? [];
  const topProducts = analytics?.topProducts ?? [];
  const salesByDay = analytics?.salesByDay ?? [];
  const statusBreakdown = analytics?.statusBreakdown ?? [];

  const profitDiagram = () => {
    const revenue = totals.grossRevenue ?? 0;
    const profit = totals.estimatedProfit ?? 0;
    const cost = revenue - profit;
    const margin = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;

    const lines = [];
    lines.push("═══ PROFIT & LOSS DIAGRAM ═══");
    lines.push(`Gross Revenue : ₹${fmtInr(revenue)}  ████████████████ 100%`);
    const pBar = Math.floor((margin / 100) * 16);
    lines.push(
      `Estimated Profit: ₹${fmtInr(profit)}  █${"█".repeat(Math.max(0, pBar - 1))}${" ".repeat(Math.max(0, 16 - pBar))} ${margin}%`,
    );
    const cBar = Math.floor(((100 - margin) / 100) * 16);
    lines.push(
      `Cost / Loss     : ₹${fmtInr(cost)}  █${"█".repeat(Math.max(0, cBar - 1))}${" ".repeat(Math.max(0, 16 - cBar))} ${100 - margin}%`,
    );
    lines.push(
      `Margin: ${margin}% | Net Profit: ₹${fmtInr(profit)} | Orders: ${totals.validOrders ?? 0}`,
    );
    lines.push("══════════════════════════════");
    return lines.join("\n");
  };

  const getBotResponse = (text) => {
    const t = text.toLowerCase();

    if (
      t.includes("profit") ||
      t.includes("loss") ||
      t.includes("pl") ||
      t.includes("pnl")
    ) {
      return profitDiagram();
    }

    if (t.includes("revenue")) {
      return `📈 REVENUE SUMMARY\nGross Revenue: ₹${fmtInr(totals.grossRevenue)}\nNet Profit: ₹${fmtInr(totals.estimatedProfit)}\nValid Orders: ${totals.validOrders ?? 0}\nTotal Units Sold: ${totals.totalUnitsSold ?? 0}\nAvg Order Value: ₹${fmtInr(totals.averageOrderValue)}\nMargin: ${totals.marginPercent ?? 18}%\n\n${profitDiagram()}`;
    }

    if (
      t.includes("product") ||
      t.includes("top product") ||
      t.includes("best selling")
    ) {
      if (!topProducts.length) return "No product sales data available yet.";
      const lines = ["🏆 TOP PRODUCTS SOLD", ""];
      topProducts.slice(0, 10).forEach((p, i) => {
        lines.push(
          `${i + 1}. ${p.name}\n   Units: ${p.units} | Revenue: ₹${fmtInr(p.revenue)}`,
        );
      });
      return lines.join("\n");
    }

    if (t.includes("customer") || t.includes("user") || t.includes("buyer")) {
      if (!customers.length) return "No customer data available yet.";
      const lines = ["👥 TOP CUSTOMERS BY SPENDING", ""];
      customers.slice(0, 10).forEach((c, i) => {
        lines.push(
          `${i + 1}. ${c.name} (${c.email || "no email"})\n   Orders: ${c.orders} | Spent: ₹${fmtInr(c.spent)}`,
        );
      });
      return lines.join("\n");
    }

    if (
      t.includes("order") ||
      t.includes("delivery") ||
      t.includes("shipped")
    ) {
      const valid = (allOrders ?? []).filter(
        (o) => o.status !== "cancelled" && o.status !== "returned",
      );
      const delivered = valid.filter((o) => o.status === "delivered");
      const lines = [
        "📦 ORDER & DELIVERY SUMMARY",
        `Total Orders: ${valid.length}`,
        `Delivered: ${delivered.length}`,
        `Pending/Processing: ${valid.filter((o) => o.status !== "delivered").length}`,
        "",
        "RECENT DELIVERED ORDERS:",
      ];
      delivered.slice(0, 8).forEach((o) => {
        const days = daysBetween(o.createdAt, o.deliveredAt);
        const agent = deliveryAgentFromOrder(o);
        const city =
          o.shippingAddress?.city || o.shippingAddress?.address || "Unknown";
        const itemNames = (o.items ?? [])
          .map((it) => it.name || "Item")
          .join(", ");
        lines.push(
          `#${o.id} | ${o.customerName} | ${city}\n   Item: ${itemNames}\n   Delivery: ${days ?? "N/A"} days | Agent: ${agent}\n   Total: ₹${fmtInr(o.total)}`,
        );
      });
      return lines.join("\n");
    }

    if (
      t.includes("delivery agent") ||
      t.includes("agent") ||
      t.includes("rider")
    ) {
      const delivered = (allOrders ?? []).filter(
        (o) => o.status === "delivered",
      );
      const agentMap = new Map();
      delivered.forEach((o) => {
        const agent = deliveryAgentFromOrder(o);
        const days = daysBetween(o.createdAt, o.deliveredAt);
        const cur = agentMap.get(agent) || {
          count: 0,
          totalDays: 0,
          orders: [],
        };
        cur.count += 1;
        if (days !== null) cur.totalDays += days;
        cur.orders.push({ id: o.id, customer: o.customerName, days });
        agentMap.set(agent, cur);
      });
      const lines = ["🚚 DELIVERY AGENT PERFORMANCE", ""];
      agentMap.forEach((data, agent) => {
        const avg = data.count ? Math.round(data.totalDays / data.count) : 0;
        lines.push(`${agent}: ${data.count} deliveries, avg ${avg} days`);
        data.orders.slice(0, 3).forEach((ord) => {
          lines.push(`   #${ord.id} - ${ord.customer} - ${ord.days} days`);
        });
      });
      return lines.join("\n");
    }

    if (t.includes("hello") || t.includes("hi") || t.includes("hey")) {
      return "Hello! I'm your Basketo Admin Assistant. I can show:\n• Profit & Loss diagram\n• Revenue summary\n• Top products & which users ordered them\n• Customer order details & locations\n• Delivery times & delivery agent performance\nJust ask!";
    }

    if (t.includes("help") || t.includes("menu")) {
      return `🤖 ADMIN CHATBOT MENU\n• "Profit" — Profit & loss diagram\n• "Revenue" — Revenue summary\n• "Products" — Top products & buyer details\n• "Customers" — Top customers by spending\n• "Orders" — Order & delivery details with agents\n• "Agent" — Delivery agent performance`;
    }

    return `I can help with profit/loss, products, customers, orders, and delivery agents.\n\n${profitDiagram()}`;
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = { id: Date.now(), type: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTimeout(() => {
      const botText = getBotResponse(input);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, type: "bot", text: botText },
      ]);
    }, 400);
  };

  return _jsxs(_Fragment, {
    children: [
      _jsx("button", {
        onClick: () => setIsOpen(!isOpen),
        className:
          "fixed bottom-6 right-6 z-50 rounded-full bg-emerald-600 p-3 shadow-lg text-white transition hover:bg-emerald-700 active:scale-95",
        "aria-label": "Open Admin Chatbot",
        children: _jsx(Bot, { className: "h-6 w-6" }),
      }),
      isOpen &&
        _jsxs("div", {
          className:
            "fixed bottom-6 right-6 z-50 w-96 rounded-3xl border border-border bg-card shadow-2xl flex flex-col overflow-hidden",
          children: [
            _jsxs("div", {
              className:
                "flex items-center justify-between border-b border-border/60 bg-muted/50 p-3",
              children: [
                _jsxs("div", {
                  className: "flex items-center gap-2",
                  children: [
                    _jsx(Bot, { className: "h-5 w-5 text-emerald-600" }),
                    _jsx("h3", {
                      className: "font-bold text-sm text-foreground",
                      children: "Admin Assistant",
                    }),
                  ],
                }),
                _jsx("button", {
                  onClick: () => setIsOpen(false),
                  className:
                    "rounded-sm p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition",
                  children: _jsx("span", {
                    className: "sr-only",
                    children: "Close chat",
                  }),
                }),
              ],
            }),
            _jsxs("div", {
              className:
                "flex-1 overflow-y-auto p-4 space-y-3 font-mono text-xs",
              children: messages.map((m) =>
                _jsxs(
                  "div",
                  {
                    className: `flex gap-3 max-w-[90%] ${m.type === "user" ? "ml-auto text-right" : "mr-auto text-left"}`,
                    children: [
                      m.type === "bot" &&
                        _jsx("div", {
                          className: "rounded-full bg-emerald-100 p-1.5",
                          children: _jsx(Bot, {
                            className: "h-4 w-4 text-emerald-600",
                          }),
                        }),
                      _jsxs("div", {
                        className: `rounded-2xl p-3 leading-relaxed shadow-sm whitespace-pre-wrap break-words ${
                          m.type === "user"
                            ? "bg-primary text-primary-foreground text-right"
                            : "bg-muted text-foreground text-left"
                        }`,
                        children: m.text,
                      }),
                    ],
                  },
                  m.id,
                ),
              ),
            }),
            _jsxs("form", {
              onSubmit: handleSend,
              className:
                "border-t border-border/60 p-3 bg-card/80 backdrop-blur",
              children: [
                _jsxs("div", {
                  className: "flex gap-2",
                  children: [
                    _jsx(Input, {
                      value: input,
                      onChange: (e) => setInput(e.target.value),
                      placeholder:
                        "Ask about profit, orders, delivery agents...",
                      className: "flex-1 text-xs py-1.5",
                    }),
                    _jsx(Button, {
                      type: "submit",
                      size: "sm",
                      className: "bg-emerald-600 text-white text-xs px-3",
                      children: _jsx(Send, { className: "h-4 w-4" }),
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
    ],
  });
}
