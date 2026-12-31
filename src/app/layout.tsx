import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { LanguageProvider } from "@/components/LanguageProvider";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Shomonnoy (সমন্বয়)",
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
      <body className="flex min-h-screen flex-col bg-[#f3f6f5] text-slate-900">
        <LanguageProvider>
          <Navbar />
          <main className="min-w-0 flex-1">{children}</main>
          <SiteFooter />
        </LanguageProvider>
      </body>
    </html>
  );
}
