"use client";

import { useId, useRef, useState } from "react";
import type { DailyPoint } from "@/lib/usage/types";

type Metric = "requests" | "successRate" | "p95Ms";

const options: { key: Metric; label: string }[] = [
  { key: "requests", label: "Requests" },
  { key: "successRate", label: "Reliability" },
  { key: "p95Ms", label: "P95 latency" },
];

function shortDate(date: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

function fullDate(date: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

export function TrendChart({ data }: { data: DailyPoint[] }) {
  const [metric, setMetric] = useState<Metric>("requests");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const gradientId = useId().replaceAll(":", "");
  const width = 780;
  const height = 245;
  const pad = { top: 18, right: 16, bottom: 30, left: 55 };
  const values = data.map((point) => point[metric]);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const range = max - min || 1;
  const coords = data.map((point, index) => ({
    x: pad.left + (index / Math.max(1, data.length - 1)) * (width - pad.left - pad.right),
    y: pad.top + (1 - (point[metric] - min) / range) * (height - pad.top - pad.bottom),
  }));
  const path = coords.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const area = coords.length ? `${path} L${coords.at(-1)!.x},${height - pad.bottom} L${coords[0].x},${height - pad.bottom} Z` : "";

  const safeIndex = activeIndex !== null && activeIndex < data.length ? activeIndex : null;
  const activePoint = safeIndex !== null ? coords[safeIndex] : null;
  const activeDatum = safeIndex !== null ? data[safeIndex] : null;
  const flipLeft = activePoint ? activePoint.x / width > 0.65 : false;
  const tooltipTopPct = activePoint ? Math.min(46, Math.max(4, (activePoint.y / height) * 100 - 12)) : 0;

  const format = (value: number) => metric === "requests" ? Intl.NumberFormat("en", { notation: "compact" }).format(value) : metric === "successRate" ? `${value.toFixed(2)}%` : `${Math.round(value)}ms`;
  const compactCount = (value: number) => Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 }).format(value);

  const selectByPointer = (clientX: number) => {
    if (!svgRef.current || !coords.length) return;
    if (coords.length === 1) {
      setActiveIndex(0);
      return;
    }
    const rect = svgRef.current.getBoundingClientRect();
    if (!rect.width) return;
    const svgX = ((clientX - rect.left) / rect.width) * width;
    const ratio = (svgX - pad.left) / (width - pad.left - pad.right);
    const nearest = Math.round(Math.max(0, Math.min(1, ratio)) * (coords.length - 1));
    setActiveIndex(nearest);
  };

  return (
    <article className="rounded-2xl border border-[#e1e6ee] bg-white p-4 shadow-[0_2px_10px_rgba(28,45,78,0.03)] sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-[#1c2943]">Performance trend</h2>
          <p className="mt-0.5 text-[11px] text-[#8793a6]">Daily performance across the selected period</p>
        </div>
        <div className="flex w-fit rounded-lg bg-[#f2f5f9] p-1">
          {options.map((option) => <button key={option.key} onClick={() => setMetric(option.key)} className={`rounded-md px-2.5 py-1.5 text-[10px] font-semibold transition sm:px-3 ${metric === option.key ? "bg-white text-[#2d4f9f] shadow-sm" : "text-[#7e8a9d] hover:text-[#40506c]"}`}>{option.label}</button>)}
        </div>
      </div>

      {data.length ? (
        <div className="mt-5 overflow-x-auto">
          <div className="relative min-w-[620px]">
            <svg
              ref={svgRef}
              role="img"
              aria-label={`${options.find((item) => item.key === metric)?.label} trend chart`}
              viewBox={`0 0 ${width} ${height}`}
              className="w-full select-none"
              onPointerMove={(event) => selectByPointer(event.clientX)}
              onClick={(event) => selectByPointer(event.clientX)}
              onPointerLeave={(event) => {
                if (event.pointerType !== "touch") setActiveIndex(null);
              }}
            >
              <defs><linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3867d8" stopOpacity="0.25" /><stop offset="1" stopColor="#3867d8" stopOpacity="0" /></linearGradient></defs>
              {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
                const y = pad.top + tick * (height - pad.top - pad.bottom);
                const value = max - tick * range;
                return <g key={tick}><line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="#edf0f4" /><text x={pad.left - 10} y={y + 3} textAnchor="end" fill="#98a3b4" fontSize="9">{format(value)}</text></g>;
              })}
              <path d={area} fill={`url(#${gradientId})`} />
              <path d={path} fill="none" stroke="#3766d5" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              {activePoint && (
                <line
                  x1={activePoint.x}
                  x2={activePoint.x}
                  y1={pad.top}
                  y2={height - pad.bottom}
                  stroke="#c2d1eb"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
              )}
              {coords.map((point, index) => {
                const isTick = index % Math.max(1, Math.ceil(coords.length / 6)) === 0 || index === coords.length - 1;
                const isActive = index === safeIndex;
                return (
                  <g key={data[index].date}>
                    {isTick && (
                      <>
                        <circle cx={point.x} cy={point.y} r="3" fill="white" stroke="#3766d5" strokeWidth="2" />
                        <text x={point.x} y={height - 9} textAnchor="middle" fill={isActive ? "#2d4f9f" : "#8e99aa"} fontWeight={isActive ? "700" : undefined} fontSize="9">{shortDate(data[index].date)}</text>
                      </>
                    )}
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="10"
                      fill="transparent"
                      tabIndex={0}
                      role="button"
                      aria-label={`${fullDate(data[index].date)}: ${compactCount(data[index].requests)} requests, ${data[index].successRate.toFixed(2)}% success rate, ${Math.round(data[index].p95Ms)} ms p95 latency`}
                      className="cursor-pointer outline-none"
                      onFocus={() => setActiveIndex(index)}
                      onBlur={() => setActiveIndex((current) => (current === index ? null : current))}
                    />
                  </g>
                );
              })}
              {activePoint && (
                <g className="pointer-events-none">
                  <circle cx={activePoint.x} cy={activePoint.y} r="7.5" fill="#3766d5" fillOpacity="0.18" />
                  <circle cx={activePoint.x} cy={activePoint.y} r="4.2" fill="#3766d5" stroke="white" strokeWidth="2" />
                </g>
              )}
            </svg>

            {activePoint && activeDatum && (
              <div
                role="status"
                aria-live="polite"
                style={{
                  top: `${tooltipTopPct}%`,
                  ...(flipLeft
                    ? { right: `${((width - activePoint.x) / width) * 100}%`, marginRight: "12px" }
                    : { left: `${(activePoint.x / width) * 100}%`, marginLeft: "12px" }),
                }}
                className="pointer-events-none absolute z-10 w-48 rounded-xl border border-[#dce3ef] bg-white/95 p-3 shadow-[0_12px_28px_rgba(22,39,76,0.14)] backdrop-blur-sm"
              >
                <p className="border-b border-[#eef1f5] pb-1.5 text-[11px] font-bold text-[#16274c]">{fullDate(activeDatum.date)}</p>
                <dl className="mt-2 space-y-1 text-[11px]">
                  <div className="flex items-center justify-between gap-3">
                    <dt className={metric === "requests" ? "font-semibold text-[#2d4f9f]" : "text-[#78859a]"}>Requests</dt>
                    <dd className="font-semibold tabular-nums text-[#17233d]">{compactCount(activeDatum.requests)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className={metric === "successRate" ? "font-semibold text-[#2d4f9f]" : "text-[#78859a]"}>Success rate</dt>
                    <dd className="font-semibold tabular-nums text-[#17233d]">{activeDatum.successRate.toFixed(2)}%</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className={metric === "p95Ms" ? "font-semibold text-[#2d4f9f]" : "text-[#78859a]"}>P95 latency</dt>
                    <dd className="font-semibold tabular-nums text-[#17233d]">{Math.round(activeDatum.p95Ms)} ms</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#78859a]">Errors</dt>
                    <dd className="font-medium tabular-nums text-[#4d5b72]">{activeDatum.errors.toLocaleString("en")}</dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        </div>
      ) : <div className="grid h-[245px] place-items-center text-xs text-[#8c98a9]">No data for this filter</div>}
    </article>
  );
}
