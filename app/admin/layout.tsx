import React from "react";
import { redirect } from "next/navigation";
import { isStaffRole } from "@/lib/auth/permissions";
import { getCurrentSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login?redirect=/admin");
  }
  if (!isStaffRole(user.role)) {
    redirect("/favorites?notice=staff_only");
  }
  return <>{children}</>;
}
