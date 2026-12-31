"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  BookOpen,
  Compass,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import type { Language, SessionUser, UserRole } from "@/domain/types";
import { ROLE_LABELS } from "@/domain/types";
import { useLanguage } from "./LanguageProvider";

const SHORT_ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Admin",
  ORGANIZATION: "Partner Org",
  FIELD_COORDINATOR: "Field Coord",
  OBSERVER: "Observer",
};

function cleanDisplayName(fullName: string): string {
  return fullName.replace(/\s*\([^)]*\)\s*/g, "").trim();
}

type Theme = "light" | "dark";

function getTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerTheme(): Theme {
  return "light";
}

function subscribeToTheme(onChange: () => void) {
  window.addEventListener("shomonnoy-theme-changed", onChange);
  return () => window.removeEventListener("shomonnoy-theme-changed", onChange);
}

function ThemeButton({
  theme,
  onToggle,
  t,
}: {
  theme: Theme;
  onToggle: () => void;
  t: (text: string) => string;
}) {
  const isDark = theme === "dark";
  const Icon = isDark ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={t(isDark ? "Switch to light mode" : "Switch to dark mode")}
      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 whitespace-nowrap transition hover:bg-slate-100 cursor-pointer"
    >
      <Icon className="h-3.5 w-3.5" />
      {t(isDark ? "Light mode" : "Dark mode")}
    </button>
  );
}

function LanguageSelect({
  language,
  onChange,
  t,
  error,
  ready,
  saving,
}: {
  language: Language;
  onChange: (language: Language) => void;
  t: (text: string) => string;
  error: string | null;
  ready: boolean;
  saving: boolean;
}) {
  return (
    <label className="inline-flex items-center gap-1.5">
      <span className="sr-only">{t("Language")}</span>
      <select
        aria-label={t("Language")}
        aria-invalid={Boolean(error)}
        disabled={!ready || saving}
        title={error ?? undefined}
        value={language}
        onChange={(event) => {
          const value = event.currentTarget.value;
          if (value === "en" || value === "bn") onChange(value);
        }}
        className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 cursor-pointer"
      >
        <option value="en">English</option>
        <option value="bn">বাংলা</option>
      </select>
      {error && <span className="sr-only" role="alert">{error}</span>}
    </label>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, getServerTheme);
  const {
    language,
    setLanguage,
    t,
    preferenceError,
    preferenceReady,
    preferenceSaving,
  } = useLanguage();

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("shomonnoy-theme");
    const initialTheme: Theme = storedTheme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = initialTheme;
    window.dispatchEvent(new Event("shomonnoy-theme-changed"));
  }, []);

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

  function toggleTheme() {
    const nextTheme: Theme = theme === "dark" ? "light" : "dark";
    window.localStorage.setItem("shomonnoy-theme", nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.dispatchEvent(new Event("shomonnoy-theme-changed"));
  }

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
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-[0_2px_14px_rgb(15_23_42_/_0.04)] backdrop-blur-md">
      <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-4 px-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white font-extrabold shadow-sm transition group-hover:bg-emerald-800">
            স
          </span>
          <div className="leading-none">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900 tracking-tight text-base whitespace-nowrap">
                Shomonnoy
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 hidden xl:block whitespace-nowrap">
              {t("Multi-Org Relief & Civic Coordination")}
            </p>
          </div>
        </Link>

        {/* Segmented Single-Row Navigation */}
        <nav
          className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70 shrink-0"
          aria-label={t("Main navigation")}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                  isActive
                    ? "bg-white text-emerald-800 shadow-sm ring-1 ring-slate-200/80"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? "text-emerald-600" : ""}`} />
                {t(item.label)}
              </Link>
            );
          })}
        </nav>

        {/* Right User Session Pill */}
        <div className="hidden lg:flex items-center gap-2 shrink-0 min-w-0">
          <LanguageSelect
            language={language}
            onChange={(value) => void setLanguage(value)}
            t={t}
            error={preferenceError}
            ready={preferenceReady}
            saving={preferenceSaving}
          />
          <ThemeButton theme={theme} onToggle={toggleTheme} t={t} />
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
                      {t(SHORT_ROLE_LABELS[user.role])}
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
                {t("Logout")}
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition shadow-sm whitespace-nowrap shrink-0"
            >
              <LogIn className="h-3.5 w-3.5" />
              {t("Demo Login")}
            </Link>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={t("Toggle navigation menu")}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="space-y-2 border-t border-slate-200 bg-white px-4 py-3 shadow-lg lg:hidden"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold ${
                  isActive
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4 text-emerald-600" />
                {t(item.label)}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2 pb-2">
              <LanguageSelect
                language={language}
                onChange={(value) => void setLanguage(value)}
                t={t}
                error={preferenceError}
                ready={preferenceReady}
                saving={preferenceSaving}
              />
              <ThemeButton theme={theme} onToggle={toggleTheme} t={t} />
            </div>
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs min-w-0">
                  <p className="font-bold text-slate-900 truncate">{shortName}</p>
                  <p className="text-slate-500 truncate">{t(ROLE_LABELS[user.role])}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 text-slate-700 shrink-0"
                >
                  {t("Logout")}
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold bg-emerald-600 text-white"
              >
                <LogIn className="h-4 w-4" />
                {t("Demo Login")}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
