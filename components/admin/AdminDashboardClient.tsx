"use client";

import React, { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  CheckSquare,
  ExternalLink,
  FolderKanban,
  Home,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Settings,
  ShieldAlert,
  Users,
  UserCheck,
  X,
} from "lucide-react";
import { getRoleLabel, hasPermission, type Permission } from "@/lib/auth/permissions";
import { AdminOverviewPanel, type AdminOverviewMetrics } from "./AdminOverviewPanel";
import { AdminPropertiesPanel } from "./AdminPropertiesPanel";
import { AdminLeadsPanel } from "./AdminLeadsPanel";
import { AdminOwnerSubmissionsPanel, AdminSiteVisitsPanel } from "./AdminVisitsAndSubmissions";
import {
  AdminSecondaryPanels,
  AdminSettingsPanel,
  AdminTasksPanel,
  AdminTeamPanel,
} from "./AdminOperationsPanels";
import type {
  AuditLogRecord,
  BlogPostRecord,
  FollowUpTaskRecord,
  LeadActivityRecord,
  LeadRecord,
  LocationProfile,
  OwnerSubmissionRecord,
  ProjectRecord,
  PropertyRecord,
  SessionUser,
  SiteVisitRecord,
  UserAccountRecord,
  WebsiteSettingsRecord,
} from "@/types/domain";

interface AdminInitialPayload {
  user: SessionUser;
  isDemoMode: boolean;
  metrics: AdminOverviewMetrics;
  properties: PropertyRecord[];
  projects: ProjectRecord[];
  leads: LeadRecord[];
  leadActivities: LeadActivityRecord[];
  visits: SiteVisitRecord[];
  submissions: OwnerSubmissionRecord[];
  tasks: FollowUpTaskRecord[];
  locations: LocationProfile[];
  posts: BlogPostRecord[];
  users: Array<Omit<UserAccountRecord, "password_hash">>;
  settings: WebsiteSettingsRecord;
  auditLogs: AuditLogRecord[];
}

export function AdminDashboardClient({ initial }: { initial: AdminInitialPayload }) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [daysRange, setDaysRange] = useState(30);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    required?: Permission;
  }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "properties", label: "Properties", icon: Home },
    { id: "projects", label: "Projects", icon: FolderKanban },
    { id: "leads", label: "Leads", icon: Inbox, required: "leads:read" },
    { id: "visits", label: "Site Visits", icon: Calendar, required: "visits:read" },
    { id: "submissions", label: "Owner Submissions", icon: Building2, required: "submissions:review" },
    { id: "customers", label: "Customers", icon: UserCheck },
    { id: "tasks", label: "Tasks", icon: CheckSquare, required: "leads:read" },
    { id: "media", label: "Media Library", icon: ImageIcon },
    { id: "locations", label: "Locations", icon: MapPin },
    { id: "blog", label: "Blog", icon: BookOpen, required: "blog:manage" },
    { id: "analytics", label: "Analytics", icon: BarChart3, required: "analytics:read" },
    { id: "team", label: "Team", icon: Users, required: "team:manage" },
    { id: "settings", label: "Website Settings", icon: Settings, required: "settings:manage" },
    { id: "audit", label: "Audit Logs", icon: ShieldAlert, required: "audit:read" },
  ];

  const visibleNavItems = navItems.filter(
    (item) => !item.required || hasPermission(data.user.role, item.required)
  );

  const refreshAll = useCallback(
    async (customDays?: number) => {
      const days = customDays ?? daysRange;
      const [ovRes, propRes, leadsRes, visitRes, subRes, taskRes, setRes, auditRes, blogRes, teamRes] =
        await Promise.all([
          fetch(`/api/admin/overview?days=${days}`).then((r) => (r.ok ? r.json() : null)),
          fetch("/api/admin/properties").then((r) => (r.ok ? r.json() : null)),
          hasPermission(data.user.role, "leads:read")
            ? fetch("/api/admin/leads").then((r) => (r.ok ? r.json() : null))
            : Promise.resolve(null),
          hasPermission(data.user.role, "visits:read")
            ? fetch("/api/admin/site-visits").then((r) => (r.ok ? r.json() : null))
            : Promise.resolve(null),
          hasPermission(data.user.role, "submissions:review")
            ? fetch("/api/admin/owner-submissions").then((r) => (r.ok ? r.json() : null))
            : Promise.resolve(null),
          hasPermission(data.user.role, "leads:read")
            ? fetch("/api/admin/tasks").then((r) => (r.ok ? r.json() : null))
            : Promise.resolve(null),
          fetch("/api/admin/settings").then((r) => (r.ok ? r.json() : null)),
          hasPermission(data.user.role, "audit:read")
            ? fetch("/api/admin/audit-logs").then((r) => (r.ok ? r.json() : null))
            : Promise.resolve(null),
          hasPermission(data.user.role, "blog:manage")
            ? fetch("/api/admin/blog").then((r) => (r.ok ? r.json() : null))
            : Promise.resolve(null),
          hasPermission(data.user.role, "team:manage")
            ? fetch("/api/admin/team").then((r) => (r.ok ? r.json() : null))
            : Promise.resolve(null),
        ]);

      setData((prev) => ({
        ...prev,
        metrics: ovRes?.metrics ?? prev.metrics,
        properties: propRes?.properties ?? prev.properties,
        leads: leadsRes?.leads ?? prev.leads,
        leadActivities: leadsRes?.activities ?? prev.leadActivities,
        visits: visitRes?.visits ?? prev.visits,
        submissions: subRes?.submissions ?? prev.submissions,
        tasks: taskRes?.tasks ?? prev.tasks,
        settings: setRes?.settings ?? prev.settings,
        auditLogs: auditRes?.logs ?? prev.auditLogs,
        posts: blogRes?.posts ?? prev.posts,
        users: teamRes?.users ?? prev.users,
      }));
    },
    [data.user.role, daysRange]
  );

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
  }

  const staffUsers = data.users
    .filter((u) => u.role !== "customer" && u.active)
    .map((u) => ({ id: u.id, full_name: u.full_name, role: u.role }));

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0B1512] text-white">
      <div className="p-5 border-b border-white/10 flex items-center gap-3">
        <Image
          src="/images/ak-crest.webp"
          alt={data.settings.brand_name}
          width={48}
          height={28}
          className="h-8 w-auto object-contain shrink-0"
        />
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate">{data.settings.brand_name} Admin</p>
          <p className="text-[11px] text-[#D9F36B] truncate">{getRoleLabel(data.user.role)}</p>
        </div>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto p-3 space-y-1">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                active
                  ? "bg-[#123C32] text-white border border-[#D9F36B]/40"
                  : "text-white/75 hover:bg-white/6 hover:text-white"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#D9F36B]" : "text-white/60"}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-2">
        <Link
          href="/"
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/8 hover:bg-white/12 text-xs font-medium text-white"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#D9F36B]" />
          <span>View Public Website</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-rose-900/50 hover:bg-rose-900 text-xs font-semibold text-white"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F0E6] flex font-ui">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Header */}
        <header className="bg-white border-b border-[#123C32]/12 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin sidebar"
              className="lg:hidden p-2 rounded-lg border border-[#123C32]/15"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-sm font-bold text-[#14251F]">
                {visibleNavItems.find((n) => n.id === activeTab)?.label || "Admin Portal"}
              </h1>
              {data.isDemoMode && (
                <p className="text-[11px] text-amber-800 font-medium">
                  Demonstration Mode — Mutations saved locally in .data/demo-store.json
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="hidden sm:inline text-[#68766F]">{data.user.email}</span>
            <span className="px-2.5 py-1 rounded-full bg-[#123C32]/10 text-[#123C32] font-semibold">
              {getRoleLabel(data.user.role)}
            </span>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 flex-1">
          {activeTab === "overview" && (
            <AdminOverviewPanel
              metrics={data.metrics}
              daysRange={daysRange}
              onDaysRangeChange={(d) => {
                setDaysRange(d);
                refreshAll(d);
              }}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === "properties" && (
            <AdminPropertiesPanel
              properties={data.properties}
              userRole={data.user.role}
              onRefresh={() => refreshAll()}
            />
          )}

          {activeTab === "leads" && (
            <AdminLeadsPanel
              leads={data.leads}
              activities={data.leadActivities}
              staffUsers={staffUsers}
              userRole={data.user.role}
              onRefresh={() => refreshAll()}
            />
          )}

          {activeTab === "visits" && (
            <AdminSiteVisitsPanel
              visits={data.visits}
              staffUsers={staffUsers}
              userRole={data.user.role}
              onRefresh={() => refreshAll()}
            />
          )}

          {activeTab === "submissions" && (
            <AdminOwnerSubmissionsPanel
              submissions={data.submissions}
              userRole={data.user.role}
              onRefresh={() => refreshAll()}
            />
          )}

          {activeTab === "tasks" && (
            <AdminTasksPanel tasks={data.tasks} onRefresh={() => refreshAll()} />
          )}

          {activeTab === "settings" && (
            <AdminSettingsPanel
              settings={data.settings}
              userRole={data.user.role}
              onRefresh={() => refreshAll()}
            />
          )}

          {activeTab === "team" && (
            <AdminTeamPanel
              users={data.users}
              userRole={data.user.role}
              onRefresh={() => refreshAll()}
            />
          )}

          {["projects", "locations", "customers", "media", "blog", "analytics", "audit"].includes(
            activeTab
          ) && (
            <AdminSecondaryPanels
              activeTab={activeTab}
              projects={data.projects}
              locations={data.locations}
              posts={data.posts}
              properties={data.properties}
              users={data.users}
              auditLogs={data.auditLogs}
              metrics={data.metrics}
              userRole={data.user.role}
              onRefresh={() => refreshAll()}
            />
          )}
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/60 flex">
          <div className="w-72 h-full relative">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close admin sidebar"
              className="absolute top-4 right-3 z-10 p-1.5 rounded bg-white/10 text-white"
            >
              <X className="w-4 h-4" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}
    </div>
  );
}
