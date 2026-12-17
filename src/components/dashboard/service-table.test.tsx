// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ServiceTable } from "./service-table";
import type { DataIssue, ServiceSummary } from "@/lib/usage/types";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const services: ServiceSummary[] = [
  {
    service: "Search",
    regions: ["ap-southeast-1"],
    requests: 6900000,
    errors: 78660,
    successRate: 98.86,
    p95Ms: 461,
    costUsd: 2950,
    trend: 229.0,
    status: "critical",
  },
];

const issues: DataIssue[] = [
  {
    row: 66,
    service: "Search",
    field: "cost_usd",
    message: "Negative usage cost was clamped to zero",
    action: "clamped",
  },
];

describe("ServiceTable row actions", () => {
  it("supports focusing service/region, opening diagnostics, and copying summary", async () => {
    const onSelect = vi.fn();
    const onSelectRegion = vi.fn();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    render(
      <ServiceTable
        services={services}
        issues={issues}
        activeService="all"
        activeRegion="all"
        onSelect={onSelect}
        onSelectRegion={onSelectRegion}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Actions for Search" });
    fireEvent.click(trigger);

    fireEvent.click(screen.getByRole("button", { name: "Focus on this service" }));
    expect(onSelect).toHaveBeenCalledWith("Search");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Filter region: ap-southeast-1" }));
    expect(onSelectRegion).toHaveBeenCalledWith("ap-southeast-1");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Copy status summary" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(writeText.mock.calls[0]?.[0]).toContain("Search [critical]");
    expect(screen.getByRole("status").textContent).toContain("Copied Search summary");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "View diagnostics" }));
    expect(screen.getByText("Status rationale")).toBeTruthy();
    expect(screen.getByText("Negative usage cost was clamped to zero")).toBeTruthy();
  });
});
