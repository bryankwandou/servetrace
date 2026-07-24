import { appendAuditEvent, getState } from "@/lib/demo-store";
import { recordInventoryUsage } from "@/lib/inventory";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const state = getState();
    const item = state.inventory.find((candidate) => candidate.id === body.itemId);
    if (!item) return Response.json({ error: "Inventory item not found" }, { status: 404 });
    const quantityDelta = Number(body.quantityDelta);
    const result = recordInventoryUsage(item, quantityDelta);
    appendAuditEvent("inventory", `${item.name} adjusted by ${quantityDelta} ${item.unit}; ${result.newQuantity} ${item.unit} remains${result.reorderAlertTriggered ? "; reorder alert opened" : ""}.`);
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to record usage" }, { status: 400 });
  }
}
