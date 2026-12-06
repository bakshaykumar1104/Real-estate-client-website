import { NextRequest, NextResponse } from "next/server";
import { hasPermission } from "@/lib/auth/permissions";
import { requireStaffSession } from "@/lib/auth/session";
import { getLeadActivities, listLeadsAdmin } from "@/lib/db/repository";

function escapeCsv(val: string | null | undefined): string {
  const s = (val ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET(request: NextRequest) {
  const auth = await requireStaffSession("leads:read");
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const format = request.nextUrl.searchParams.get("format");
  const leads = await listLeadsAdmin();

  if (format === "csv") {
    if (!hasPermission(auth.user.role, "leads:export")) {
      return NextResponse.json({ error: "CSV export permission required." }, { status: 403 });
    }
    const header = [
      "ID",
      "Full Name",
      "Phone",
      "Email",
      "Stage",
      "Property Code",
      "Preferred Location",
      "Budget",
      "Form Type",
      "Assigned To",
      "UTM Source",
      "Created At",
    ].join(",");
    const rows = leads.map((l) =>
      [
        escapeCsv(l.id),
        escapeCsv(l.full_name),
        escapeCsv(l.phone),
        escapeCsv(l.email),
        escapeCsv(l.stage),
        escapeCsv(l.property_code),
        escapeCsv(l.preferred_location),
        escapeCsv(l.budget_range),
        escapeCsv(l.form_type),
        escapeCsv(l.assigned_to_name),
        escapeCsv(l.utm_source),
        escapeCsv(l.created_at),
      ].join(",")
    );
    return new NextResponse([header, ...rows].join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="ak-groups-leads.csv"',
      },
    });
  }

  const activities = await getLeadActivities();
  return NextResponse.json({ leads, activities });
}
