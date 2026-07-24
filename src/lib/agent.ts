import { buildSafeDraft, validateSchedule } from "@/lib/schedule";
import type { DemoState } from "@/lib/types";

export type AgentTool = "full_audit" | "inspect_safety" | "draft_schedule" | "inspect_inventory" | "prepare_proof";

export const agentTools: AgentTool[] = ["full_audit", "inspect_safety", "draft_schedule", "inspect_inventory", "prepare_proof"];

export function executeAgentTool(tool: AgentTool, state: DemoState) {
  const blockedItems = state.menuItems.filter((item) => item.serviceBlocked);
  const unsafeEquipment = state.equipment.filter((item) => item.status === "blocked");
  const dueEquipment = state.equipment.filter((item) => item.status === "due");
  const lowInventory = state.inventory.filter((item) => item.quantity <= item.reorderThreshold);

  if (tool === "draft_schedule") {
    const shifts = buildSafeDraft(state.staff);
    const violations = validateSchedule(shifts, state.staff);
    state.shifts = shifts;
    return {
      title: "Safe schedule draft created",
      facts: [`${shifts.length} shifts drafted from submitted availability.`, `${violations.length} hard-rule violations remain.`],
      actions: violations.length ? ["Resolve every violation before publish."] : ["Review coverage, then use the independent publish gate."],
      data: { shifts, violations },
    };
  }

  if (tool === "inspect_safety") {
    return {
      title: blockedItems.length ? "Immediate service intervention required" : "No active service block",
      facts: [
        `${unsafeEquipment.length} equipment units are blocked.`,
        `${dueEquipment.length} equipment readings are due.`,
        `${blockedItems.length} menu items are unavailable.`,
      ],
      actions: blockedItems.length ? ["Keep blocked items off service.", "Log a compliant recheck with a corrective action note."] : dueEquipment.length ? ["Complete due readings before the next service checkpoint."] : ["Maintain the current logging cadence."],
      data: { blockedItems, unsafeEquipment, dueEquipment },
    };
  }

  if (tool === "inspect_inventory") {
    return {
      title: lowInventory.length ? "Reorder exposure detected" : "Inventory is above configured thresholds",
      facts: state.inventory.map((item) => `${item.name}: ${item.quantity} ${item.unit}, approximately ${(item.quantity / item.velocityPerDay).toFixed(1)} days remaining.`),
      actions: lowInventory.length ? lowInventory.map((item) => `Reorder ${item.name} toward its ${item.parLevel} ${item.unit} par level.`) : ["Continue recording usage to protect forecast quality."],
      data: { lowInventory },
    };
  }

  if (tool === "prepare_proof") {
    const latest = state.auditEvents[0];
    return {
      title: latest ? "Latest evidence digest is ready" : "No evidence is available yet",
      facts: latest ? [`Digest ${latest.hash}`, `Event: ${latest.summary}`] : ["Run a safety, schedule, or inventory workflow first."],
      actions: latest ? ["Anchor the digest to Solana devnet from the Evidence workspace."] : ["Create the first verified operational event."],
      data: { latest },
    };
  }

  return {
    title: blockedItems.length || lowInventory.length ? "Operational risk requires attention" : "Core controls are currently stable",
    facts: [
      `${blockedItems.length} menu items blocked.`,
      `${dueEquipment.length} equipment checks due.`,
      `${lowInventory.length} inventory items at or below threshold.`,
      `${state.shifts.filter((shift) => shift.status === "published").length} shifts published.`,
      `${state.auditEvents.length} linked evidence events recorded.`,
    ],
    actions: [
      ...(blockedItems.length ? ["Resolve active food-safety blocks before service continues."] : []),
      ...(dueEquipment.length ? ["Complete due temperature checks."] : []),
      ...(lowInventory.length ? ["Open reorders for threshold breaches."] : []),
      ...(!state.shifts.length ? ["Generate and validate the next schedule."] : []),
      "Anchor the latest evidence digest after review.",
    ],
    data: { blockedItems, dueEquipment, lowInventory },
  };
}
