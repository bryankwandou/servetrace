import { createHash } from "node:crypto";
import type { AuditEvent, DemoState } from "@/lib/types";

const seedState = (): DemoState => ({
  equipment: [
    { id: "walk-in-1", name: "Main walk-in", zone: "Cold line", type: "cold_holding", safeMinF: 33, safeMaxF: 41, lastReadingF: 38, lastLoggedAt: new Date(Date.now() - 18 * 60_000).toISOString(), status: "safe" },
    { id: "hot-well-1", name: "Hot holding well", zone: "Expo", type: "hot_holding", safeMinF: 135, safeMaxF: 165, lastReadingF: 149, lastLoggedAt: new Date(Date.now() - 32 * 60_000).toISOString(), status: "safe" },
    { id: "freezer-1", name: "Prep freezer", zone: "Back prep", type: "freezer", safeMinF: -20, safeMaxF: 0, lastReadingF: -4, lastLoggedAt: new Date(Date.now() - 51 * 60_000).toISOString(), status: "due" },
  ],
  menuItems: [
    { id: "item-1", name: "Citrus salmon bowl", station: "Cold line", equipmentId: "walk-in-1", serviceBlocked: false, blockReason: null },
    { id: "item-2", name: "Market greens", station: "Cold line", equipmentId: "walk-in-1", serviceBlocked: false, blockReason: null },
    { id: "item-3", name: "Braised short rib", station: "Expo", equipmentId: "hot-well-1", serviceBlocked: false, blockReason: null },
    { id: "item-4", name: "Roasted tomato soup", station: "Expo", equipmentId: "hot-well-1", serviceBlocked: false, blockReason: null },
  ],
  temperatureLogs: [],
  staff: [
    { id: "staff-1", name: "Maya Chen", role: "Shift lead", isMinor: false, availability: [{ day: "Friday", startHour: 9, endHour: 22 }] },
    { id: "staff-2", name: "Jon Bell", role: "Line cook", isMinor: false, availability: [{ day: "Friday", startHour: 10, endHour: 23 }] },
    { id: "staff-3", name: "Noah Reyes", role: "Host", isMinor: true, availability: [{ day: "Friday", startHour: 15, endHour: 21 }] },
    { id: "staff-4", name: "Amina Patel", role: "Prep cook", isMinor: false, availability: [{ day: "Friday", startHour: 8, endHour: 18 }] },
  ],
  shifts: [],
  inventory: [
    { id: "inv-1", name: "Atlantic salmon", unit: "lb", quantity: 18.5, reorderThreshold: 12, parLevel: 30, velocityPerDay: 7.2 },
    { id: "inv-2", name: "Baby greens", unit: "case", quantity: 5, reorderThreshold: 3, parLevel: 8, velocityPerDay: 1.1 },
    { id: "inv-3", name: "Fryer oil", unit: "jug", quantity: 4, reorderThreshold: 2, parLevel: 6, velocityPerDay: 0.4 },
  ],
  auditEvents: [],
});

declare global { var serveTraceState: DemoState | undefined; }

export function getState() { global.serveTraceState ??= seedState(); return global.serveTraceState; }
export function resetState() { global.serveTraceState = seedState(); return global.serveTraceState; }

export function appendAuditEvent(type: AuditEvent["type"], summary: string, actor = "Maya Chen", solanaSignature?: string) {
  const state = getState();
  const previousHash = state.auditEvents[0]?.hash ?? "GENESIS";
  const createdAt = new Date().toISOString();
  const hash = createHash("sha256").update(JSON.stringify({ type, summary, actor, createdAt, previousHash })).digest("hex");
  const event: AuditEvent = { id: crypto.randomUUID(), type, summary, actor, createdAt, previousHash, hash, ...(solanaSignature ? { solanaSignature } : {}) };
  state.auditEvents.unshift(event);
  return event;
}
