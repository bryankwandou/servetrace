import type { ScheduleViolation, Shift, StaffMember } from "@/lib/types";

export function validateSchedule(shifts: Shift[], staff: StaffMember[]) {
  const violations: ScheduleViolation[] = [];
  for (const shift of shifts) {
    const member = staff.find((item) => item.id === shift.staffId);
    if (!member) continue;
    const duration = shift.endHour - shift.startHour;
    const availability = member.availability.find((item) => item.day === shift.day);
    if (!availability || shift.startHour < availability.startHour || shift.endHour > availability.endHour) {
      violations.push({ shiftId: shift.id, staffId: member.id, code: "AVAILABILITY", message: `${member.name} is scheduled outside submitted availability.` });
    }
    if (member.isMinor && shift.endHour > 21) {
      violations.push({ shiftId: shift.id, staffId: member.id, code: "MINOR_LATE_HOURS", message: `${member.name} is a minor and cannot work after 9:00 PM under this location policy.` });
    }
    if (member.isMinor && duration > 5) {
      violations.push({ shiftId: shift.id, staffId: member.id, code: "MINOR_MAX_HOURS", message: `${member.name}'s ${duration}-hour shift exceeds the configured minor-hours limit.` });
    }
    if (duration >= 6 && shift.breakMinutes < 30) {
      violations.push({ shiftId: shift.id, staffId: member.id, code: "BREAK_REQUIRED", message: `${member.name} needs a 30-minute break for this shift length.` });
    }
  }
  return violations;
}

export function buildSafeDraft(staff: StaffMember[]): Shift[] {
  return staff.slice(0, 4).map((member, index) => {
    const availability = member.availability[0];
    const startHour = Math.max(availability.startHour, index % 2 === 0 ? 10 : 15);
    const endHour = Math.min(availability.endHour, startHour + (member.isMinor ? 4 : 7));
    return { id: crypto.randomUUID(), staffId: member.id, staffName: member.name, day: availability.day, startHour, endHour, breakMinutes: endHour - startHour >= 6 ? 30 : 0, status: "draft" };
  });
}
