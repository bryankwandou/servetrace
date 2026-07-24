"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

type AgentResponse = {
  provider: string;
  model: string;
  requestId: string;
  tool: string;
  reasoning: string;
  message: string;
  evidenceHash: string;
  result: { title: string; facts: string[]; actions: string[] };
};

const prompts = ["Run a full dinner-service audit", "Inspect current food-safety risk", "Draft a labor-safe schedule", "Check inventory exposure", "Prepare the latest compliance proof"];

export function AiAgentPanel({ onComplete }: { onComplete: () => void }) {
  const [prompt, setPrompt] = useState(prompts[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [response, setResponse] = useState<AgentResponse | null>(null);

  async function runAgent(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const request = await fetch("/api/agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt }) });
      const payload = await request.json();
      if (!request.ok) throw new Error(payload.error ?? "Agent request failed");
      setResponse(payload); onComplete();
    } catch (agentError) { setError(agentError instanceof Error ? agentError.message : "Agent request failed"); }
    finally { setBusy(false); }
  }

  return <section className="agent-layout">
    <article className="workspace-card agent-command"><div className="card-head"><div><span className="eyebrow">Groq-powered operations agent</span><h2>Ask, inspect, execute</h2></div><span className="agent-live"><i/>Live API</span></div><p className="body-copy">The model selects a bounded tool. Safety blocks, schedule validation, inventory math, and evidence creation remain deterministic server actions.</p><div className="prompt-chips">{prompts.map((item)=><button key={item} onClick={()=>setPrompt(item)} className={prompt===item?"active":""}>{item}</button>)}</div><form onSubmit={runAgent}><textarea value={prompt} onChange={(event)=>setPrompt(event.target.value)} rows={5} aria-label="Ask ServeTrace agent"/><button className="button danger" disabled={busy}>{busy?"Agent is running…":"Run governed agent"}</button></form>{error&&<div className="agent-error">{error}</div>}</article>
    <article className="workspace-card agent-result"><AnimatePresence mode="wait">{response?<motion.div key={response.requestId} initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-10}} transition={{duration:.28}}><div className="card-head"><div><span className="eyebrow">Executed tool · {response.tool.replaceAll("_"," ")}</span><h2>{response.result.title}</h2></div><span className="status safe">Verified run</span></div><p className="agent-message">{response.message}</p><div className="agent-block"><span className="eyebrow">Observed facts</span>{response.result.facts.map((fact)=><div key={fact} className="agent-fact"><i/>{fact}</div>)}</div><div className="agent-block actions"><span className="eyebrow">Recommended next actions</span>{response.result.actions.map((action,index)=><div key={action} className="agent-action"><b>{String(index+1).padStart(2,"0")}</b>{action}</div>)}</div><div className="agent-receipt"><span>{response.provider} · {response.model}</span><code>{response.requestId}</code><code>{response.evidenceHash.slice(0,24)}…</code></div></motion.div>:<motion.div key="empty" className="agent-empty" initial={{opacity:0}} animate={{opacity:1}}><div className="agent-orbit"><span/><span/><span/></div><h3>No agent run yet</h3><p>Choose a grounded operation. The execution receipt and evidence hash will appear here.</p></motion.div>}</AnimatePresence></article>
  </section>;
}
