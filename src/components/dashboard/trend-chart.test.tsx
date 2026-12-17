// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TrendChart } from "./trend-chart";
import type { DailyPoint } from "@/lib/usage/types";

afterEach(cleanup);

const points: DailyPoint[] = [
  { date: "2026-10-01", requests: 1200000, errors: 1200, successRate: 99.9, p95Ms: 112 },
  { date: "2026-10-02", requests: 1500000, errors: 4500, successRate: 99.7, p95Ms: 184 },
];

describe("TrendChart", () => {
  it("shows daily details tooltip card when focusing or hovering a breakpoint", () => {
    render(<TrendChart data={points} />);

    const pointButtons = screen.getAllByRole("button", { name: /Oct 2, 2026/i });
    fireEvent.focus(pointButtons[0]);

    const tooltip = screen.getByRole("status");
    expect(tooltip.textContent).toContain("Oct 2, 2026");
    expect(tooltip.textContent).toContain("1.5M");
    expect(tooltip.textContent).toContain("99.70%");
    expect(tooltip.textContent).toContain("184 ms");
    expect(tooltip.textContent).toContain("4,500");

    fireEvent.blur(pointButtons[0]);
    expect(screen.queryByRole("status")).toBeNull();
  });
});
