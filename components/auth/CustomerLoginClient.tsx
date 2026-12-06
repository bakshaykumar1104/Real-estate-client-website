"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, KeyRound, Loader2, Shield, UserPlus } from "lucide-react";
import { isStaffRole } from "@/lib/auth/permissions";
import { usePlatform } from "@/components/providers/PlatformProvider";

export function CustomerLoginClient({
  isDemoMode,
  redirectTo,
}: {
  isDemoMode: boolean;
  redirectTo?: string;
}) {
  const { setUser } = usePlatform();

  const [tab, setTab] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitCustomerAuth(payloadEmail: string, payloadPassword: string, mode: "login" | "register") {
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email: payloadEmail, password: payloadPassword }
          : { full_name: fullName, email: payloadEmail, phone, password: payloadPassword };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setLoading(false);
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
      setError("Network error during authentication.");
      setLoading(false);
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitCustomerAuth(email, password, tab);
  }

  function handleDemoCustomerSignIn() {
    setTab("login");
    setEmail("buyer@akgroups-demo.local");
    setPassword("BuyerDemo@2026!");
    submitCustomerAuth("buyer@akgroups-demo.local", "BuyerDemo@2026!", "login");
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12 lg:py-20 space-y-6">
      <div className="bg-white border border-[#123C32]/15 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-1.5">
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
            Customer Portal
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#14251F]">
            {tab === "login" ? "Customer Sign In" : "Create Customer Account"}
          </h1>
          <p className="text-xs text-[#68766F]">
            Log in or sign up to sync saved properties, searches, enquiries, and site visit history.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Customer authentication mode"
          className="grid grid-cols-2 bg-[#F3F0E6] p-1 rounded-xl font-ui text-xs font-semibold"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "login"}
            onClick={() => {
              setTab("login");
              setError(null);
            }}
            className={`py-2 rounded-lg ${tab === "login" ? "bg-white text-[#123C32] shadow-sm" : "text-[#68766F]"}`}
          >
            Log In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "register"}
            onClick={() => {
              setTab("register");
              setError(null);
            }}
            className={`py-2 rounded-lg ${tab === "register" ? "bg-white text-[#123C32] shadow-sm" : "text-[#68766F]"}`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
          {tab === "register" && (
            <>
              <div>
                <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
                />
              </div>
              <div>
                <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
                  Mobile Number (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98480 12345"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
                />
              </div>
            </>
          )}

          <div>
            <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123C32]/20 text-sm"
            />
          </div>

          <div>
            <label className="block font-ui text-xs font-semibold text-[#14251F] mb-1">
              Password *
            </label>
            <input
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
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : tab === "login" ? (
              <KeyRound className="w-4 h-4 text-[#D9F36B]" />
            ) : (
              <UserPlus className="w-4 h-4 text-[#D9F36B]" />
            )}
            <span>{tab === "login" ? "Log In" : "Create Customer Account"}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-[#123C32]/10 flex items-center justify-between text-xs font-ui">
          <span className="text-[#68766F]">Team member?</span>
          <Link
            href="/login?portal=staff"
            className="inline-flex items-center gap-1.5 text-[#123C32] font-semibold hover:underline"
          >
            <span>Staff Login</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {isDemoMode && (
        <div className="bg-[#0B1512] text-white border border-[#D9F36B]/30 rounded-2xl p-5 space-y-3 text-xs font-ui">
          <div className="flex items-center gap-2 text-[#D9F36B] font-semibold uppercase tracking-wider">
            <Shield className="w-4 h-4" />
            <span>Demo Customer Access</span>
          </div>
          <p className="text-white/75 leading-relaxed">
            Try the customer portal immediately with the demonstration buyer account (<code className="text-[#D9F36B]">buyer@akgroups-demo.local</code>):
          </p>
          <button
            type="button"
            disabled={loading}
            onClick={handleDemoCustomerSignIn}
            className="w-full px-4 py-2.5 rounded-xl bg-[#D9F36B] text-[#0B1512] hover:bg-[#E6FA9C] font-semibold transition-colors disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In as Demo Customer"}
          </button>
        </div>
      )}
    </div>
  );
}
