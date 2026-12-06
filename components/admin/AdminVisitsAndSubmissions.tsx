"use client";

import React, { useState } from "react";
import { CalendarDays, Check, Clock, List, X } from "lucide-react";
import { hasPermission } from "@/lib/auth/permissions";
import type {
  OwnerSubmissionRecord,
  SiteVisitRecord,
  SiteVisitStatus,
  UserRole,
} from "@/types/domain";

export function AdminSiteVisitsPanel({
  visits,
  staffUsers,
  userRole,
  onRefresh,
}: {
  visits: SiteVisitRecord[];
  staffUsers: Array<{ id: string; full_name: string }>;
  userRole: UserRole;
  onRefresh: () => void;
}) {
  const [view, setView] = useState<"list" | "calendar">("list");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("10:30 AM");
  const [feedback, setFeedback] = useState<string | null>(null);

  const canManage = hasPermission(userRole, "visits:manage");

  async function updateVisit(
    id: string,
    patch: {
      status?: SiteVisitStatus;
      preferred_date?: string;
      preferred_time?: string;
      assigned_staff_id?: string | null;
    }
  ) {
    const res = await fetch(`/api/admin/site-visits/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Failed to update site visit.");
      return;
    }
    setFeedback(`Visit updated (${data.visit.status}).`);
    setRescheduleId(null);
    onRefresh();
  }

  const displayed =
    statusFilter === "all" ? visits : visits.filter((v) => v.status === statusFilter);

  // Group by date for calendar view
  const groupedByDate = displayed.reduce<Record<string, SiteVisitRecord[]>>((acc, v) => {
    acc[v.preferred_date] = acc[v.preferred_date] || [];
    acc[v.preferred_date].push(v);
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#14251F]">Site Visits ({visits.length})</h2>
          <p className="text-xs text-[#68766F]">
            Confirm pending requests, assign field advisors, or reschedule appointments.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <select
            aria-label="Filter visits by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#123C32]/20 bg-white text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Requests</option>
            <option value="confirmed">Confirmed</option>
            <option value="rescheduled">Rescheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <div className="inline-flex rounded-lg border border-[#123C32]/15 bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setView("list")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded ${view === "list" ? "bg-[#123C32] text-white" : "text-[#68766F]"}`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setView("calendar")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded ${view === "calendar" ? "bg-[#123C32] text-white" : "text-[#68766F]"}`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              Calendar
            </button>
          </div>
        </div>
      </div>

      {feedback && (
        <div role="status" className="p-2.5 rounded-lg bg-[#123C32]/10 text-xs font-medium text-[#123C32]">
          {feedback}
        </div>
      )}

      {view === "calendar" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(groupedByDate)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, dayVisits]) => (
              <div key={date} className="bg-white border border-[#123C32]/12 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#123C32]/10 pb-2">
                  <span className="font-bold text-sm text-[#123C32]">{date}</span>
                  <span className="text-[11px] text-[#68766F]">{dayVisits.length} visit(s)</span>
                </div>
                <div className="space-y-2.5 text-xs">
                  {dayVisits.map((v) => (
                    <div key={v.id} className="p-3 rounded-lg bg-[#F3F0E6] space-y-1.5">
                      <div className="flex justify-between font-semibold text-[#14251F]">
                        <span>{v.preferred_time}</span>
                        <span className="uppercase text-[10px] px-2 py-0.5 rounded bg-white border border-[#123C32]/15">
                          {v.status}
                        </span>
                      </div>
                      <p className="font-medium">{v.customer_name} ({v.visitors_count} visitors)</p>
                      <p className="text-[#68766F]">{v.property_code || "Consultation"}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      ) : (
        <div className="bg-white border border-[#123C32]/12 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#F3F0E6] border-b border-[#123C32]/10 text-[#68766F] uppercase">
              <tr>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Property</th>
                <th className="p-3.5">Schedule</th>
                <th className="p-3.5">Staff Assigned</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#123C32]/10">
              {displayed.map((v) => (
                <tr key={v.id}>
                  <td className="p-3.5">
                    <p className="font-semibold text-[#14251F]">{v.customer_name}</p>
                    <p className="text-[#68766F]">{v.contact_number} • {v.visitors_count} visitor(s)</p>
                  </td>
                  <td className="p-3.5">
                    <p className="font-medium text-[#123C32]">{v.property_code || "General"}</p>
                    <p className="text-[#68766F] line-clamp-1 max-w-xs">{v.property_title || "-"}</p>
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold">{v.preferred_date}</p>
                    <p className="text-[#68766F]">{v.preferred_time}</p>
                  </td>
                  <td className="p-3.5">
                    <select
                      aria-label={`Assign staff to ${v.customer_name}`}
                      disabled={!canManage}
                      value={v.assigned_staff_id || ""}
                      onChange={(e) =>
                        updateVisit(v.id, { assigned_staff_id: e.target.value || null })
                      }
                      className="px-2 py-1 rounded border border-[#123C32]/20 bg-white text-xs"
                    >
                      <option value="">Unassigned</option>
                      {staffUsers.map((s) => (
                        <option key={s.id} value={s.id}>{s.full_name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded font-semibold uppercase text-[10px] ${
                        v.status === "confirmed"
                          ? "bg-emerald-100 text-emerald-900"
                          : v.status === "pending"
                            ? "bg-amber-100 text-amber-900"
                            : v.status === "cancelled"
                              ? "bg-red-100 text-red-900"
                              : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {v.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    {canManage && (
                      <div className="flex items-center justify-end gap-1.5">
                        {v.status === "pending" && (
                          <button
                            type="button"
                            onClick={() => updateVisit(v.id, { status: "confirmed" })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#123C32] text-white font-semibold"
                          >
                            <Check className="w-3 h-3" />
                            Confirm
                          </button>
                        )}
                        {v.status === "confirmed" && (
                          <button
                            type="button"
                            onClick={() => updateVisit(v.id, { status: "completed" })}
                            className="px-2.5 py-1 rounded bg-emerald-700 text-white font-semibold"
                          >
                            Complete
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleId(v.id);
                            setRescheduleDate(v.preferred_date);
                            setRescheduleTime(v.preferred_time);
                          }}
                          className="p-1.5 rounded border border-[#123C32]/20 hover:bg-[#F3F0E6]"
                          title="Reschedule"
                        >
                          <Clock className="w-3.5 h-3.5" />
                        </button>
                        {v.status !== "cancelled" && v.status !== "completed" && (
                          <button
                            type="button"
                            onClick={() => updateVisit(v.id, { status: "cancelled" })}
                            className="p-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50"
                            title="Cancel visit"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rescheduleId && (
        <div className="bg-white border border-[#123C32]/20 rounded-xl p-4 flex flex-wrap items-end gap-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">New Date</label>
            <input
              type="date"
              value={rescheduleDate}
              onChange={(e) => setRescheduleDate(e.target.value)}
              className="px-3 py-1.5 rounded border border-[#123C32]/20"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">New Time</label>
            <input
              type="text"
              value={rescheduleTime}
              onChange={(e) => setRescheduleTime(e.target.value)}
              className="px-3 py-1.5 rounded border border-[#123C32]/20"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              updateVisit(rescheduleId, {
                status: "rescheduled",
                preferred_date: rescheduleDate,
                preferred_time: rescheduleTime,
              })
            }
            className="px-4 py-2 rounded-lg bg-[#123C32] text-white font-semibold"
          >
            Save Reschedule
          </button>
          <button
            type="button"
            onClick={() => setRescheduleId(null)}
            className="px-3 py-2 rounded-lg border border-[#123C32]/20"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

export function AdminOwnerSubmissionsPanel({
  submissions,
  userRole,
  onRefresh,
}: {
  submissions: OwnerSubmissionRecord[];
  userRole: UserRole;
  onRefresh: () => void;
}) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const canReview = hasPermission(userRole, "submissions:review");

  async function moderate(id: string, action: "approve_to_draft" | "reject" | "mark_approved") {
    const res = await fetch(`/api/admin/owner-submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        moderator_notes: notes[id] || "",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Moderation action failed.");
      return;
    }
    setFeedback(
      data.draftProperty
        ? `Converted to DRAFT listing ${data.draftProperty.property_code} for final review before publish.`
        : `Updated submission status: ${data.submission.status}.`
    );
    onRefresh();
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-[#14251F]">
          Owner Submissions Moderation Queue ({submissions.length})
        </h2>
        <p className="text-xs text-[#68766F]">
          Owner-submitted properties remain hidden from public pages until reviewed and published by an authorized administrator.
        </p>
      </div>

      {feedback && (
        <div role="status" className="p-3 rounded-lg bg-[#123C32]/10 text-xs font-medium text-[#123C32]">
          {feedback}
        </div>
      )}

      <div className="space-y-4">
        {submissions.map((sub) => (
          <article
            key={sub.id}
            aria-label={`Owner submission from ${sub.full_name}`}
            className="bg-white border border-[#123C32]/15 rounded-xl p-5 space-y-4 text-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#123C32]/10 pb-3">
              <div>
                <p className="font-semibold text-sm text-[#14251F]">
                  {sub.property_type} — {sub.property_location}
                </p>
                <p className="text-[#68766F]">
                  Owner: <strong>{sub.full_name}</strong> ({sub.phone}) • Expected: {sub.expected_price}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-amber-100 text-amber-900 font-semibold uppercase text-[10px]">
                {sub.status.replace(/_/g, " ")}
              </span>
            </div>

            <p className="text-[#14251F]/85 leading-relaxed">{sub.description}</p>

            {sub.status === "pending_review" && canReview && (
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <input
                  type="text"
                  value={notes[sub.id] || ""}
                  onChange={(e) => setNotes((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                  placeholder="Moderator notes..."
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-[#123C32]/20"
                />
                <button
                  type="button"
                  onClick={() => moderate(sub.id, "approve_to_draft")}
                  className="px-4 py-2 rounded-lg bg-[#123C32] text-white font-semibold"
                >
                  Approve &amp; Create Draft Property
                </button>
                <button
                  type="button"
                  onClick={() => moderate(sub.id, "reject")}
                  className="px-4 py-2 rounded-lg border border-red-200 text-red-700 font-semibold hover:bg-red-50"
                >
                  Reject
                </button>
              </div>
            )}

            {sub.moderator_notes && (
              <p className="text-[#68766F] bg-[#F3F0E6] p-2.5 rounded-lg">
                Moderator Log: {sub.moderator_notes}
              </p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
