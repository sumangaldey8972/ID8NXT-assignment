import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "@/app/api/usage/route";
import { getUsageDashboard } from "./service";

describe("getUsageDashboard", () => {
  it("filters by service using either display name or slug", () => {
    const byDisplay = getUsageDashboard({ service: "Payments API" });
    const bySlug = getUsageDashboard({ service: "payments-api" });

    expect(byDisplay.services).toHaveLength(1);
    expect(byDisplay.services[0]?.service).toBe("Payments API");
    expect(bySlug.summary).toEqual(byDisplay.summary);
  });

  it("filters by region, date range, and search", () => {
    const byRegion = getUsageDashboard({ region: "eu-west-1" });
    expect(byRegion.services.map((item) => item.service)).toEqual(["Reports"]);

    const byDateAndSearch = getUsageDashboard({ from: "2026-10-10", to: "2026-10-20", search: "search" });
    expect(byDateAndSearch.meta.dateRange).toEqual({ from: "2026-10-10", to: "2026-10-20" });
    expect(byDateAndSearch.services.map((item) => item.service)).toEqual(["Search"]);
  });
});

describe("GET /api/usage", () => {
  it("rejects invalid or inverted date ranges with 400", async () => {
    const invalidRes = GET(new NextRequest("http://localhost:3000/api/usage?from=not-a-date"));
    expect(invalidRes.status).toBe(400);
    await expect(invalidRes.json()).resolves.toMatchObject({ error: expect.any(String) });

    const invertedRes = GET(new NextRequest("http://localhost:3000/api/usage?from=2026-10-20&to=2026-10-10"));
    expect(invertedRes.status).toBe(400);
    await expect(invertedRes.json()).resolves.toMatchObject({ error: expect.any(String) });
  });
});
