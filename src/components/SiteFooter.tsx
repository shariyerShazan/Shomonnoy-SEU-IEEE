"use client";

import { useLanguage } from "./LanguageProvider";

export function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer className="mt-12 border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-3 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="font-semibold text-slate-700">Shomonnoy (সমন্বয়)</p>
          <p className="mt-1">
            {t("All district relief numbers, organizations, and demo accounts are 100% synthetic demonstration data.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:shrink-0">
          <a href="/docs" className="text-emerald-700 hover:underline font-medium">
            {t("Documentation (/docs)")}
          </a>
          <a href="/api/health" className="text-slate-600 hover:underline">
            {t("API Health")}
          </a>
          <a href="/api/export?format=csv" className="text-slate-600 hover:underline">
            {t("Open Data CSV")}
          </a>
        </div>
      </div>
    </footer>
  );
}
