// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dashboard, toUrlSearchParams } from "./dashboard";
import type { UsageApiResponse } from "@/lib/usage/types";

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
});

const mockData: UsageApiResponse = {
  meta: {
    generatedAt: "2026-10-30T00:00:00.000Z",
    totalRecords: 2,
    dateRange: { from: "2026-10-01", to: "2026-10-30" },
    issueCount: 0,
  },
  summary: {
    totalRequests: 300,
    totalErrors: 3,
    successRate: 99,
    p95Ms: 150,
    totalCostUsd: 30,
    requestChange: 0,
    reliabilityChange: 0,
    latencyChange: 0,
  },
  services: [
    {
      service: "Auth API",
      regions: ["ap-south-1"],
      requests: 100,
      errors: 1,
      successRate: 99,
      p95Ms: 100,
      costUsd: 10,
      trend: 0,
      status: "healthy",
    },
    {
      service: "Search",
      regions: ["ap-southeast-1"],
      requests: 200,
      errors: 2,
      successRate: 99,
      p95Ms: 200,
      costUsd: 20,
      trend: 20,
      status: "watch",
    },
  ],
  timeline: [
    { date: "2026-10-01", requests: 300, errors: 3, successRate: 99, p95Ms: 150 },
  ],
  issues: [],
};

describe("Dashboard URL sync", () => {
  it("serializes only active non-default filters to URLSearchParams", () => {
    const defaults = { service: "all", region: "all", from: "2026-10-01", to: "2026-10-30", search: "" };
    expect(toUrlSearchParams(defaults, defaults).toString()).toBe("");

    const active = { service: "Auth API", region: "ap-south-1", from: "2026-10-10", to: "2026-10-30", search: "auth" };
    expect(toUrlSearchParams(active, defaults).toString()).toBe("service=Auth+API&region=ap-south-1&from=2026-10-10&search=auth");
  });

  it("syncs filter changes and reset to window.location.search", () => {
    render(
      <Dashboard
        initialData={mockData}
        availableServices={["Auth API", "Search"]}
        availableRegions={["ap-south-1", "ap-southeast-1"]}
        dateBounds={{ from: "2026-10-01", to: "2026-10-30" }}
      />,
    );

    expect(window.location.search).toBe("");

    fireEvent.change(screen.getByLabelText("Service"), { target: { value: "Auth API" } });
    expect(window.location.search).toBe("?service=Auth+API");

    fireEvent.change(screen.getByPlaceholderText("Search services…"), { target: { value: "auth" } });
    expect(window.location.search).toBe("?service=Auth+API&search=auth");

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(window.location.search).toBe("");
  });
});
