import { NextResponse } from "next/server";
import { getStaff } from "@/lib/auth/session";
import { listNewsletterEmails } from "@/lib/admin/queries-content";

/** Newsletter subscribers as a CSV file (staff only). */
export async function GET() {
  const staff = await getStaff();
  if (!staff) return new NextResponse("Not allowed", { status: 401 });
  const rows = await listNewsletterEmails(staff.supabase);
  // Cells starting with = + - @ would be treated as formulas by Excel, so they get a leading apostrophe.
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const csv = ["Email,Signed up", ...rows.map((r) => `${cell(r.email)},${cell(r.created_at)}`)].join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
