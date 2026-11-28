import {
  jsx as _jsx,
  jsxs as _jsxs,
  Fragment as _Fragment,
} from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Send, Sparkles, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
const STORAGE_KEY = "basketo-ai-chat";
function loadMessages() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
const transport = new DefaultChatTransport({ api: "/api/chat" });
export function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [requestError, setRequestError] = useState(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const hydratedChatRef = useRef(false);
  const { messages, sendMessage, status, setMessages, error, clearError } =
    useChat({
      id: "basketo-assistant",
      messages: [],
      transport,
    });
  const isLoading = status === "submitted" || status === "streaming";
  useEffect(() => {
    if (!hydratedChatRef.current) {
      hydratedChatRef.current = true;
      const saved = loadMessages();
      if (Array.isArray(saved) && saved.length > 0) {
        setMessages(saved);
        return;
      }
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages, setMessages]);
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, status]);
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open, messages.length, status]);
  async function handleSubmit(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;
    setInput("");
    clearError();
    setRequestError(null);
    try {
      await sendMessage({ text });
    } catch (error) {
      console.error("[assistant] Request failed:", error);
      setRequestError(
        error instanceof Error
          ? error.message
          : "The assistant request failed.",
      );
    }
  }
  function clear() {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
  }
  return _jsxs(_Fragment, {
    children: [
      _jsx(motion.button, {
        initial: { scale: 0 },
        animate: { scale: 1 },
        whileHover: { scale: 1.05 },
        onClick: () => setOpen((v) => !v),
        className:
          "bk-ai-launcher fixed bottom-18 right-4 sm:bottom-6 sm:right-6 z-40 grid h-12 w-12 sm:h-14 sm:w-14 place-items-center rounded-full bg-linear-to-r from-emerald-600 to-emerald-500 text-white shadow-xl hover:shadow-emerald-600/30 transition-all active:scale-95",
        "aria-label": open ? "Close AI assistant" : "Open AI assistant",
        "aria-expanded": open,
        children: open
          ? _jsx(X, { className: "h-5 w-5 sm:h-6 sm:w-6" })
          : _jsx(MessageCircle, { className: "h-5 w-5 sm:h-6 sm:w-6" }),
      }),
      _jsx(AnimatePresence, {
        children:
          open &&
          _jsxs(motion.div, {
            initial: { opacity: 0, y: 20, scale: 0.95 },
            animate: { opacity: 1, y: 0, scale: 1 },
            exit: { opacity: 0, y: 20, scale: 0.95 },
            transition: { duration: 0.2 },
            className:
              "bk-ai-panel fixed bottom-24 right-4 sm:bottom-24 sm:right-6 z-50 flex h-[560px] max-h-[75vh] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl",
            children: [
              _jsxs("div", {
                className:
                  "flex items-center justify-between border-b border-border bg-linear-to-r from-emerald-50 via-white to-amber-50 px-4 py-3",
                children: [
                  _jsxs("div", {
                    className: "flex items-center gap-2",
                    children: [
                      _jsx("div", {
                        className:
                          "grid h-9 w-9 place-items-center rounded-xl gradient-leaf text-primary-foreground",
                        children: _jsx(Sparkles, { className: "h-4 w-4" }),
                      }),
                      _jsxs("div", {
                        children: [
                          _jsx("div", {
                            className: "font-display text-sm font-bold",
                            children: "Basketo Assistant",
                          }),
                          _jsx("div", {
                            className: "text-xs text-muted-foreground",
                            children: "Catalog + project expert",
                          }),
                        ],
                      }),
                    ],
                  }),
                  messages.length > 0 &&
                    _jsx("button", {
                      onClick: clear,
                      className:
                        "text-xs text-muted-foreground hover:text-foreground",
                      children: "Clear",
                    }),
                ],
              }),
              _jsxs("div", {
                ref: scrollRef,
                className: "flex-1 space-y-3 overflow-y-auto px-4 py-4",
                children: [
                  messages.length === 0 &&
                    _jsxs("div", {
                      className: "space-y-3 py-6 text-center",
                      children: [
                        _jsx(Sparkles, {
                          className: "mx-auto h-8 w-8 text-emerald-600",
                        }),
                        _jsx("p", {
                          className: "text-sm text-muted-foreground",
                          children:
                            "Hi! I'm your Basketo concierge \u2014 ask me about products, prices, delivery, refunds, your account, or anything about the project.",
                        }),
                        _jsx("div", {
                          className: "flex flex-wrap justify-center gap-2",
                          children: [
                            "Show top-rated groceries",
                            "Compare smartphones under ₹30,000",
                            "How does Basketo store account data?",
                            "Explain the project's tech stack",
                          ].map((s) =>
                            _jsx(
                              "button",
                              {
                                onClick: () => sendMessage({ text: s }),
                                className:
                                  "rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1 text-xs font-medium text-emerald-800 transition hover:border-emerald-400 hover:bg-emerald-100",
                                children: s,
                              },
                              s,
                            ),
                          ),
                        }),
                      ],
                    }),
                  messages.map((m) => {
                    const text = m.parts
                      .map((p) => (p.type === "text" ? p.text : ""))
                      .join("");
                    const tools = m.parts.filter((p) =>
                      p.type.startsWith("tool-"),
                    );
                    return _jsx(
                      "div",
                      {
                        className: `flex ${m.role === "user" ? "justify-end" : "justify-start"}`,
                        children: _jsxs("div", {
                          className: `max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                            m.role === "user"
                              ? "bg-linear-to-br from-emerald-600 to-teal-700 text-white shadow-md shadow-emerald-900/10"
                              : "border border-slate-100 bg-slate-50 text-foreground shadow-sm"
                          }`,
                          children: [
                            tools.length > 0 &&
                              m.role !== "user" &&
                              _jsx("div", {
                                className: "mb-1 text-xs italic opacity-70",
                                children:
                                  "\uD83D\uDD0E Searching catalog\u2026",
                              }),
                            text &&
                              _jsx("div", {
                                className:
                                  "prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-a:text-primary",
                                children: _jsx(ReactMarkdown, {
                                  children: text,
                                }),
                              }),
                          ],
                        }),
                      },
                      m.id,
                    );
                  }),
                  (error || requestError) &&
                    _jsxs("div", {
                      className:
                        "rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900",
                      role: "alert",
                      children: [
                        _jsx("p", {
                          className: "font-bold",
                          children: "The assistant could not respond.",
                        }),
                        _jsx("p", {
                          className: "mt-1 break-words",
                          children: requestError || error?.message,
                        }),
                        _jsx("p", {
                          className: "mt-1 text-rose-800",
                          children:
                            "Check that the server has a valid GEMINI_API_KEY or LOVABLE_API_KEY and restart it.",
                        }),
                        _jsx("button", {
                          type: "button",
                          onClick: () => {
                            clearError();
                            setRequestError(null);
                          },
                          className: "mt-2 font-bold underline",
                          children: "Dismiss",
                        }),
                      ],
                    }),
                  isLoading &&
                    _jsx("div", {
                      className: "flex justify-start",
                      children: _jsx("div", {
                        className: "rounded-2xl bg-muted px-3 py-2 text-sm",
                        children: _jsxs("span", {
                          className: "inline-flex gap-1",
                          children: [
                            _jsx("span", {
                              className:
                                "h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]",
                            }),
                            _jsx("span", {
                              className:
                                "h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]",
                            }),
                            _jsx("span", {
                              className:
                                "h-2 w-2 animate-bounce rounded-full bg-primary",
                            }),
                          ],
                        }),
                      }),
                    }),
                ],
              }),
              _jsxs("form", {
                onSubmit: handleSubmit,
                className: "flex gap-2 border-t border-border p-3",
                children: [
                  _jsx("input", {
                    ref: inputRef,
                    value: input,
                    onChange: (e) => setInput(e.target.value),
                    placeholder: "Ask for a product, price, or category...",
                    "aria-label": "Ask the Basketo shopping assistant",
                    className:
                      "h-10 flex-1 rounded-full border border-border bg-background px-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20",
                  }),
                  _jsx("button", {
                    type: "submit",
                    disabled: !input.trim() || isLoading,
                    className:
                      "grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-50",
                    children: _jsx(Send, { className: "h-4 w-4" }),
                  }),
                ],
              }),
            ],
          }),
      }),
    ],
  });
}
