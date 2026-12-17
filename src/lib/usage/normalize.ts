import type { DataIssue, RawUsageRecord, UsageRecord } from "./types";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function numeric(value: unknown) {
  return typeof value === "number" ? value : Number.NaN;
}

export function canonicalService(value: string) {
  return value.trim().toLowerCase().replaceAll("_", "-").replaceAll(" ", "-");
}

function displayService(value: string) {
  return canonicalService(value).split("-").map((part) => part === "api" ? "API" : `${part.charAt(0).toUpperCase()}${part.slice(1)}`).join(" ");
}

function median(values: number[]) {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function normalizeUsageData(raw: RawUsageRecord[]): {
  records: UsageRecord[];
  issues: DataIssue[];
} {
  const records: UsageRecord[] = [];
  const issues: DataIssue[] = [];
  const seen = new Set<string>();
  const uniqueRows: { item: RawUsageRecord; row: number }[] = [];

  raw.forEach((item, row) => {
    const signature = JSON.stringify(item);
    const service = typeof item.service === "string" && item.service.trim() ? displayService(item.service) : undefined;
    if (seen.has(signature)) {
      issues.push({ row, service, field: "record", message: "Removed an exact duplicate record", action: "deduplicated" });
      return;
    }
    seen.add(signature);
    uniqueRows.push({ item, row });
  });

  const latencyByService = new Map<string, number[]>();
  uniqueRows.forEach(({ item }) => {
    if (typeof item.service !== "string") return;
    const latency = numeric(item.p95_ms);
    if (!Number.isFinite(latency) || latency < 0) return;
    const key = canonicalService(item.service);
    latencyByService.set(key, [...(latencyByService.get(key) ?? []), latency]);
  });

  uniqueRows.forEach(({ item, row }) => {
    const rawService = typeof item.service === "string" && item.service.trim() ? displayService(item.service) : undefined;
    if (typeof item.date !== "string" || !DATE_PATTERN.test(item.date) || typeof item.service !== "string" || !item.service.trim() || typeof item.region !== "string" || !item.region.trim()) {
      issues.push({ row, service: rawService, field: "record", message: "Missing or invalid date, service, or region", action: "dropped" });
      return;
    }

    const requests = numeric(item.requests);
    let errors = numeric(item.errors);
    let p95Ms = numeric(item.p95_ms);
    let costUsd = numeric(item.cost_usd);

    if (!Number.isFinite(requests) || requests < 0 || !Number.isFinite(errors) || !Number.isFinite(costUsd)) {
      issues.push({ row, service: rawService, field: "metrics", message: "Required numeric value is missing or invalid", action: "dropped" });
      return;
    }

    const serviceKey = canonicalService(item.service);
    const serviceName = displayService(serviceKey);
    if (item.service !== serviceKey) {
      issues.push({ row, service: serviceName, field: "service", message: `Canonicalized “${item.service}” to “${serviceKey}”`, action: "canonicalized" });
    }

    if (!Number.isFinite(p95Ms) || p95Ms < 0) {
      const serviceMedian = median(latencyByService.get(serviceKey) ?? []);
      if (!Number.isFinite(serviceMedian)) {
        issues.push({ row, service: serviceName, field: "p95_ms", message: "Latency is missing with no safe service median", action: "dropped" });
        return;
      }
      p95Ms = serviceMedian;
      issues.push({ row, service: serviceName, field: "p95_ms", message: `Missing latency imputed with ${serviceName} median (${serviceMedian} ms)`, action: "imputed" });
    }

    if (errors < 0 || errors > requests) {
      errors = Math.min(Math.max(0, errors), requests);
      issues.push({ row, service: serviceName, field: "errors", message: "Error count was clamped to the valid request range", action: "clamped" });
    }

    if (costUsd < 0) {
      costUsd = 0;
      issues.push({ row, service: serviceName, field: "cost_usd", message: "Negative usage cost was clamped to zero", action: "clamped" });
    }

    records.push({
      date: item.date,
      service: serviceName,
      region: item.region.trim().toLowerCase(),
      requests: Math.round(requests),
      errors: Math.round(errors),
      p95Ms,
      costUsd,
    });
  });

  const allDates = [...new Set(records.map((item) => item.date))].sort();
  const services = [...new Set(records.map((item) => item.service))];
  services.forEach((service) => {
    const dates = new Set(records.filter((item) => item.service === service).map((item) => item.date));
    allDates.filter((date) => !dates.has(date)).forEach((date) => {
      issues.push({ row: -1, service, field: "date", message: `${service} has no record for ${date}; gap left unfilled`, action: "noted" });
    });
  });

  return { records, issues };
}
