import { appendAuditEvent, getState } from "@/lib/demo-store";
import { anchorDigest } from "@/lib/solana-proof";

export async function POST() {
  const latest = getState().auditEvents[0];
  if (!latest) return Response.json({ error: "Create an audit event before anchoring proof" }, { status: 409 });
  try {
    const result = await anchorDigest(latest.hash);
    if (result.mode === "prepared") return Response.json({ ...result, message: "Evidence hash is ready. Add SOLANA_SECRET_KEY to submit the memo on devnet." });
    appendAuditEvent("proof", `Audit digest ${latest.hash.slice(0, 12)} anchored to Solana devnet.`, "System", result.signature);
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to anchor proof" }, { status: 502 });
  }
}
