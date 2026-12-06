"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Plus, Save, Upload } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getRoleLabel, hasPermission } from "@/lib/auth/permissions";
import type {
  AuditLogRecord,
  BlogPostRecord,
  FollowUpTaskRecord,
  LocationProfile,
  ProjectRecord,
  PropertyRecord,
  UserAccountRecord,
  UserRole,
  WebsiteSettingsRecord,
} from "@/types/domain";
import type { AdminOverviewMetrics } from "./AdminOverviewPanel";

export function AdminTasksPanel({
  tasks,
  onRefresh,
}: {
  tasks: FollowUpTaskRecord[];
  onRefresh: () => void;
}) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState(() => new Date(Date.now() + 86400 * 1000).toISOString().split("T")[0]);
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await fetch("/api/admin/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, due_date: dueDate, priority }),
    });
    setTitle("");
    onRefresh();
  }

  async function toggleStatus(t: FollowUpTaskRecord) {
    const next = t.status === "completed" ? "pending" : "completed";
    await fetch("/api/admin/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: t.id, status: next }),
    });
    onRefresh();
  }

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold text-[#14251F]">Follow-Up Tasks ({tasks.length})</h2>
      <form onSubmit={addTask} className="bg-white border border-[#123C32]/12 rounded-xl p-4 flex flex-wrap gap-3 text-xs">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add follow-up task..."
          className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-[#123C32]/20"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#123C32]/20"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")}
          className="px-3 py-2 rounded-lg border border-[#123C32]/20 bg-white"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#123C32] text-white font-semibold">
          <Plus className="w-3.5 h-3.5" /> Add Task
        </button>
      </form>

      <div className="bg-white border border-[#123C32]/12 rounded-xl divide-y divide-[#123C32]/10 text-xs">
        {tasks.map((t) => (
          <div key={t.id} className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className={`font-semibold ${t.status === "completed" ? "line-through text-[#68766F]" : "text-[#14251F]"}`}>
                {t.title}
              </p>
              <p className="text-[#68766F]">
                Due: {t.due_date.split("T")[0]} • Priority: {t.priority} • {t.assigned_to_name || "Unassigned"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleStatus(t)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold ${
                t.status === "completed" ? "bg-emerald-100 text-emerald-900" : "border border-[#123C32]/20 text-[#123C32]"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {t.status === "completed" ? "Done" : "Mark Done"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsPanel({
  settings,
  userRole,
  onRefresh,
}: {
  settings: WebsiteSettingsRecord;
  userRole: UserRole;
  onRefresh: () => void;
}) {
  const [form, setForm] = useState(settings);
  const [feedback, setFeedback] = useState<string | null>(null);
  const canManage = hasPermission(userRole, "settings:manage");

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Failed to update settings.");
      return;
    }
    setFeedback("Website settings saved.");
    onRefresh();
  }

  return (
    <form onSubmit={handleSave} className="bg-white border border-[#123C32]/12 rounded-xl p-6 space-y-5 text-xs">
      <div className="border-b border-[#123C32]/10 pb-3">
        <h2 className="text-2xl font-bold text-[#14251F]">Website Settings</h2>
        <p className="text-[#68766F]">
          Edit business details, contact channels, social URLs, registration disclosures, and tracking IDs centrally.
        </p>
      </div>

      {feedback && (
        <div role="status" className="p-3 rounded-lg bg-[#123C32]/10 text-[#123C32] font-semibold">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block font-semibold mb-1">Brand Name</label>
          <input
            type="text"
            disabled={!canManage}
            value={form.brand_name}
            onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Full Business Name</label>
          <input
            type="text"
            disabled={!canManage}
            value={form.brand_full_name}
            onChange={(e) => setForm({ ...form, brand_full_name: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Contact Phone</label>
          <input
            type="text"
            disabled={!canManage}
            value={form.contact_phone}
            onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">WhatsApp Number</label>
          <input
            type="text"
            disabled={!canManage}
            value={form.whatsapp_number}
            onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Contact Email</label>
          <input
            type="email"
            disabled={!canManage}
            value={form.contact_email}
            onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Office Address</label>
          <input
            type="text"
            disabled={!canManage}
            value={form.office_address}
            onChange={(e) => setForm({ ...form, office_address: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Instagram URL</label>
          <input
            type="text"
            disabled={!canManage}
            value={form.instagram_url}
            onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">RERA / Registration ID (Leave empty if unconfigured)</label>
          <input
            type="text"
            disabled={!canManage}
            value={form.rera_registration || ""}
            onChange={(e) => setForm({ ...form, rera_registration: e.target.value || null })}
            placeholder="Unconfigured"
            className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Meta Pixel ID (Consent-Gated)</label>
          <input
            type="text"
            disabled={!canManage}
            value={form.meta_pixel_id || ""}
            onChange={(e) => setForm({ ...form, meta_pixel_id: e.target.value || null })}
            placeholder="Optional Pixel ID"
            className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Google Analytics Measurement ID</label>
          <input
            type="text"
            disabled={!canManage}
            value={form.ga_measurement_id || ""}
            onChange={(e) => setForm({ ...form, ga_measurement_id: e.target.value || null })}
            placeholder="G-XXXXXXXXXX"
            className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
          />
        </div>
      </div>

      {canManage && (
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#123C32] text-white font-semibold"
        >
          <Save className="w-4 h-4 text-[#D9F36B]" />
          <span>Save Settings</span>
        </button>
      )}
    </form>
  );
}

export function AdminTeamPanel({
  users,
  userRole,
  onRefresh,
}: {
  users: Array<Omit<UserAccountRecord, "password_hash">>;
  userRole: UserRole;
  onRefresh: () => void;
}) {
  const canManageTeam = hasPermission(userRole, "team:manage");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "sales_executive" | "content_manager">("sales_executive");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  async function createStaffAccount(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: fullName, email, role, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Unable to create staff account.");
      return;
    }
    setFullName("");
    setEmail("");
    setPassword("");
    setFeedback(`Created staff login for ${data.user.email} (${data.user.role}).`);
    onRefresh();
  }

  async function updateMember(id: string, patch: { role?: UserRole; active?: boolean }) {
    await fetch("/api/admin/team", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    onRefresh();
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-[#14251F]">Team &amp; Permissions</h2>
        <p className="text-xs text-[#68766F]">
          Provision staff emails and roles. Staff sign in at /login using the email assigned here.
        </p>
      </div>

      {feedback && (
        <div role="status" className="p-3 rounded-lg bg-[#123C32]/10 text-xs font-medium text-[#123C32]">
          {feedback}
        </div>
      )}

      {canManageTeam && (
        <form onSubmit={createStaffAccount} className="bg-white border border-[#123C32]/12 rounded-xl p-4 space-y-3 text-xs">
          <h3 className="font-bold text-sm text-[#14251F]">Add Staff Member</h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#123C32]/20"
            />
            <input
              type="email"
              required
              placeholder="Assigned Staff Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#123C32]/20"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "admin" | "sales_executive" | "content_manager")}
              className="px-3 py-2 rounded-lg border border-[#123C32]/20 bg-white"
            >
              <option value="admin">Administrator</option>
              <option value="sales_executive">Sales Executive</option>
              <option value="content_manager">Content Manager</option>
            </select>
            <input
              type="password"
              required
              minLength={8}
              placeholder="Initial Password (8+ chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#123C32]/20"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#123C32] text-white font-semibold">
            Create Staff Account
          </button>
        </form>
      )}
      <div className="bg-white border border-[#123C32]/12 rounded-xl overflow-x-auto text-xs">
        <table className="w-full text-left border-collapse">
          <thead className="bg-[#F3F0E6] border-b border-[#123C32]/10 text-[#68766F] uppercase">
            <tr>
              <th className="p-3.5">Member</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#123C32]/10">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-3.5">
                  <p className="font-semibold text-[#14251F]">{u.full_name}</p>
                  <p className="text-[#68766F]">{u.email}</p>
                </td>
                <td className="p-3.5">
                  {canManageTeam ? (
                    <select
                      value={u.role}
                      onChange={(e) => updateMember(u.id, { role: e.target.value as UserRole })}
                      className="px-2.5 py-1 rounded border border-[#123C32]/20 bg-white"
                    >
                      <option value="super_admin">Super Administrator</option>
                      <option value="admin">Administrator</option>
                      <option value="sales_executive">Sales Executive</option>
                      <option value="content_manager">Content Manager</option>
                      <option value="customer">Customer</option>
                    </select>
                  ) : (
                    <span>{getRoleLabel(u.role)}</span>
                  )}
                </td>
                <td className="p-3.5">
                  <button
                    type="button"
                    disabled={!canManageTeam}
                    onClick={() => updateMember(u.id, { active: !u.active })}
                    className={`px-2.5 py-1 rounded font-semibold ${
                      u.active ? "bg-emerald-100 text-emerald-900" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {u.active ? "Active" : "Disabled"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminSecondaryPanels({
  activeTab,
  projects,
  locations,
  posts,
  properties,
  users,
  auditLogs,
  metrics,
  userRole,
  onRefresh,
}: {
  activeTab: string;
  projects: ProjectRecord[];
  locations: LocationProfile[];
  posts: BlogPostRecord[];
  properties: PropertyRecord[];
  users: Array<Omit<UserAccountRecord, "password_hash">>;
  auditLogs: AuditLogRecord[];
  metrics: AdminOverviewMetrics;
  userRole: UserRole;
  onRefresh: () => void;
}) {
  const [blogTitle, setBlogTitle] = useState("");
  const [blogSlug, setBlogSlug] = useState("");
  const [blogExcerpt, setBlogExcerpt] = useState("");
  const [blogContent, setBlogContent] = useState("");
  const [uploadedAssets, setUploadedAssets] = useState<string[]>([]);

  if (activeTab === "projects") {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-[#14251F]">Projects ({projects.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {projects.map((p) => (
            <div key={p.id} className="bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-2">
              <div className="flex justify-between">
                <span className="font-bold text-sm text-[#14251F]">{p.name_en}</span>
                <span className="px-2 py-0.5 rounded bg-[#F3F0E6] uppercase text-[10px] font-semibold">
                  {p.status}
                </span>
              </div>
              <p className="text-[#123C32] font-medium">{p.locality} • {p.configuration_summary}</p>
              <p className="text-[#68766F]">{p.summary_en}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "locations") {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-[#14251F]">Configured Locations ({locations.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {locations.map((loc) => (
            <div key={loc.id} className="bg-white border border-[#123C32]/12 rounded-xl p-4 space-y-2">
              <h3 className="font-bold text-sm text-[#14251F]">{loc.name_en} ({loc.name_te})</h3>
              <p className="text-[#68766F]">{loc.tagline_en}</p>
              <Link href={`/properties/${loc.slug}`} target="_blank" className="text-[#123C32] font-semibold underline inline-block">
                View Public Landing Page &rarr;
              </Link>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "customers") {
    const customers = users.filter((u) => u.role === "customer");
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-[#14251F]">Registered Customers ({customers.length})</h2>
        <div className="bg-white border border-[#123C32]/12 rounded-xl divide-y divide-[#123C32]/10 text-xs">
          {customers.map((c) => (
            <div key={c.id} className="p-4 flex justify-between">
              <div>
                <p className="font-semibold text-[#14251F]">{c.full_name}</p>
                <p className="text-[#68766F]">{c.email} {c.phone ? `• ${c.phone}` : ""}</p>
              </div>
              <span className="text-[#123C32] font-medium">Active Customer</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "media") {
    const mediaUrls = Array.from(
      new Set([
        ...uploadedAssets,
        ...properties.flatMap((p) => p.media.map((m) => m.url)),
      ])
    );

    async function handleMediaUpload(e: React.ChangeEvent<HTMLInputElement>) {
      const f = e.target.files?.[0];
      if (!f) return;
      const fd = new FormData();
      fd.append("file", f);
      fd.append("scope", "admin_media");
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const d = await res.json();
      if (res.ok && d.url) setUploadedAssets((prev) => [d.url, ...prev]);
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#14251F]">Media Library ({mediaUrls.length})</h2>
          {hasPermission(userRole, "media:upload") && (
            <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#123C32] text-white text-xs font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#D9F36B]" />
              <span>Upload Asset</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleMediaUpload} className="hidden" />
            </label>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {mediaUrls.map((url) => (
            <div key={url} className="bg-white border border-[#123C32]/12 rounded-xl p-2 space-y-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={url} className="w-full h-28 object-cover rounded-lg bg-[#F3F0E6]" />
              <p className="truncate text-[11px] text-[#68766F]">{url}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "blog") {
    async function savePost(e: React.FormEvent) {
      e.preventDefault();
      if (!blogTitle.trim()) return;
      await fetch("/api/admin/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title_en: blogTitle,
          slug: blogSlug || blogTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          category: "Buying Guide",
          excerpt_en: blogExcerpt || blogTitle,
          content_en: blogContent || blogTitle,
          published: true,
        }),
      });
      setBlogTitle("");
      setBlogSlug("");
      setBlogExcerpt("");
      setBlogContent("");
      onRefresh();
    }

    return (
      <div className="space-y-5 text-xs">
        <h2 className="text-2xl font-bold text-[#14251F]">Blog &amp; Buyer Guides ({posts.length})</h2>
        {hasPermission(userRole, "blog:manage") && (
          <form onSubmit={savePost} className="bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-3">
            <h3 className="font-bold text-sm">Publish New Guide</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Article Title (English)"
                value={blogTitle}
                onChange={(e) => setBlogTitle(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#123C32]/20"
              />
              <input
                type="text"
                placeholder="URL slug (optional)"
                value={blogSlug}
                onChange={(e) => setBlogSlug(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#123C32]/20"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Short excerpt..."
              value={blogExcerpt}
              onChange={(e) => setBlogExcerpt(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
            />
            <textarea
              rows={3}
              required
              placeholder="Article body content..."
              value={blogContent}
              onChange={(e) => setBlogContent(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#123C32] text-white font-semibold">
              Publish Guide
            </button>
          </form>
        )}
        <div className="bg-white border border-[#123C32]/12 rounded-xl divide-y divide-[#123C32]/10">
          {posts.map((post) => (
            <div key={post.id} className="p-4 flex justify-between items-center gap-3">
              <div>
                <p className="font-semibold text-sm text-[#14251F]">{post.title_en}</p>
                <p className="text-[#68766F]">{post.category} • /{post.slug}</p>
              </div>
              <Link href={`/blog/${post.slug}`} target="_blank" className="text-[#123C32] font-semibold underline">
                View
              </Link>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "analytics") {
    return (
      <div className="space-y-5">
        <h2 className="text-2xl font-bold text-[#14251F]">Campaign &amp; Funnel Analytics</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#14251F]">Leads by Pipeline Stage</h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.leadsByStage}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E4DD" />
                  <XAxis dataKey="stage" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#D9F36B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#14251F]">Enquiries by Source</h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.enquiriesBySource}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E4DD" />
                  <XAxis dataKey="source" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#123C32" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "audit") {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-[#14251F]">Security &amp; Operations Audit Logs</h2>
        <div className="bg-white border border-[#123C32]/12 rounded-xl overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#F3F0E6] border-b border-[#123C32]/10 text-[#68766F] uppercase">
              <tr>
                <th className="p-3">Time</th>
                <th className="p-3">Actor</th>
                <th className="p-3">Action</th>
                <th className="p-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#123C32]/10">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="p-3 text-[#68766F] whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3">
                    <p className="font-semibold text-[#14251F]">{log.actor_email}</p>
                    <p className="text-[10px] text-[#68766F]">{log.actor_role}</p>
                  </td>
                  <td className="p-3 font-mono font-semibold text-[#123C32]">{log.action}</td>
                  <td className="p-3 text-[#14251F]">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return null;
}
