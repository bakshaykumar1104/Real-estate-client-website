import React from "react";
import type { Metadata } from "next";
import { getRuntimeModeInfo } from "@/lib/db/repository";
import { LoginClient } from "@/components/auth/LoginClient";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your AK Groups & Finance account or open the Customer Login portal.",
};

export default function LoginPage() {
  const runtime = getRuntimeModeInfo();

  return (
    <LoginClient
      isDemoMode={runtime.isDemoMode}
      isStaffPortal={false}
    />
  );
}
