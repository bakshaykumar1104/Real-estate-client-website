import React from "react";
import type { Metadata } from "next";
import { getRuntimeModeInfo } from "@/lib/db/repository";
import { CustomerLoginClient } from "@/components/auth/CustomerLoginClient";

export const metadata: Metadata = {
  title: "Customer Portal Login",
  description: "Log in or sign up to your AK Groups & Finance customer portal.",
};

export default function CustomerLoginPage() {
  const runtime = getRuntimeModeInfo();

  return <CustomerLoginClient isDemoMode={runtime.isDemoMode} />;
}
