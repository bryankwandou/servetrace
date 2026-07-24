import type { DemoState, Equipment, TemperatureLog } from "@/lib/types";

export function evaluateTemperature(readingF: number, equipment: Equipment) {
  const inRange = readingF >= equipment.safeMinF && readingF <= equipment.safeMaxF;
  return {
    inRange,
    requiresCorrectiveAction: !inRange,
    deviationF: inRange ? 0 : readingF < equipment.safeMinF ? readingF - equipment.safeMinF : readingF - equipment.safeMaxF,
  };
}

export function applyTemperatureLog(
  state: DemoState,
  input: { equipmentId: string; readingF: number; correctiveActionNote?: string; loggedBy: string; evidenceHash: string; now?: string },
) {
  const equipment = state.equipment.find((item) => item.id === input.equipmentId);
  if (!equipment) throw new Error("Equipment not found");
  const wasBlocked = equipment.status === "blocked";
  const evaluation = evaluateTemperature(input.readingF, equipment);
  if (wasBlocked && evaluation.inRange && !input.correctiveActionNote?.trim()) {
    throw new Error("A corrective action note is required before clearing a service block");
  }
  const now = input.now ?? new Date().toISOString();
  const affectedItems = state.menuItems.filter((item) => item.equipmentId === equipment.id);
  equipment.lastReadingF = input.readingF;
  equipment.lastLoggedAt = now;
  equipment.status = evaluation.inRange ? "safe" : "blocked";
  for (const item of affectedItems) {
    item.serviceBlocked = !evaluation.inRange;
    item.blockReason = evaluation.inRange ? null : `${equipment.name} logged ${input.readingF}°F; safe range is ${equipment.safeMinF}–${equipment.safeMaxF}°F.`;
  }
  const log: TemperatureLog = {
    id: crypto.randomUUID(), equipmentId: equipment.id, readingF: input.readingF, inRange: evaluation.inRange,
    correctiveActionNote: input.correctiveActionNote?.trim() || null, loggedAt: now, loggedBy: input.loggedBy, evidenceHash: input.evidenceHash,
  };
  state.temperatureLogs.unshift(log);
  return {
    log,
    inRange: evaluation.inRange,
    serviceBlockedItems: affectedItems.filter((item) => item.serviceBlocked).map((item) => item.id),
    clearedItems: evaluation.inRange && wasBlocked ? affectedItems.map((item) => item.id) : [],
  };
}
