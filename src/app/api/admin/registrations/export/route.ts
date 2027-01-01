import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { listRegistrations } from "@/lib/db";

export const dynamic = "force-dynamic";

function csvCell(value: string | undefined | null): string {
  let str = String(value ?? "");
  // Prevent CSV formula injection in Excel/Sheets
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await listRegistrations();
    const header = [
      "Registration Code",
      "Student Name",
      "College Name",
      "Department",
      "Year of Study",
      "Email",
      "Mobile",
      "Event",
      "Participation Type",
      "Team Name",
      "Team Members",
      "Registered At (UTC)",
    ]
      .map(csvCell)
      .join(",");

    const lines = rows.map((r) =>
      [
        r.registrationCode,
        r.studentName,
        r.collegeName,
        r.department,
        r.yearOfStudy,
        r.email,
        r.mobile,
        r.eventTitle,
        r.participationType,
        r.teamName,
        r.teamMembers,
        r.createdAt,
      ]
        .map(csvCell)
        .join(",")
    );

    const csv = [header, ...lines].join("\r\n");

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="aathirai-27-registrations.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Export failed." }, { status: 500 });
  }
}
