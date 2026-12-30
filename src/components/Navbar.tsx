"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Compass,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import type { SessionUser, UserRole } from "@/domain/types";
import { ROLE_LABELS } from "@/domain/types";

const SHORT_ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Admin",
  ORGANIZATION: "Partner Org",
  FIELD_COORDINATOR: "Field Coord",
  OBSERVER: "Observer",
};

function cleanDisplayName(fullName: string): string {
  return fullName.replace(/\s*\([^)]*\)\s*/g, "").trim();
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const syncUser = () => {
      fetch("/api/auth/me", { cache: "no-store" })
        .then((res) => res.json())
        .then((json) => {
          if (active && json?.ok) {
            setUser(json.data.user ?? null);
          }
        })
        .catch(() => {});
    };

    syncUser();
    window.addEventListener("shomonnoy-auth-changed", syncUser);
    return () => {
      active = false;
      window.removeEventListener("shomonnoy-auth-changed", syncUser);
    };
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.dispatchEvent(new Event("shomonnoy-auth-changed"));
    router.push("/");
    router.refresh();
  }

  const navItems = [
    { href: "/", label: "Live Map", icon: Compass },
    { href: "/workspace", label: "Workspace", icon: LayoutDashboard },
    { href: "/docs", label: "Docs", icon: BookOpen },
  ];

  const shortName = user ? cleanDisplayName(user.name) : "";
  const initial = shortName ? shortName.charAt(0).toUpperCase() : "U";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white font-extrabold shadow-sm group-hover:shadow transition">
            স
          </span>
          <div className="leading-none">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900 tracking-tight text-base whitespace-nowrap">
                Shomonnoy
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                SDG 17.17
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 hidden xl:block whitespace-nowrap">
              Multi-Org Relief &amp; Civic Coordination
            </p>
          </div>
        </Link>

        {/* Segmented Single-Row Navigation */}
        <nav
          className="hidden md:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70 shrink-0"
          aria-label="Main navigation"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                  isActive
                    ? "bg-white text-emerald-800 shadow-sm ring-1 ring-slate-200/80"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? "text-emerald-600" : ""}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right User Session Pill */}
        <div className="hidden md:flex items-center gap-2 shrink-0 min-w-0">
          {user ? (
            <>
              <div
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-xl bg-slate-50 border border-slate-200/90 max-w-[260px]"
                title={`${user.name} · ${ROLE_LABELS[user.role]}${
                  user.organizationName ? ` · ${user.organizationName}` : ""
                }`}
              >
                <span className="h-7 w-7 rounded-lg bg-emerald-600 text-white text-xs font-extrabold inline-flex items-center justify-center shrink-0">
                  {initial}
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {shortName}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold whitespace-nowrap shrink-0">
                      {SHORT_ROLE_LABELS[user.role]}
                    </span>
                  </div>
                  {user.organizationName && (
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">
                      {cleanDisplayName(user.organizationName)}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition shadow-sm whitespace-nowrap shrink-0"
            >
              <LogIn className="h-3.5 w-3.5" />
              Demo Login
            </Link>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2 shadow-lg">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold ${
                  isActive
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4 text-emerald-600" />
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-slate-100">
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs min-w-0">
                  <p className="font-bold text-slate-900 truncate">{shortName}</p>
                  <p className="text-slate-500 truncate">{ROLE_LABELS[user.role]}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 text-slate-700 shrink-0"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold bg-emerald-600 text-white"
              >
                <LogIn className="h-4 w-4" />
                Demo Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
