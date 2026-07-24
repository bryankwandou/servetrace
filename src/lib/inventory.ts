import type { InventoryItem } from "@/lib/types";

export function recordInventoryUsage(item: InventoryItem, quantityDelta: number) {
  if (!Number.isFinite(quantityDelta) || quantityDelta === 0) throw new Error("Quantity change must be a non-zero number");
  item.quantity = Number(Math.max(0, item.quantity + quantityDelta).toFixed(2));
  return {
    newQuantity: item.quantity,
    reorderAlertTriggered: item.quantity <= item.reorderThreshold,
    daysRemaining: item.velocityPerDay > 0 ? Number((item.quantity / item.velocityPerDay).toFixed(1)) : null,
  };
}
