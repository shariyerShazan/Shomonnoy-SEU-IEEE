"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import { DEMO_ACCOUNTS } from "@/lib/db/demo-accounts";
import { ROLE_LABELS } from "@/domain/types";
import { useLanguage } from "@/components/LanguageProvider";

export default function LoginPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loadingEmail, setLoadingEmail] = useState<string | null>(null);

  async function submitCredentials(targetEmail: string, targetPassword: string) {
    setError(null);
    setLoadingEmail(targetEmail);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(t(json.error || "Sign in failed"));
        return;
      }
      window.dispatchEvent(new Event("shomonnoy-auth-changed"));
      router.push("/workspace");
      router.refresh();
    } catch {
      setError(t("Network error while signing in."));
    } finally {
      setLoadingEmail(null);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Standard Credential Sign-In Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t("Role-Based Access Control (RBAC)")}
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-3">{t("Sign in to Shomonnoy")}</h1>
            <p className="text-sm text-slate-600 mt-1">
              {t("Use any pre-created judge demo credential below or enter credentials directly.")}{" "}
              {t("Sessions use signed")} <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">HttpOnly</code> {t("JWT cookies.")}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-800"
            >
              {error}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitCredentials(email, password);
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-700 mb-1.5">
                {t("Email Address")}
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ngo.north@shomonnoy.org"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold text-slate-700 mb-1.5">
                {t("Password")}
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loadingEmail !== null}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition cursor-pointer disabled:opacity-60"
            >
              {loadingEmail === email && email ? t("Signing in...") : t("Sign In")}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Right: 1-Click Judge Demo Accounts Across All 4 RBAC Roles */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-emerald-600" />
              {t("Pre-Created Judge Demo Accounts (Instant Access)")}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {t("No sign-up or email verification required. Click any role to sign in immediately and verify role-specific permissions.")}
            </p>
          </div>

          <div className="space-y-3">
            {DEMO_ACCOUNTS.map((acc) => {
              const isBusy = loadingEmail === acc.email;
              return (
                <div
                  key={acc.email}
                  className="rounded-xl border border-slate-200 hover:border-emerald-300 bg-slate-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{acc.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        {t(ROLE_LABELS[acc.role])}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{t(acc.testScope)}</p>
                    <p className="text-[11px] font-mono text-slate-500">
                      {t("Email")}: <strong className="text-slate-800">{acc.email}</strong> · {t("Password")}:{" "}
                      <strong className="text-slate-800">{acc.password}</strong>
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={loadingEmail !== null}
                    onClick={() => submitCredentials(acc.email, acc.password)}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer disabled:opacity-60"
                  >
                    {isBusy ? t("Signing in...") : t("Login as Role")}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
