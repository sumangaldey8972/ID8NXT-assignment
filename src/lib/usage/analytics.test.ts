import { describe, expect, it } from "vitest";
import { getServiceSummaries, summarize } from "./analytics";
import type { UsageRecord } from "./types";

const records: UsageRecord[] = [
  { date: "2026-10-01", service: "Search", region: "ap-southeast-1", requests: 100, errors: 1, p95Ms: 100, costUsd: 10 },
  { date: "2026-10-02", service: "Search", region: "ap-southeast-1", requests: 200, errors: 2, p95Ms: 200, costUsd: 20 },
];

describe("usage analytics", () => {
  it("weights latency and reliability by request volume", () => {
    const result = summarize(records);
    expect(result.totalRequests).toBe(300);
    expect(result.successRate).toBe(99);
    expect(result.p95Ms).toBeCloseTo(166.67, 1);
    expect(result.totalCostUsd).toBe(30);
  });

  it("creates one decision-ready summary per service", () => {
    const result = getServiceSummaries(records);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ service: "Search", regions: ["ap-southeast-1"], requests: 300, errors: 3, costUsd: 30 });
  });
});
