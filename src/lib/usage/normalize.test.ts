import { describe, expect, it } from "vitest";
import { normalizeUsageData } from "./normalize";

describe("normalizeUsageData", () => {
  it("canonicalizes service names, imputes latency, and clamps invalid cost", () => {
    const result = normalizeUsageData([
      { date: "2026-10-01", service: "Payments-API", region: "ap-south-1", requests: 100, errors: 2, p95_ms: 200, cost_usd: -4 },
      { date: "2026-10-02", service: "payments-api", region: "ap-south-1", requests: 120, errors: 3, p95_ms: null, cost_usd: 8 },
    ]);

    expect(result.records).toEqual([
      { date: "2026-10-01", service: "Payments API", region: "ap-south-1", requests: 100, errors: 2, p95Ms: 200, costUsd: 0 },
      { date: "2026-10-02", service: "Payments API", region: "ap-south-1", requests: 120, errors: 3, p95Ms: 200, costUsd: 8 },
    ]);
    expect(result.issues.map((issue) => issue.action)).toEqual(["canonicalized", "clamped", "imputed"]);
  });

  it("removes exact duplicates without double-counting usage", () => {
    const row = { date: "2026-10-01", service: "search", region: "ap-southeast-1", requests: 100, errors: 1, p95_ms: 220, cost_usd: 10 };
    const result = normalizeUsageData([row, row]);
    expect(result.records).toHaveLength(1);
    expect(result.issues).toContainEqual(expect.objectContaining({ action: "deduplicated" }));
  });

  it("drops a structurally invalid record", () => {
    const result = normalizeUsageData([
      { date: "not-a-date", service: "search", region: "ap-southeast-1", requests: 100, errors: 1, p95_ms: 220, cost_usd: 10 },
    ]);
    expect(result.records).toHaveLength(0);
    expect(result.issues[0].action).toBe("dropped");
  });
});
