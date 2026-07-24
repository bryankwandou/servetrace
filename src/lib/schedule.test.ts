import { describe, expect, it } from "vitest";
import { validateSchedule } from "@/lib/schedule";
import type { Shift, StaffMember } from "@/lib/types";

const staff: StaffMember[] = [{ id: "minor", name: "Noah", role: "Host", isMinor: true, availability: [{ day: "Friday", startHour: 15, endHour: 21 }] }];

describe("validateSchedule", () => {
  it("blocks a direct publish path with minor-hours violations", () => {
    const shifts: Shift[] = [{ id: "bad", staffId: "minor", staffName: "Noah", day: "Friday", startHour: 16, endHour: 23, breakMinutes: 0, status: "draft" }];
    const codes = validateSchedule(shifts, staff).map((item) => item.code);
    expect(codes).toContain("MINOR_LATE_HOURS");
    expect(codes).toContain("MINOR_MAX_HOURS");
  });
});
