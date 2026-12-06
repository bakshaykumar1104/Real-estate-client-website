import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isStaffRole } from "@/lib/auth/permissions";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { getRuntimeModeInfo } from "@/lib/db/repository";
import { CustomerLoginClient } from "@/components/auth/CustomerLoginClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customer Portal Login",
  description: "Log in or sign up to your AK Groups & Finance customer portal.",
};

export default async function CustomerLoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const redirectTo = typeof sp.redirect === "string" ? sp.redirect : undefined;
  const user = await getCurrentSessionUser();

  if (user) {
    if (redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")) {
      redirect(redirectTo);
    }
    redirect(isStaffRole(user.role) ? "/admin" : "/favorites");
  }

  const runtime = getRuntimeModeInfo();

  return <CustomerLoginClient isDemoMode={runtime.isDemoMode} redirectTo={redirectTo} />;
}
