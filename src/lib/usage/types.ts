export type RawUsageRecord = {
  date?: unknown;
  service?: unknown;
  region?: unknown;
  requests?: unknown;
  errors?: unknown;
  p95_ms?: unknown;
  cost_usd?: unknown;
};

export type UsageRecord = {
  date: string;
  service: string;
  region: string;
  requests: number;
  errors: number;
  p95Ms: number;
  costUsd: number;
};

export type DataIssue = {
  row: number;
  service?: string;
  field: string;
  message: string;
  action: "canonicalized" | "clamped" | "deduplicated" | "dropped" | "imputed" | "noted";
};

export type ServiceSummary = {
  service: string;
  regions: string[];
  requests: number;
  errors: number;
  successRate: number;
  p95Ms: number;
  costUsd: number;
  trend: number;
  status: "healthy" | "watch" | "critical";
};

export type DashboardSummary = {
  totalRequests: number;
  totalErrors: number;
  successRate: number;
  p95Ms: number;
  totalCostUsd: number;
  requestChange: number;
  reliabilityChange: number;
  latencyChange: number;
};

export type DailyPoint = {
  date: string;
  requests: number;
  errors: number;
  successRate: number;
  p95Ms: number;
};

export type UsageApiResponse = {
  meta: {
    generatedAt: string;
    totalRecords: number;
    dateRange: { from: string; to: string } | null;
    issueCount: number;
  };
  summary: DashboardSummary;
  services: ServiceSummary[];
  timeline: DailyPoint[];
  issues: DataIssue[];
};
