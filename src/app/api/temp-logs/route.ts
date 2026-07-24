import { createHash } from "node:crypto";
import { appendAuditEvent, getState } from "@/lib/demo-store";
import { applyTemperatureLog } from "@/lib/safety";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const equipmentId = String(body.equipmentId ?? "");
    const readingF = Number(body.readingF);
    if (!equipmentId || !Number.isFinite(readingF)) return Response.json({ error: "Equipment and a valid reading are required" }, { status: 400 });
    const evidenceHash = createHash("sha256").update(JSON.stringify({ equipmentId, readingF, note: body.correctiveActionNote ?? null, at: new Date().toISOString() })).digest("hex");
    const result = applyTemperatureLog(getState(), { equipmentId, readingF, correctiveActionNote: body.correctiveActionNote, loggedBy: "Maya Chen", evidenceHash });
    const equipment = getState().equipment.find((item) => item.id === equipmentId)!;
    appendAuditEvent(
      result.inRange ? "temperature" : "service_block",
      result.inRange ? `${equipment.name} verified at ${readingF}°F${result.clearedItems.length ? "; service restored" : ""}.` : `${equipment.name} failed at ${readingF}°F; ${result.serviceBlockedItems.length} menu items blocked.`,
    );
    return Response.json(result, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to log temperature" }, { status: 409 });
  }
}
