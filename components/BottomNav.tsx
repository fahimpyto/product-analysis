"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Home, Package, Plus, Settings } from "lucide-react";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/products", label: "Products", icon: Package },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-40 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto max-w-3xl px-5">
        <div className="grid h-[66px] grid-cols-5 items-center rounded-[26px] border border-white/70 bg-white/90 shadow-float backdrop-blur-xl">
          {links.slice(0, 2).map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`press flex h-full flex-col items-center justify-center gap-1 text-[10px] font-medium ${
                  active ? "text-brand-600" : "text-stone-400 hover:text-stone-600"
                }`}
              >
                <Icon size={22} strokeWidth={active ? 2.2 : 1.8} />
                {link.label}
              </Link>
            );
          })}

          <Link
            href="/products/add"
            aria-label="Add a product"
            className="press mx-auto -mt-9 grid h-14 w-14 place-items-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/30 ring-4 ring-canvas hover:bg-brand-700"
          >
            <Plus size={26} strokeWidth={2.4} />
          </Link>

          {links.slice(2).map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`press flex h-full flex-col items-center justify-center gap-1 text-[10px] font-medium ${
                  active ? "text-brand-600" : "text-stone-400 hover:text-stone-600"
                }`}
              >
                <Icon size={22} strokeWidth={active ? 2.2 : 1.8} />
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
