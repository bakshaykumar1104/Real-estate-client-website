"use client";

import React, { useState } from "react";
import { Download, MessageSquarePlus, Search } from "lucide-react";
import { hasPermission } from "@/lib/auth/permissions";
import type { LeadActivityRecord, LeadRecord, LeadStage, UserRole } from "@/types/domain";

const STAGES: LeadStage[] = [
  "new",
  "contacted",
  "qualified",
  "site_visit_scheduled",
  "site_visit_completed",
  "negotiation",
  "converted",
  "lost",
];

export function AdminLeadsPanel({
  leads,
  activities,
  staffUsers,
  userRole,
  onRefresh,
}: {
  leads: LeadRecord[];
  activities: LeadActivityRecord[];
  staffUsers: Array<{ id: string; full_name: string; role: UserRole }>;
  userRole: UserRole;
  onRefresh: () => void;
}) {
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(leads[0]?.id ?? null);
  const [noteInput, setNoteInput] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const canAssign = hasPermission(userRole, "leads:assign");
  const canExport = hasPermission(userRole, "leads:export");
  const canUpdate = hasPermission(userRole, "leads:update");

  const todayIso = new Date().toISOString().split("T")[0];
  const dueFollowUpsCount = leads.filter(
    (l) =>
      l.follow_up_date &&
      l.follow_up_date.slice(0, 10) <= todayIso &&
      l.stage !== "converted" &&
      l.stage !== "lost"
  ).length;

  const filtered = leads.filter((l) => {
    if (stageFilter !== "all" && l.stage !== stageFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        l.full_name.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        (l.property_code || "").toLowerCase().includes(q) ||
        (l.preferred_location || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selectedLead = leads.find((l) => l.id === selectedLeadId) || filtered[0] || null;
  const selectedActivities = selectedLead
    ? activities.filter((a) => a.lead_id === selectedLead.id)
    : [];

  async function updateLead(
    leadId: string,
    patch: {
      stage?: LeadStage;
      assigned_to_user_id?: string | null;
      follow_up_date?: string | null;
      note_to_log?: string;
    }
  ) {
    const res = await fetch(`/api/admin/leads/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Could not update lead.");
      return;
    }
    setFeedback("Lead record updated.");
    onRefresh();
  }

  async function handleExportCsv() {
    const res = await fetch("/api/admin/leads?format=csv");
    if (!res.ok) {
      setFeedback("Unable to export leads.");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ak-groups-leads.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-bold text-[#14251F]">CRM Lead Pipeline ({leads.length})</h2>
            {dueFollowUpsCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold">
                {dueFollowUpsCount} follow-up{dueFollowUpsCount === 1 ? "" : "s"} due
              </span>
            )}
          </div>
          <p className="text-xs text-[#68766F]">
            Track enquiries from arrival through site visits, negotiation, and conversion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#68766F] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, phone, code..."
              className="pl-8 pr-3 py-1.5 rounded-lg border border-[#123C32]/20 bg-white text-xs"
            />
          </div>

          <select
            aria-label="Filter leads by stage"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#123C32]/20 bg-white text-xs"
          >
            <option value="all">All Stages</option>
            {STAGES.map((st) => (
              <option key={st} value={st}>
                {st.replace(/_/g, " ")}
              </option>
            ))}
          </select>

          {canExport && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#123C32] text-white text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5 text-[#D9F36B]" />
              <span>Export CSV</span>
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div role="status" className="p-2.5 rounded-lg bg-[#123C32]/10 text-xs font-medium text-[#123C32]">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Leads Table */}
        <div className="lg:col-span-7 bg-white border border-[#123C32]/12 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#F3F0E6] border-b border-[#123C32]/10 text-[#68766F] uppercase">
              <tr>
                <th className="p-3">Prospect</th>
                <th className="p-3">Interest / Budget</th>
                <th className="p-3">Stage</th>
                <th className="p-3">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#123C32]/10">
              {filtered.map((lead) => (
                <tr
                  key={lead.id}
                  onClick={() => setSelectedLeadId(lead.id)}
                  className={`cursor-pointer hover:bg-[#F3F0E6]/60 ${
                    selectedLead?.id === lead.id ? "bg-[#123C32]/6" : ""
                  }`}
                >
                  <td className="p-3">
                    <p className="font-semibold text-[#14251F]">{lead.full_name}</p>
                    <p className="text-[#68766F]">{lead.phone}</p>
                  </td>
                  <td className="p-3">
                    <p className="font-medium text-[#123C32]">
                      {lead.property_code || lead.preferred_location || lead.form_type}
                    </p>
                    <p className="text-[#68766F]">{lead.budget_range || "-"}</p>
                  </td>
                  <td className="p-3">
                    <select
                      aria-label={`Stage for ${lead.full_name}`}
                      value={lead.stage}
                      disabled={!canUpdate}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => updateLead(lead.id, { stage: e.target.value as LeadStage })}
                      className="px-2 py-1 rounded border border-[#123C32]/20 bg-white text-[11px] capitalize"
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3 text-[#68766F]">
                    {lead.utm_source || lead.referral_source || "Direct"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Lead Detail & Activity Drawer */}
        <div className="lg:col-span-5 bg-white border border-[#123C32]/12 rounded-xl p-5 space-y-4">
          {selectedLead ? (
            <>
              <div className="border-b border-[#123C32]/10 pb-3">
                <p className="text-[11px] uppercase tracking-wider text-[#123C32] font-semibold">
                  {selectedLead.form_type.replace(/_/g, " ")} • {selectedLead.preferred_language.toUpperCase()}
                </p>
                <h3 className="text-lg font-bold text-[#14251F]">{selectedLead.full_name}</h3>
                <p className="text-xs text-[#68766F]">
                  {selectedLead.phone} {selectedLead.email ? `• ${selectedLead.email}` : ""}
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <p className="font-semibold text-[#14251F]">Message / Request:</p>
                <p className="p-3 rounded-lg bg-[#F3F0E6] text-[#14251F]/85 leading-relaxed">
                  {selectedLead.message || "No message body provided."}
                </p>
                <p className="text-[11px] text-[#68766F]">
                  Attribution: {selectedLead.utm_source || "direct"} / {selectedLead.utm_medium || "none"} /{" "}
                  {selectedLead.utm_campaign || "none"}
                </p>
              </div>

              {canAssign && (
                <div className="text-xs">
                  <label className="block font-semibold mb-1">Assign Sales Staff</label>
                  <select
                    value={selectedLead.assigned_to_user_id || ""}
                    onChange={(e) =>
                      updateLead(selectedLead.id, { assigned_to_user_id: e.target.value || null })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#123C32]/20 bg-white"
                  >
                    <option value="">Unassigned</option>
                    {staffUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.full_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {canUpdate && (
                <div className="space-y-2 text-xs pt-2 border-t border-[#123C32]/10">
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#123C32]/20"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!followUpDate) return;
                        await updateLead(selectedLead.id, { follow_up_date: followUpDate });
                        await fetch("/api/admin/tasks", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            lead_id: selectedLead.id,
                            title: `Follow up with ${selectedLead.full_name} (${selectedLead.property_code || "General"})`,
                            due_date: followUpDate,
                            priority: "high",
                            assigned_to_user_id: selectedLead.assigned_to_user_id,
                          }),
                        }).catch(() => {});
                        setFeedback("Follow-up date saved and reminder task added.");
                        onRefresh();
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[#123C32]/25 font-semibold text-[#123C32] hover:bg-[#F3F0E6]"
                    >
                      Set Follow-up
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Log internal note..."
                      className="flex-1 px-3 py-1.5 rounded-lg border border-[#123C32]/20"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!noteInput.trim()) return;
                        updateLead(selectedLead.id, { note_to_log: noteInput.trim() });
                        setNoteInput("");
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#123C32] text-white font-semibold"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      Log
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-2 border-t border-[#123C32]/10">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#68766F]">
                  Activity Timeline
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
                  {selectedActivities.map((act) => (
                    <div key={act.id} className="p-2.5 rounded-lg bg-[#F3F0E6]">
                      <p className="font-semibold text-[#14251F]">{act.actor_name}</p>
                      <p className="text-[#68766F]">{act.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-[#68766F]">Select a lead to view details.</p>
          )}
        </div>
      </div>
    </div>
  );
}
