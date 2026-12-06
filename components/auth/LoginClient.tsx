"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, KeyRound, Loader2, Shield, User } from "lucide-react";
import { isStaffRole } from "@/lib/auth/permissions";
import { usePlatform } from "@/components/providers/PlatformProvider";

const DEMO_DESIGNATIONS = [
  {
    designation: "Super Admin",
    email: "admin@akgroups-demo.local",
    password: "AkAdmin@2026!",
    scope: "Full platform, team & settings",
  },
  {
    designation: "Administrator",
    email: "manager@akgroups-demo.local",
    password: "AkManager@2026!",
    scope: "Inventory, leads & moderation",
  },
  {
    designation: "Sales Executive",
    email: "sales@akgroups-demo.local",
    password: "AkSales@2026!",
    scope: "Leads CRM & site visits",
  },
  {
    designation: "Content Manager",
    email: "content@akgroups-demo.local",
    password: "AkContent@2026!",
    scope: "Properties & market guides",
  },
  {
    designation: "Customer",
    email: "buyer@akgroups-demo.local",
    password: "BuyerDemo@2026!",
    scope: "Saved homes & enquiries",
  },
] as const;

export function LoginClient({
  isDemoMode = false,
  isStaffPortal = false,
  redirectTo,
}: {
  isDemoMode?: boolean;
  isStaffPortal?: boolean;
  redirectTo?: string;
}) {
  const { setUser } = usePlatform();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeDemoRole, setActiveDemoRole] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function performLogin(loginEmail: string, loginPassword: string, demoLabel?: string) {
    setError(null);
    setLoading(true);
    setActiveDemoRole(demoLabel ?? null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        setLoading(false);
        setActiveDemoRole(null);
        return;
      }

      setUser(data.user);
      const target =
        redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
          ? redirectTo
          : isStaffRole(data.user.role)
            ? "/admin"
            : "/favorites";
      window.location.assign(target);
    } catch {
      setError("Could not reach the sign-in service. Check your connection and try again.");
      setLoading(false);
      setActiveDemoRole(null);
    }
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    performLogin(email, password);
  }

  function handleDemoAutoLogin(item: (typeof DEMO_DESIGNATIONS)[number]) {
    setEmail(item.email);
    setPassword(item.password);
    performLogin(item.email, item.password, item.designation);
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12 lg:py-20 space-y-6">
      {/* Customer Login First */}
      {!isStaffPortal && (
        <div className="bg-[#123C32] text-white border border-[#D9F36B]/30 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-ui text-[11px] uppercase tracking-[0.18em] text-[#D9F36B] font-semibold">
              Primary Portal
            </p>
            <h2 className="font-editorial text-2xl font-semibold">Customer Login</h2>
            <p className="text-xs text-white/80">
              Log in or sign up to manage saved homes, enquiries, and site visits.
            </p>
          </div>
          <Link
            href={redirectTo ? `/customer/login?redirect=${encodeURIComponent(redirectTo)}` : "/customer/login"}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#D9F36B] text-[#0B1512] hover:bg-[#E6FA9C] font-ui text-xs font-semibold transition-colors min-h-[42px]"
          >
            <User className="w-3.5 h-3.5" />
            <span>Customer Login</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      <div className="bg-white border border-[#123C32]/15 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-1.5">
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
            {isStaffPortal ? "AK Groups & Finance • Staff Portal" : "AK Groups & Finance"}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#14251F]">
            {isStaffPortal ? "Staff Sign In" : "Sign In"}
          </h1>
          <p className="text-xs text-[#68766F]">
            {isStaffPortal
              ? "Sign in with your admin-assigned email to access the management workspace."
              : "Enter your email and password to access your account."}
          </p>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
              Email Address *
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
              Password *
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#123C32] text-white hover:bg-[#0B1512] font-ui text-sm font-semibold min-h-[46px]"
          >
            {loading && !activeDemoRole ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <KeyRound className="w-4 h-4 text-[#D9F36B]" />
            )}
            <span>{isStaffPortal ? "Sign In to Staff Portal" : "Sign In"}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-[#123C32]/10 flex flex-wrap items-center justify-between gap-2 text-xs font-ui">
          {isStaffPortal ? (
            <Link
              href={redirectTo ? `/customer/login?redirect=${encodeURIComponent(redirectTo)}` : "/customer/login"}
              className="inline-flex items-center gap-1.5 text-[#123C32] font-semibold hover:underline"
            >
              <User className="w-3.5 h-3.5 text-[#D9F36B]" />
              <span>Go to Customer Login</span>
            </Link>
          ) : (
            <Link
              href="/login?portal=staff"
              className="inline-flex items-center gap-1.5 text-[#68766F] hover:text-[#123C32] font-medium"
            >
              <span>Staff Login</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Temporary Demo Auto-Sign-In by Designation (removable before production) */}
      {isDemoMode && (
        <div
          data-testid="demo-designation-login"
          className="bg-[#0B1512] text-white border border-[#D9F36B]/30 rounded-2xl p-5 space-y-3 text-xs font-ui"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#D9F36B] font-semibold uppercase tracking-wider">
              <Shield className="w-4 h-4" />
              <span>Demo Quick Sign-In by Designation</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/75">
              Temporary Testing
            </span>
          </div>
          <p className="text-white/75 leading-relaxed">
            Click any designation below to automatically sign in and test its role permissions:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DEMO_DESIGNATIONS.map((item) => {
              const isBusy = loading && activeDemoRole === item.designation;
              return (
                <button
                  key={item.email}
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoAutoLogin(item)}
                  className="w-full h-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors disabled:opacity-60"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#D9F36B]">{item.designation}</span>
                    {isBusy && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D9F36B]" />}
                  </span>
                  <span className="block text-[11px] text-white/80 mt-0.5">{item.scope}</span>
                  <span className="block text-[10px] text-white/50 truncate mt-0.5">{item.email}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
