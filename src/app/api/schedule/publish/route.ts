import { appendAuditEvent, getState } from "@/lib/demo-store";
import { validateSchedule } from "@/lib/schedule";
import type { Shift } from "@/lib/types";

export async function POST(request: Request) {
  const body = await request.json();
  const shifts = body.shifts as Shift[];
  if (!Array.isArray(shifts)) return Response.json({ error: "Shifts are required" }, { status: 400 });
  const state = getState();
  const violations = validateSchedule(shifts, state.staff);
  if (violations.length) {
    appendAuditEvent("schedule", `Publish blocked by ${violations.length} hard constraint violations.`);
    return Response.json({ error: "Schedule failed hard-constraint validation", violations }, { status: 409 });
  }
  state.shifts = shifts.map((shift) => ({ ...shift, status: "published" }));
  appendAuditEvent("schedule", `${state.shifts.length} compliant shifts published.`);
  return Response.json({ shifts: state.shifts, published: true });
}
