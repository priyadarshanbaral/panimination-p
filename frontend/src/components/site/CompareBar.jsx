import { Link, useRouterState } from "@tanstack/react-router";
import { Scale, X, ArrowRight } from "lucide-react";
import { compareStore, useCompare } from "@/lib/compare-store";

const FALLBACK_IMG =
  "/images/marketplace/marketplace_electronics_desk_1795846689328.jpg";

export function CompareBar() {
  const { items, max } = useCompare();
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;

  if (items.length === 0 || pathname === "/compare") {
    return null;
  }

  return (
    <div className="fixed bottom-16 md:bottom-4 left-1/2 z-35 w-[calc(100%-1.5rem)] max-w-3xl -translate-x-1/2">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
            <Scale className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-900 tabular-nums">
              Compare ({items.length}/{max})
            </div>
            <div className="text-[10px] text-slate-500 hidden sm:block">
              Side-by-side specs, pricing & ratings
            </div>
          </div>

          <div className="flex items-center gap-1.5 ml-1 overflow-x-auto scrollbar-none">
            {items.map((item) => (
              <div
                key={item.id}
                className="relative group h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-slate-50 overflow-hidden"
                title={item.name}
              >
                <img
                  src={(item.images && item.images[0]) || FALLBACK_IMG}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => compareStore.remove(item.id)}
                  aria-label={`Remove ${item.name} from compare`}
                  className="absolute inset-0 grid place-items-center bg-slate-900/60 text-white opacity-0 group-hover:opacity-100 transition"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => compareStore.clear()}
            className="rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 whitespace-nowrap"
          >
            Clear
          </button>
          <Link
            to="/compare"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-600 transition whitespace-nowrap shrink-0"
          >
            <span>Compare Now</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
