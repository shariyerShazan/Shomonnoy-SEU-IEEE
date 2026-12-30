import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Shomonnoy (সমন্বয়) — SDG 17 Multi-Org Civic & Relief Coordination Hub",
  description:
    "Preventing aid overlap and bridging critical rural coverage gaps across NGOs, university clubs, corporate CSR, and field coordinators in Bangladesh (UN SDG 17, Target 17.17).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <div>
              <p className="font-semibold text-slate-700">
                Shomonnoy (সমন্বয়) — Domain C: UN SDG 17 (Partnerships for the Goals) · Target 17.17
              </p>
              <p className="mt-1">
                Built for SEU CS Spark 2026 Hackathon. All district relief numbers, organizations, and demo accounts are 100% synthetic demonstration data.
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <a href="/docs" className="text-emerald-700 hover:underline font-medium">
                Documentation (/docs)
              </a>
              <a href="/api/health" className="text-slate-600 hover:underline">
                API Health
              </a>
              <a href="/api/export?format=csv" className="text-slate-600 hover:underline">
                Open Data CSV
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
