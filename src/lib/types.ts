export type EquipmentType = "cold_holding" | "hot_holding" | "freezer";

export type Equipment = {
  id: string;
  name: string;
  zone: string;
  type: EquipmentType;
  safeMinF: number;
  safeMaxF: number;
  lastReadingF: number;
  lastLoggedAt: string;
  status: "safe" | "blocked" | "due";
};

export type MenuItem = { id: string; name: string; station: string; equipmentId: string; serviceBlocked: boolean; blockReason: string | null };
export type TemperatureLog = { id: string; equipmentId: string; readingF: number; inRange: boolean; correctiveActionNote: string | null; loggedAt: string; loggedBy: string; evidenceHash: string };
export type StaffMember = { id: string; name: string; role: string; isMinor: boolean; availability: { day: string; startHour: number; endHour: number }[] };
export type Shift = { id: string; staffId: string; staffName: string; day: string; startHour: number; endHour: number; breakMinutes: number; status: "draft" | "published" };
export type ScheduleViolation = { shiftId: string; staffId: string; code: "MINOR_LATE_HOURS" | "MINOR_MAX_HOURS" | "AVAILABILITY" | "BREAK_REQUIRED"; message: string };
export type InventoryItem = { id: string; name: string; unit: string; quantity: number; reorderThreshold: number; parLevel: number; velocityPerDay: number };
export type AuditEvent = { id: string; type: "temperature" | "service_block" | "schedule" | "inventory" | "proof"; summary: string; createdAt: string; actor: string; hash: string; previousHash: string; solanaSignature?: string };
export type DemoState = { equipment: Equipment[]; menuItems: MenuItem[]; temperatureLogs: TemperatureLog[]; staff: StaffMember[]; shifts: Shift[]; inventory: InventoryItem[]; auditEvents: AuditEvent[] };
