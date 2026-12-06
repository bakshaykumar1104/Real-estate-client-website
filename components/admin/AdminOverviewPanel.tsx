"use client";

import React from "react";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FilePlus2,
  Inbox,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface AdminOverviewMetrics {
  totalProperties: number;
  publishedProperties: number;
  availableProperties: number;
  reservedProperties: number;
  soldProperties: number;
  totalLeads: number;
  newEnquiries: number;
  pendingFollowUps: number;
  upcomingSiteVisits: number;
  pendingOwnerSubmissions: number;
  conversionRate: number;
  enquiriesBySource: Array<{ source: string; count: number }>;
  leadsByStage: Array<{ stage: string; count: number }>;
  mostViewedProperties: Array<{
    id: string;
    property_code: string;
    title: string;
    locality: string;
    views: number;
    status: string;
  }>;
  recentActivities: Array<{
    id: string;
    actor_name: string;
    action_type: string;
    note: string;
    created_at: string;
  }>;
}

export function AdminOverviewPanel({
  metrics,
  daysRange,
  onDaysRangeChange,
  onNavigateTab,
}: {
  metrics: AdminOverviewMetrics;
  daysRange: number;
  onDaysRangeChange: (days: number) => void;
  onNavigateTab: (tab: string) => void;
}) {
  const total = Math.max(1, metrics.totalProperties);
  const availPct = Math.round((metrics.availableProperties / total) * 100);
  const reservedPct = Math.round((metrics.reservedProperties / total) * 100);
  const soldPct = Math.round((metrics.soldProperties / total) * 100);

  return (
    <div className="space-y-6">
      {/* Top Action & Date Filter Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans text-2xl font-bold text-[#14251F]">Admin Overview</h2>
          <p className="text-xs text-[#68766F] mt-0.5">
            Live calculated inventory, CRM pipeline, and site visit operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Metrics date range"
            value={daysRange}
            onChange={(e) => onDaysRangeChange(Number(e.target.value))}
            className="px-3 py-2 rounded-lg border border-[#123C32]/20 bg-white text-xs font-medium text-[#14251F]"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
            <option value={365}>Last 12 Months</option>
          </select>

          <button
            type="button"
            onClick={() => onNavigateTab("properties")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#123C32] text-white text-xs font-semibold hover:bg-[#0B1512]"
          >
            <FilePlus2 className="w-3.5 h-3.5 text-[#D9F36B]" />
            <span>Manage Properties</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#68766F]">
            <span>Total Properties</span>
            <Building2 className="w-4 h-4 text-[#123C32]" />
          </div>
          <p className="text-3xl font-bold text-[#14251F]">{metrics.totalProperties}</p>
          <p className="text-[11px] text-[#123C32]">
            {metrics.publishedProperties} published • {metrics.availableProperties} available
          </p>
        </div>

        <div className="bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#68766F]">
            <span>New Enquiries</span>
            <Inbox className="w-4 h-4 text-[#123C32]" />
          </div>
          <p className="text-3xl font-bold text-[#14251F]">{metrics.newEnquiries}</p>
          <p className="text-[11px] text-[#68766F]">
            {metrics.totalLeads} total leads in {daysRange}d window
          </p>
        </div>

        <div className="bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#68766F]">
            <span>Upcoming Site Visits</span>
            <Calendar className="w-4 h-4 text-[#D9F36B]" />
          </div>
          <p className="text-3xl font-bold text-[#14251F]">{metrics.upcomingSiteVisits}</p>
          <p className="text-[11px] text-[#68766F]">
            {metrics.pendingFollowUps} pending follow-up tasks
          </p>
        </div>

        <div className="bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#68766F]">
            <span>Lead Conversion Rate</span>
            <TrendingUp className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="text-3xl font-bold text-[#14251F]">{metrics.conversionRate}%</p>
          <p className="text-[11px] text-[#68766F]">
            {metrics.pendingOwnerSubmissions} owner submission(s) awaiting review
          </p>
        </div>
      </div>

      {/* Property Overview & Quick Actions Row (matching PropFlow dashboard visual layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#14251F]">Inventory Status Distribution</h3>
              <p className="text-xs text-[#68766F]">Calculated from actual listings in storage</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#F3F0E6] text-[11px] font-medium text-[#123C32]">
              Live Snapshot
            </span>
          </div>

          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="font-medium text-[#14251F]">Available / Published</span>
                <span className="font-semibold text-[#123C32]">
                  {metrics.availableProperties} / {metrics.totalProperties} ({availPct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#F3F0E6] overflow-hidden">
                <div className="h-full bg-[#123C32]" style={{ width: `${availPct}%` }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="font-medium text-[#14251F]">Reserved / Negotiation</span>
                <span className="font-semibold text-amber-800">
                  {metrics.reservedProperties} / {metrics.totalProperties} ({reservedPct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#F3F0E6] overflow-hidden">
                <div className="h-full bg-[#D9F36B]" style={{ width: `${reservedPct}%` }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="font-medium text-[#14251F]">Sold</span>
                <span className="font-semibold text-[#68766F]">
                  {metrics.soldProperties} / {metrics.totalProperties} ({soldPct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#F3F0E6] overflow-hidden">
                <div className="h-full bg-rose-700" style={{ width: `${soldPct}%` }} />
              </div>
            </div>
          </div>

          {/* Enquiries by Source Chart */}
          <div className="pt-4 border-t border-[#123C32]/10">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#68766F] mb-3">
              Enquiries by Marketing Source
            </h4>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.enquiriesBySource}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E4DD" />
                  <XAxis dataKey="source" tick={{ fontSize: 11, fill: "#68766F" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#68766F" }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#123C32" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Quick Actions & Alerts */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-3">
            <h3 className="text-base font-bold text-[#14251F]">Quick Actions</h3>
            <div className="space-y-2 text-xs">
              <button
                type="button"
                onClick={() => onNavigateTab("properties")}
                className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#123C32]/15 hover:bg-[#F3F0E6] font-medium"
              >
                + Add or Edit Property
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab("leads")}
                className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#123C32]/15 hover:bg-[#F3F0E6] font-medium"
              >
                Review CRM Lead Pipeline ({metrics.totalLeads})
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab("visits")}
                className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#123C32]/15 hover:bg-[#F3F0E6] font-medium"
              >
                Confirm Site Visits ({metrics.upcomingSiteVisits})
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab("submissions")}
                className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#123C32]/15 hover:bg-[#F3F0E6] font-medium"
              >
                Moderate Owner Submissions ({metrics.pendingOwnerSubmissions})
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-3">
            <h3 className="text-base font-bold text-[#14251F]">Operational Alerts</h3>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F3F0E6]">
                <Clock className="w-4 h-4 text-[#123C32] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#14251F]">
                    {metrics.pendingOwnerSubmissions} owner submission(s) pending
                  </p>
                  <p className="text-[#68766F]">Review before creating draft listings.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F3F0E6]">
                <CheckCircle2 className="w-4 h-4 text-[#123C32] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#14251F]">
                    {metrics.pendingFollowUps} open follow-up task(s)
                  </p>
                  <p className="text-[#68766F]">Track callbacks &amp; brochure dispatches.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Most Viewed Properties + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-3">
          <h3 className="text-base font-bold text-[#14251F]">Most Viewed Listings</h3>
          <div className="divide-y divide-[#123C32]/10 text-xs">
            {metrics.mostViewedProperties.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-[#14251F] truncate">
                    {p.property_code} — {p.title}
                  </p>
                  <p className="text-[#68766F]">
                    {p.locality} • Status: {p.status}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded bg-[#F3F0E6] font-semibold text-[#123C32] shrink-0">
                  {p.views} views
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-3">
          <h3 className="text-base font-bold text-[#14251F]">Recent CRM Activity</h3>
          <div className="divide-y divide-[#123C32]/10 text-xs">
            {metrics.recentActivities.map((act) => (
              <div key={act.id} className="py-2.5 space-y-0.5">
                <div className="flex justify-between font-semibold text-[#14251F]">
                  <span>{act.actor_name}</span>
                  <span className="text-[#68766F] font-normal">
                    {new Date(act.created_at).toLocaleDateString("en-IN")}
                  </span>
                </div>
                <p className="text-[#68766F]">{act.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
