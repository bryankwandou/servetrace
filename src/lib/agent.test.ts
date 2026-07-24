import { describe, expect, it } from "vitest";
import { executeAgentTool } from "@/lib/agent";
import { resetState } from "@/lib/demo-store";

describe("governed agent tools", () => {
  it("creates only a hard-rule validated schedule draft", () => {
    const state = resetState();
    const result = executeAgentTool("draft_schedule", state);
    expect(result.data).toHaveProperty("violations");
    expect(state.shifts).toHaveLength(4);
    expect((result.data as { violations: unknown[] }).violations).toHaveLength(0);
  });

  it("reports real safety state", () => {
    const state = resetState();
    state.menuItems[0].serviceBlocked = true;
    const result = executeAgentTool("inspect_safety", state);
    expect(result.facts).toContain("1 menu items are unavailable.");
  });
});
