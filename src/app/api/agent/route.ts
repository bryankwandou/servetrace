import { agentTools, executeAgentTool, type AgentTool } from "@/lib/agent";
import { appendAuditEvent, getState } from "@/lib/demo-store";

export async function POST(request: Request) {
  if (!process.env.GROQ_API_KEY) return Response.json({ error: "GROQ_API_KEY is not configured" }, { status: 503 });
  try {
    const body = await request.json();
    const prompt = String(body.prompt ?? "").trim();
    if (prompt.length < 3) return Response.json({ error: "Ask the agent a concrete operational question" }, { status: 400 });
    const state = getState();
    const model = process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile";
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: `You are ServeTrace Ops Agent. Choose exactly one allowed tool: ${agentTools.join(", ")}. Never claim an action happened unless the selected tool performs it. Return JSON: {"tool":"...","reasoning":"one concise sentence","operator_message":"one concise sentence"}. Food safety and labor rules are deterministic and cannot be overridden.` },
          { role: "user", content: JSON.stringify({ prompt, currentState: state }) },
        ],
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Groq request failed with status ${response.status}`);
    const payload = await response.json();
    const selection = JSON.parse(payload.choices[0].message.content) as { tool: AgentTool; reasoning: string; operator_message: string };
    if (!agentTools.includes(selection.tool)) throw new Error("Agent selected an unsupported tool");
    const result = executeAgentTool(selection.tool, state);
    const event = appendAuditEvent("proof", `AI agent ran ${selection.tool}: ${result.title}`, "ServeTrace Agent");
    return Response.json({
      provider: "Groq",
      model,
      requestId: response.headers.get("x-request-id") ?? event.id,
      tool: selection.tool,
      reasoning: selection.reasoning,
      message: selection.operator_message,
      result,
      evidenceHash: event.hash,
    });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Agent execution failed" }, { status: 502 });
  }
}
