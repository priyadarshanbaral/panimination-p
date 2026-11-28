import { Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { BRAND_NAME, BrandLogo } from "@/components/site/BrandLogo";
import { ShieldCheck, Truck, Zap, Lock } from "lucide-react";

const COLUMNS = [
  {
    title: "Departments",
    links: [
      {
        label: "Fashion & Clothing",
        to: "/shop",
        search: { department: "fashion" },
      },
      {
        label: "Electronics & Laptops",
        to: "/shop",
        search: { department: "electronics" },
      },
      {
        label: "Home & Kitchen",
        to: "/shop",
        search: { department: "home-kitchen" },
      },
      {
        label: "Beauty & Personal Care",
        to: "/shop",
        search: { department: "beauty" },
      },
      {
        label: "Sports & Fitness",
        to: "/shop",
        search: { department: "sports" },
      },
      {
        label: "Footwear & Accessories",
        to: "/shop",
        search: { department: "footwear" },
      },
      {
        label: "Fresh Groceries",
        to: "/shop",
        search: { department: "groceries" },
      },
    ],
  },
  {
    title: "Smart Features",
    links: [
      { label: "AI Virtual Try-On Studio", to: "/try-on" },
      { label: "Compare Specifications", to: "/compare" },
      { label: "Seller Center & Inventory", to: "/seller" },
      { label: "Saved Wishlist", to: "/wishlist" },
      { label: "Track Live Orders", to: "/orders" },
      { label: "About Basketo", to: "/page/$slug", params: { slug: "about" } },
    ],
  },
  {
    title: "Customer Support",
    links: [
      {
        label: "Help Center & FAQs",
        to: "/page/$slug",
        params: { slug: "help" },
      },
      {
        label: "Contact Customer Care",
        to: "/page/$slug",
        params: { slug: "contact" },
      },
      {
        label: "Returns & Refund Policy",
        to: "/page/$slug",
        params: { slug: "returns" },
      },
      {
        label: "Terms of Service",
        to: "/page/$slug",
        params: { slug: "terms" },
      },
      {
        label: "Privacy Policy",
        to: "/page/$slug",
        params: { slug: "privacy" },
      },
    ],
  },
];

export function Footer() {
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="border-b border-slate-100 bg-slate-50/70 py-6">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:px-6 md:grid-cols-4 text-center">
          <div className="flex flex-col items-center">
            <Zap className="h-5 w-5 text-emerald-600 mb-1" />
            <span className="text-xs font-bold text-slate-800">
              15-Min Groceries &amp; Express Tech
            </span>
            <span className="text-[10px] text-slate-500">
              Hyperlocal &amp; same-day shipping
            </span>
          </div>
          <div className="flex flex-col items-center">
            <ShieldCheck className="h-5 w-5 text-emerald-600 mb-1" />
            <span className="text-xs font-bold text-slate-800">
              100% Quality Checked
            </span>
            <span className="text-[10px] text-slate-500">
              Authentic brands &amp; verified sellers
            </span>
          </div>
          <div className="flex flex-col items-center">
            <Lock className="h-5 w-5 text-emerald-600 mb-1" />
            <span className="text-xs font-bold text-slate-800">
              Bank-Grade Security
            </span>
            <span className="text-[10px] text-slate-500">
              UPI, Cards &amp; COD
            </span>
          </div>
          <div className="flex flex-col items-center">
            <Truck className="h-5 w-5 text-emerald-600 mb-1" />
            <span className="text-xs font-bold text-slate-800">
              Free Express Delivery
            </span>
            <span className="text-[10px] text-slate-500">
              On all orders above {"\u20B9"}499
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-5">
        <div className="md:col-span-2">
          <BrandLogo size="lg" />
          <p className="mt-3 max-w-sm text-xs sm:text-sm text-slate-500 leading-relaxed">
            India&apos;s complete multi-category marketplace. Shop Fashion,
            Electronics, Home &amp; Kitchen, Beauty, Sports, Footwear and
            15-minute Fresh Groceries in one unified experience.
          </p>
          <a
            href="mailto:priyadarshanbaral@gmail.com"
            className="mt-3 inline-flex text-xs font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Contact CEO Priyadarshan Baral
          </a>
          <p className="mt-1 text-[11px] text-slate-500">
            Kolathia, Khandagiri Vihar, Bhubaneswar 751019
          </p>
          <div className="mt-6">
            <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
              Supported Payment Methods
            </h5>
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-slate-600">
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1">
                UPI (GPay / PhonePe / Paytm)
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1">
                RuPay
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1">
                Visa / Master
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1">
                NetBanking
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1">
                Cash on Delivery
              </span>
            </div>
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="mb-3 text-xs font-black uppercase tracking-wider text-slate-900">
              {col.title}
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.to}
                    params={l.params}
                    search={l.search}
                    className="transition hover:text-emerald-700"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-200 py-6 px-6">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            {"\u00A9"} {currentYear} {BRAND_NAME} Technologies Private Limited.
            All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link to="/seller" className="hover:text-emerald-700 font-medium">
              Seller Hub
            </Link>
            <Link
              to="/page/$slug"
              params={{ slug: "terms" }}
              className="hover:text-slate-800"
            >
              Terms
            </Link>
            <Link
              to="/page/$slug"
              params={{ slug: "privacy" }}
              className="hover:text-slate-800"
            >
              Privacy
            </Link>
            <Link
              to="/admin"
              className="text-slate-400 hover:text-amber-600 font-medium"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
