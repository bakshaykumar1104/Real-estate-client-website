import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentSessionUser } from "@/lib/auth/session";
import { isStaffRole } from "@/lib/auth/permissions";
import { getRuntimeModeInfo } from "@/lib/db/repository";
import { LoginClient } from "@/components/auth/LoginClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your AK Groups & Finance account or open the Customer Login portal.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const redirectTo = typeof sp.redirect === "string" ? sp.redirect : undefined;
  const isStaffPortal = sp.portal === "staff" || (redirectTo?.startsWith("/admin") ?? false);
  const user = await getCurrentSessionUser();

  if (user) {
    if (redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")) {
      redirect(redirectTo);
    }
    redirect(isStaffRole(user.role) ? "/admin" : "/favorites");
  }

  const runtime = getRuntimeModeInfo();

  return (
    <LoginClient
      isDemoMode={runtime.isDemoMode}
      isStaffPortal={isStaffPortal}
      redirectTo={redirectTo}
    />
  );
}
