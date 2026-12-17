import type { DailyPoint, DashboardSummary, ServiceSummary, UsageRecord } from "./types";

function percent(numerator: number, denominator: number) {
  return denominator === 0 ? 0 : (numerator / denominator) * 100;
}

function change(current: number, previous: number) {
  return previous === 0 ? 0 : ((current - previous) / previous) * 100;
}

function totals(records: UsageRecord[]) {
  const requests = records.reduce((sum, item) => sum + item.requests, 0);
  const errors = records.reduce((sum, item) => sum + item.errors, 0);
  const weightedLatency = records.reduce((sum, item) => sum + item.p95Ms * item.requests, 0);
  const totalCostUsd = records.reduce((sum, item) => sum + item.costUsd, 0);
  return {
    requests,
    errors,
    successRate: requests ? percent(requests - errors, requests) : 0,
    p95Ms: requests ? weightedLatency / requests : 0,
    totalCostUsd,
  };
}

export function summarize(records: UsageRecord[]): DashboardSummary {
  const dates = [...new Set(records.map((item) => item.date))].sort();
  const midpoint = Math.max(1, Math.floor(dates.length / 2));
  const previousDates = new Set(dates.slice(0, midpoint));
  const currentDates = new Set(dates.slice(midpoint));
  const all = totals(records);
  const previous = totals(records.filter((item) => previousDates.has(item.date)));
  const current = totals(records.filter((item) => currentDates.has(item.date)));

  return {
    totalRequests: all.requests,
    totalErrors: all.errors,
    successRate: all.successRate,
    p95Ms: all.p95Ms,
    totalCostUsd: all.totalCostUsd,
    requestChange: change(current.requests / Math.max(1, currentDates.size), previous.requests / Math.max(1, previousDates.size)),
    reliabilityChange: current.successRate - previous.successRate,
    latencyChange: change(current.p95Ms, previous.p95Ms),
  };
}

export function getTimeline(records: UsageRecord[]): DailyPoint[] {
  const groups = new Map<string, UsageRecord[]>();
  records.forEach((item) => groups.set(item.date, [...(groups.get(item.date) ?? []), item]));
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, values]) => {
    const day = totals(values);
    return { date, requests: day.requests, errors: day.errors, successRate: day.successRate, p95Ms: day.p95Ms };
  });
}

export function getServiceSummaries(records: UsageRecord[]): ServiceSummary[] {
  const groups = new Map<string, UsageRecord[]>();
  const statusRank: Record<ServiceSummary["status"], number> = { critical: 0, watch: 1, healthy: 2 };
  records.forEach((item) => groups.set(item.service, [...(groups.get(item.service) ?? []), item]));

  return [...groups.entries()].map(([service, values]) => {
    const ordered = values.toSorted((a, b) => a.date.localeCompare(b.date));
    const summary = totals(ordered);
    const recent = totals(ordered.slice(-7));
    const previous = totals(ordered.slice(-14, -7));
    const trend = change(recent.p95Ms, previous.p95Ms);
    const status: ServiceSummary["status"] = summary.successRate < 98 || trend > 25 ? "critical" : summary.successRate < 99.5 || summary.p95Ms > 800 || trend > 10 ? "watch" : "healthy";
    return { service, regions: [...new Set(ordered.map((item) => item.region))].toSorted(), requests: summary.requests, errors: summary.errors, successRate: summary.successRate, p95Ms: summary.p95Ms, costUsd: summary.totalCostUsd, trend, status };
  }).toSorted((a, b) => statusRank[a.status] - statusRank[b.status] || b.requests - a.requests);
}
