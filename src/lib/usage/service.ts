import { getRawUsageData } from "@/data/service-usage";
import { getServiceSummaries, getTimeline, summarize } from "./analytics";
import { canonicalService, normalizeUsageData } from "./normalize";
import type { UsageApiResponse } from "./types";

export type UsageQuery = { service?: string; region?: string; from?: string; to?: string; search?: string };

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value: string) {
  if (!DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

export function validateUsageQuery(query: Pick<UsageQuery, "from" | "to">): string | null {
  const from = query.from?.trim() || undefined;
  const to = query.to?.trim() || undefined;
  if ((from && !isValidIsoDate(from)) || (to && !isValidIsoDate(to))) {
    return "Invalid date filter; expected YYYY-MM-DD.";
  }
  if (from && to && from > to) {
    return "Start date must be on or before end date.";
  }
  return null;
}

export function getUsageDashboard(query: UsageQuery = {}): UsageApiResponse {
  const { records: normalized, issues } = normalizeUsageData(getRawUsageData());
  const serviceFilter = query.service && query.service !== "all" ? canonicalService(query.service) : undefined;
  const regionFilter = query.region && query.region !== "all" ? query.region.trim().toLowerCase() : undefined;
  const search = query.search?.trim().toLowerCase();
  const records = normalized.filter((item) => {
    if (serviceFilter && canonicalService(item.service) !== serviceFilter) return false;
    if (regionFilter && item.region !== regionFilter) return false;
    if (query.from && item.date < query.from) return false;
    if (query.to && item.date > query.to) return false;
    if (search && !item.service.toLowerCase().includes(search)) return false;
    return true;
  });
  const dates = records.map((item) => item.date).sort();

  return {
    meta: {
      generatedAt: new Date().toISOString(),
      totalRecords: records.length,
      dateRange: dates.length ? { from: dates[0], to: dates.at(-1)! } : null,
      issueCount: issues.length,
    },
    summary: summarize(records),
    services: getServiceSummaries(records),
    timeline: getTimeline(records),
    issues,
  };
}
