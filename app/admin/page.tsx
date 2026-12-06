import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasPermission, isStaffRole } from "@/lib/auth/permissions";
import { getCurrentSessionUser } from "@/lib/auth/session";
import {
  getAdminOverviewMetrics,
  getLeadActivities,
  getRuntimeModeInfo,
  getWebsiteSettings,
  listAllBlogPostsAdmin,
  listAllPropertiesAdmin,
  listAuditLogsAdmin,
  listFollowUpTasksAdmin,
  listLeadsAdmin,
  listLocations,
  listOwnerSubmissionsAdmin,
  listProjects,
  listSiteVisitsAdmin,
  listUsersAdmin,
} from "@/lib/db/repository";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Workspace",
  description: "Internal inventory, leads CRM, site visits, and settings workspace for AK Groups & Finance.",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const user = await getCurrentSessionUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/login?redirect=/admin");
  }

  const runtime = getRuntimeModeInfo();
  const canSeePrivateProp = hasPermission(user.role, "properties:read_private");

  const [
    metrics,
    rawProperties,
    projects,
    leads,
    leadActivities,
    visits,
    submissions,
    tasks,
    locations,
    posts,
    users,
    settings,
    auditLogs,
  ] = await Promise.all([
    getAdminOverviewMetrics(30),
    listAllPropertiesAdmin(),
    listProjects(),
    hasPermission(user.role, "leads:read") ? listLeadsAdmin() : Promise.resolve([]),
    hasPermission(user.role, "leads:read") ? getLeadActivities() : Promise.resolve([]),
    hasPermission(user.role, "visits:read") ? listSiteVisitsAdmin() : Promise.resolve([]),
    hasPermission(user.role, "submissions:review") ? listOwnerSubmissionsAdmin() : Promise.resolve([]),
    hasPermission(user.role, "leads:read") ? listFollowUpTasksAdmin() : Promise.resolve([]),
    listLocations(),
    listAllBlogPostsAdmin(),
    listUsersAdmin(),
    getWebsiteSettings(),
    hasPermission(user.role, "audit:read") ? listAuditLogsAdmin() : Promise.resolve([]),
  ]);

  const properties = canSeePrivateProp
    ? rawProperties
    : rawProperties.map((p) => ({
        ...p,
        owner_name: null,
        owner_phone: null,
        owner_email: null,
        internal_notes: null,
      }));

  return (
    <AdminDashboardClient
      initial={{
        user,
        isDemoMode: runtime.isDemoMode,
        metrics,
        properties,
        projects,
        leads,
        leadActivities,
        visits,
        submissions,
        tasks,
        locations,
        posts,
        users,
        settings,
        auditLogs,
      }}
    />
  );
}
