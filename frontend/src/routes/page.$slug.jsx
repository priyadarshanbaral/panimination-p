import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { getPage } from "@backend/functions/pages.functions";
import { ArrowLeft } from "lucide-react";
const pageQO = (slug) =>
  queryOptions({
    queryKey: ["page", slug],
    queryFn: () => getPage({ data: { slug } }),
  });
export const Route = createFileRoute("/page/$slug")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(pageQO(params.slug));
    if (!p) throw notFound();
  },
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.replace(/-/g, " ")} — Basketo` },
      {
        name: "description",
        content: "Basketo — farm-fresh groceries delivered.",
      },
    ],
  }),
  errorComponent: ({ error }) =>
    _jsxs("div", {
      className: "min-h-screen bg-background",
      children: [
        _jsx(Navbar, {}),
        _jsxs("div", {
          className: "mx-auto max-w-xl px-6 py-32 text-center",
          children: [
            _jsx("h1", {
              className: "font-display text-3xl font-bold",
              children: "Something went wrong",
            }),
            _jsx("p", {
              className: "mt-2 text-muted-foreground",
              children: error instanceof Error ? error.message : String(error),
            }),
            _jsx(Link, {
              to: "/",
              className: "mt-4 inline-block text-primary",
              children: "\u2190 Back home",
            }),
          ],
        }),
      ],
    }),
  notFoundComponent: () =>
    _jsxs("div", {
      className: "min-h-screen bg-background",
      children: [
        _jsx(Navbar, {}),
        _jsxs("div", {
          className: "mx-auto max-w-xl px-6 py-32 text-center",
          children: [
            _jsx("h1", {
              className: "font-display text-3xl font-bold",
              children: "Page not found",
            }),
            _jsx(Link, {
              to: "/",
              className: "mt-4 inline-block text-primary",
              children: "\u2190 Back home",
            }),
          ],
        }),
      ],
    }),
  component: ContentPage,
});
function ContentPage() {
  const { slug } = Route.useParams();
  const { data: page } = useSuspenseQuery(pageQO(slug));
  if (!page) return null;
  return _jsxs("div", {
    className: "min-h-screen bg-background",
    children: [
      _jsx(Navbar, {}),
      _jsxs("div", {
        className: "mx-auto max-w-3xl px-6 py-16",
        children: [
          _jsxs(Link, {
            to: "/",
            className:
              "inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
            children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), " Back home"],
          }),
          _jsx(motion.h1, {
            initial: { opacity: 0, y: 10 },
            animate: { opacity: 1, y: 0 },
            className: "mt-6 font-display text-4xl font-bold md:text-5xl",
            children: page.title,
          }),
          page.subtitle &&
            _jsx("p", {
              className: "mt-3 text-lg text-muted-foreground",
              children: page.subtitle,
            }),
          _jsx("div", {
            className: "mt-10 space-y-8",
            children: page.sections.map((s, i) =>
              _jsxs(
                motion.section,
                {
                  initial: { opacity: 0, y: 12 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true },
                  transition: { delay: i * 0.05 },
                  className:
                    "rounded-3xl border border-border bg-card p-6 md:p-8",
                  children: [
                    _jsx("h2", {
                      className: "font-display text-xl font-bold md:text-2xl",
                      children: s.heading,
                    }),
                    s.heading === "Founder & CEO"
                      ? _jsxs("div", {
                          className:
                            "mt-3 space-y-2 leading-relaxed text-muted-foreground",
                          children: [
                            _jsx("p", { children: s.body }),
                            _jsx("a", {
                              className:
                                "inline-flex font-semibold text-emerald-700 underline-offset-4 hover:underline",
                              href: "mailto:priyadarshanbaral@gmail.com",
                              children: "priyadarshanbaral@gmail.com",
                            }),
                          ],
                        })
                      : s.heading === "Leadership & Business Inquiries"
                        ? _jsxs("div", {
                            className:
                              "mt-3 space-y-2 leading-relaxed text-muted-foreground",
                            children: [
                              _jsx("p", { children: s.body }),
                              _jsx("a", {
                                className:
                                  "inline-flex font-semibold text-emerald-700 underline-offset-4 hover:underline",
                                href: "mailto:priyadarshanbaral@gmail.com",
                                children: "priyadarshanbaral@gmail.com",
                              }),
                            ],
                          })
                        : _jsx("p", {
                            className:
                              "mt-3 whitespace-pre-line leading-relaxed text-muted-foreground",
                            children: s.body,
                          }),
                  ],
                },
                i,
              ),
            ),
          }),
        ],
      }),
      _jsx(Footer, {}),
    ],
  });
}
