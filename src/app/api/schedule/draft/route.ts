import { appendAuditEvent, getState } from "@/lib/demo-store";
import { buildSafeDraft, validateSchedule } from "@/lib/schedule";

async function draftWithGroq() {
  if (!process.env.GROQ_API_KEY) return null;
  const state = getState();
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile",
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Return JSON with one concise rationale string. Do not invent staff or legal rules." },
        { role: "user", content: `Explain a safe draft schedule built only from this availability: ${JSON.stringify(state.staff)}` },
      ],
    }),
    signal: AbortSignal.timeout(4500),
  });
  if (!response.ok) return null;
  const payload = await response.json();
  return JSON.parse(payload.choices[0].message.content).rationale as string;
}

export async function POST() {
  const state = getState();
  const shifts = buildSafeDraft(state.staff);
  state.shifts = shifts;
  const violations = validateSchedule(shifts, state.staff);
  let rationale = "Drafted from submitted availability; hard constraints were validated independently.";
  try { rationale = (await draftWithGroq()) ?? rationale; } catch {}
  appendAuditEvent("schedule", `Schedule draft generated with ${violations.length} hard constraint violations.`);
  return Response.json({ shifts, violations, rationale });
}
