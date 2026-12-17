"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import dynamic from "next/dynamic";
import { Activity, CheckCircle2, Clock3, Database, RefreshCw, ShieldCheck } from "lucide-react";
import { Header } from "./header";
import { FilterBar, type Filters } from "./filter-bar";
import { MetricCard } from "./metric-card";
import { AttentionCard } from "./attention-card";
import { canonicalService } from "@/lib/usage/normalize";
import type { UsageQuery } from "@/lib/usage/service";
import type { UsageApiResponse } from "@/lib/usage/types";

const TrendChart = dynamic(() => import("./trend-chart").then((module) => module.TrendChart), {
  loading: () => <div className="pulse-soft h-[340px] rounded-2xl border border-[#e1e6ee] bg-white" />,
});

const ServiceTable = dynamic(() => import("./service-table").then((module) => module.ServiceTable), {
  loading: () => <div className="pulse-soft h-[420px] rounded-2xl border border-[#e1e6ee] bg-white" />,
});

type DashboardProps = {
  initialData: UsageApiResponse;
  initialQuery?: UsageQuery;
  initialError?: string;
  availableServices?: string[];
  availableRegions?: string[];
  dateBounds?: { from: string; to: string } | null;
};

export function toUrlSearchParams(filters: Filters, defaults: Filters) {
  const params = new URLSearchParams();
  if (filters.service && filters.service !== "all") params.set("service", filters.service);
  if (filters.region && filters.region !== "all") params.set("region", filters.region);
  if (filters.from && filters.from !== defaults.from) params.set("from", filters.from);
  if (filters.to && filters.to !== defaults.to) params.set("to", filters.to);
  if (filters.search.trim()) params.set("search", filters.search.trim());
  return params;
}

export function Dashboard({
  initialData,
  initialQuery,
  initialError = "",
  availableServices,
  availableRegions,
  dateBounds,
}: DashboardProps) {
  const serviceNames = useMemo(
    () => availableServices ?? initialData.services.map((item) => item.service).toSorted(),
    [availableServices, initialData.services],
  );
  const regions = useMemo(
    () => availableRegions ?? [...new Set(initialData.services.flatMap((item) => item.regions))].toSorted(),
    [availableRegions, initialData.services],
  );
  const bounds = dateBounds !== undefined ? dateBounds : initialData.meta.dateRange;

  const defaultFilters = useMemo<Filters>(() => ({
    service: "all",
    region: "all",
    from: bounds?.from ?? "2026-10-01",
    to: bounds?.to ?? "2026-10-30",
    search: "",
  }), [bounds]);

  const initialFilters = useMemo<Filters>(() => {
    const rawService = initialQuery?.service?.trim();
    const matchedService = rawService && rawService !== "all"
      ? serviceNames.find((name) => canonicalService(name) === canonicalService(rawService)) ?? "all"
      : "all";
    const rawRegion = initialQuery?.region?.trim().toLowerCase();
    const matchedRegion = rawRegion && regions.includes(rawRegion) ? rawRegion : "all";

    return {
      service: matchedService,
      region: matchedRegion,
      from: initialQuery?.from?.trim() || defaultFilters.from,
      to: initialQuery?.to?.trim() || defaultFilters.to,
      search: initialQuery?.search ?? "",
    };
  }, [defaultFilters.from, defaultFilters.to, initialQuery, regions, serviceNames]);

  const [data, setData] = useState(initialData);
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [error, setError] = useState(initialError);
  const [isPending, startTransition] = useTransition();
  const lastFetchedQuery = useRef(JSON.stringify(initialFilters));

  useEffect(() => {
    const queryString = toUrlSearchParams(filters, defaultFilters).toString();
    const nextUrl = queryString ? `${window.location.pathname}?${queryString}` : window.location.pathname;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== nextUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [filters, defaultFilters]);

  useEffect(() => {
    const queryKey = JSON.stringify(filters);
    if (queryKey === lastFetchedQuery.current) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => value && params.set(key, value));
      startTransition(async () => {
        try {
          setError("");
          const response = await fetch(`/api/usage?${params}`, { signal: controller.signal });
          if (!response.ok) {
            const payload = await response.json().catch(() => null) as { error?: string } | null;
            throw new Error(payload?.error || "Could not refresh dashboard data");
          }
          const nextData = await response.json() as UsageApiResponse;
          lastFetchedQuery.current = queryKey;
          setData(nextData);
        } catch (requestError) {
          if ((requestError as Error).name !== "AbortError") setError((requestError as Error).message);
        }
      });
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [filters]);

  const attention = data.services.find((service) => service.status === "critical") ?? data.services.find((service) => service.status === "watch") ?? data.services[0];
  const setService = (service: string) => setFilters((current) => ({ ...current, service, search: "" }));
  const setRegion = (region: string) => setFilters((current) => ({ ...current, region }));
  const number = Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
  const dateLabel = data.meta.dateRange ? `${new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${data.meta.dateRange.from}T00:00:00Z`))} – ${new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${data.meta.dateRange.to}T00:00:00Z`))}` : "No matching dates";

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-[1500px] px-4 pb-12 pt-7 sm:px-6 lg:px-8 lg:pt-9">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2"><span className="inline-flex items-center gap-1.5 rounded-full bg-[#e9f7f0] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-[#287b59]"><span className="size-1.5 rounded-full bg-[#35a879]" /> All systems monitored</span></div>
            <h1 className="mt-3 text-2xl font-bold tracking-[-0.035em] text-[#14213c] sm:text-[30px]">Good morning, Operations</h1>
            <p className="mt-1.5 text-xs text-[#77849a] sm:text-sm">Here’s what needs your attention across the platform.</p>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-[#8793a6]"><Clock3 className="size-3.5" /><span>{dateLabel}</span><span className="mx-1 h-3 w-px bg-[#d8dee8]" /><RefreshCw className={`size-3 ${isPending ? "animate-spin" : ""}`} /><span>{isPending ? "Updating" : "Updated just now"}</span></div>
        </div>

        <div className="mt-7"><FilterBar filters={filters} services={serviceNames} regions={regions} onChange={setFilters} onReset={() => setFilters(defaultFilters)} /></div>
        {error && <div role="alert" className="mt-3 rounded-lg border border-[#ffd7d4] bg-[#fff2f1] px-3 py-2 text-xs text-[#ad4743]">{error}</div>}

        <section aria-label="Key performance indicators" className={`mt-4 grid gap-4 md:grid-cols-3 transition-opacity ${isPending ? "opacity-65" : "opacity-100"}`}>
          <MetricCard label="Total requests" value={number.format(data.summary.totalRequests)} change={data.summary.requestChange} detail="vs previous period" icon={Activity} tone="blue" />
          <MetricCard label="Success rate" value={`${data.summary.successRate.toFixed(2)}%`} change={data.summary.reliabilityChange} changeSuffix="pp" detail="vs previous period" icon={ShieldCheck} tone="violet" />
          <MetricCard label="Weighted p95 latency" value={`${Math.round(data.summary.p95Ms)} ms`} change={data.summary.latencyChange} inverse detail="vs previous period" icon={Clock3} tone="amber" />
        </section>

        <section className={`mt-4 grid items-stretch gap-4 lg:grid-cols-[minmax(0,2.1fr)_minmax(280px,0.9fr)] transition-opacity ${isPending ? "opacity-65" : "opacity-100"}`}>
          <TrendChart data={data.timeline} />
          <AttentionCard service={attention} onSelect={setService} />
        </section>

        <div className={`mt-4 transition-opacity ${isPending ? "opacity-65" : "opacity-100"}`}><ServiceTable services={data.services} issues={data.issues} activeService={filters.service} activeRegion={filters.region} onSelect={setService} onSelectRegion={setRegion} /></div>

        <footer className="mt-5 flex flex-col gap-2 text-[10px] text-[#8c98aa] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4"><span className="inline-flex items-center gap-1.5"><Database className="size-3.5" /> {data.meta.totalRecords} valid records</span><span className="inline-flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-[#3c9d76]" /> {data.meta.issueCount} source issues handled</span></div>
          <span>PulseOps · Operational decisions, made clearer</span>
        </footer>
      </main>
    </div>
  );
}
