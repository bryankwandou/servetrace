import { describe, expect, it } from "vitest";
import { evaluateTemperature } from "@/lib/safety";
import type { Equipment } from "@/lib/types";

const equipment: Equipment = { id: "cold", name: "Cold holding", zone: "Line", type: "cold_holding", safeMinF: 33, safeMaxF: 41, lastReadingF: 38, lastLoggedAt: new Date().toISOString(), status: "safe" };

describe("evaluateTemperature", () => {
  it.each([[33, true], [41, true], [32, false], [42, false]])("evaluates %s°F", (reading, expected) => {
    expect(evaluateTemperature(reading as number, equipment).inRange).toBe(expected);
  });
});
