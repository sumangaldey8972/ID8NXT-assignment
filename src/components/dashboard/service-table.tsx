"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, Check, Copy, Filter, Globe, MoreHorizontal, RotateCcw } from "lucide-react";
import { ServiceDiagnosticsDialog } from "./service-diagnostics-dialog";
import type { DataIssue, ServiceSummary } from "@/lib/usage/types";

const statusStyles = {
  healthy: "bg-[#e9f7f0] text-[#267858] before:bg-[#36a979]",
  watch: "bg-[#fff4df] text-[#a96716] before:bg-[#e5a33d]",
  critical: "bg-[#fff0ef] text-[#b84b49] before:bg-[#e06360]",
};

type Props = {
  services: ServiceSummary[];
  issues: DataIssue[];
  activeService: string;
  activeRegion: string;
  onSelect: (service: string) => void;
  onSelectRegion: (region: string) => void;
};

type OpenMenu = {
  service: ServiceSummary;
  top?: number;
  bottom?: number;
  right: number;
};

function formatSummary(service: ServiceSummary) {
  const requests = Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(service.requests);
  const trend = `${service.trend >= 0 ? "+" : ""}${service.trend.toFixed(1)}%`;
  return `${service.service} [${service.status}] — ${service.successRate.toFixed(2)}% success, ${Math.round(service.p95Ms)} ms p95, ${trend} 7d trend, ${requests} requests (${service.errors.toLocaleString("en")} errors)`;
}

export function ServiceTable({ services, issues, activeService, activeRegion, onSelect, onSelectRegion }: Props) {
  const [openMenu, setOpenMenu] = useState<OpenMenu | null>(null);
  const [inspectedService, setInspectedService] = useState<ServiceSummary | null>(null);
  const [copiedService, setCopiedService] = useState("");
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!openMenu) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpenMenu(null);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenu(null);
        triggerRef.current?.focus();
      }
    };
    const handleViewportChange = () => setOpenMenu(null);

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleViewportChange, true);
    window.addEventListener("resize", handleViewportChange);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleViewportChange, true);
      window.removeEventListener("resize", handleViewportChange);
    };
  }, [openMenu]);

  useEffect(() => {
    if (!copiedService) return;
    const timer = window.setTimeout(() => setCopiedService(""), 2200);
    return () => window.clearTimeout(timer);
  }, [copiedService]);

  const toggleMenu = (service: ServiceSummary, button: HTMLButtonElement) => {
    if (openMenu?.service.service === service.service) {
      setOpenMenu(null);
      return;
    }
    triggerRef.current = button;
    const rect = button.getBoundingClientRect();
    const flipUp = window.innerHeight - rect.bottom < 190 && rect.top > 190;
    setOpenMenu({
      service,
      ...(flipUp ? { bottom: window.innerHeight - rect.top + 6 } : { top: rect.bottom + 6 }),
      right: Math.max(12, window.innerWidth - rect.right),
    });
  };

  const copySummary = async (service: ServiceSummary) => {
    const text = formatSummary(service);
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
    setCopiedService(service.service);
    setOpenMenu(null);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[#e1e6ee] bg-white shadow-[0_2px_10px_rgba(28,45,78,0.03)]">
      <div className="flex items-center justify-between border-b border-[#e8ecf2] px-4 py-4 sm:px-5">
        <div>
          <h2 className="text-sm font-bold text-[#1c2943]">Service health</h2>
          <p className="mt-0.5 text-[11px] text-[#8793a6]">Prioritized by operational risk</p>
        </div>
        <div className="flex items-center gap-2">
          {copiedService && (
            <span role="status" className="inline-flex items-center gap-1 rounded-lg bg-[#e9f7f0] px-2.5 py-1.5 text-[10px] font-semibold text-[#267858]">
              <Check className="size-3" /> Copied {copiedService} summary
            </span>
          )}
          <span className="rounded-lg bg-[#f2f5f9] px-2.5 py-1.5 text-[10px] font-semibold text-[#6f7d92]">{services.length} services</span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] border-collapse text-left">
          <thead><tr className="border-b border-[#edf0f4] bg-[#fafbfd] text-[9px] font-bold uppercase tracking-[0.1em] text-[#8d98a9]"><th className="px-5 py-3">Service</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Region</th><th className="px-4 py-3 text-right">Requests</th><th className="px-4 py-3 text-right">Success rate</th><th className="px-4 py-3 text-right">P95 latency</th><th className="px-4 py-3 text-right">Cost</th><th className="px-4 py-3 text-right">7-day trend</th><th className="w-12 px-3 py-3"><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {services.map((service) => {
              const isOpen = openMenu?.service.service === service.service;
              return (
                <tr key={service.service} className="group border-b border-[#eef1f5] last:border-0 hover:bg-[#f9fbfe]">
                  <td className="px-5 py-3.5"><button type="button" onClick={() => onSelect(service.service)} className="flex items-center gap-3 text-xs font-semibold text-[#263650] hover:text-[#2b5bc4]"><span className="grid size-8 place-items-center rounded-lg bg-[#eef3fb] text-[10px] font-bold text-[#526987]">{service.service.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>{service.service}</button></td>
                  <td className="px-4 py-3.5"><span className={`before:mr-1.5 before:inline-block before:size-1.5 before:rounded-full inline-flex rounded-full px-2 py-1 text-[9px] font-bold capitalize ${statusStyles[service.status]}`}>{service.status}</span></td>
                  <td className="px-4 py-3.5 text-[10px] font-medium text-[#65738a]">{service.regions.join(", ")}</td>
                  <td className="px-4 py-3.5 text-right text-[11px] font-medium text-[#4d5b72]">{Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(service.requests)}</td>
                  <td className="px-4 py-3.5 text-right text-[11px] font-semibold text-[#33425b]">{service.successRate.toFixed(2)}%</td>
                  <td className="px-4 py-3.5 text-right text-[11px] font-medium text-[#4d5b72]">{Math.round(service.p95Ms)} ms</td>
                  <td className="px-4 py-3.5 text-right text-[11px] font-medium text-[#4d5b72]">${service.costUsd.toLocaleString("en", { maximumFractionDigits: 0 })}</td>
                  <td className={`px-4 py-3.5 text-right text-[10px] font-bold ${service.trend > 10 ? "text-[#c04d4a]" : service.trend > 0 ? "text-[#b17820]" : "text-[#28805a]"}`}><span className="inline-flex items-center gap-0.5">{service.trend >= 0 ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}{Math.abs(service.trend).toFixed(1)}%</span></td>
                  <td className="px-3 py-3.5">
                    <button
                      type="button"
                      aria-label={`Actions for ${service.service}`}
                      aria-expanded={isOpen}
                      onClick={(event) => toggleMenu(service, event.currentTarget)}
                      className={`grid size-7 place-items-center rounded-md transition hover:bg-[#edf1f6] hover:text-[#40506a] ${isOpen ? "bg-[#edf1f6] text-[#16274c] opacity-100" : "text-[#8b96a8] opacity-60 group-hover:opacity-100"}`}
                    >
                      <MoreHorizontal className="size-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!services.length && <div className="grid h-32 place-items-center text-xs text-[#8b96a8]">No services match these filters.</div>}

      {openMenu && (
        <div
          ref={menuRef}
          style={{
            position: "fixed",
            top: openMenu.top,
            bottom: openMenu.bottom,
            right: openMenu.right,
          }}
          className="z-40 w-52 rounded-xl border border-[#dce3ef] bg-white p-1.5 shadow-[0_14px_34px_rgba(20,33,61,0.16)]"
        >
          {activeService === openMenu.service.service ? (
            <button
              type="button"
              onClick={() => {
                onSelect("all");
                setOpenMenu(null);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#263650] transition hover:bg-[#f2f5fa]"
            >
              <RotateCcw className="size-3.5 text-[#68758c]" />
              Show all services
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onSelect(openMenu.service.service);
                setOpenMenu(null);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#263650] transition hover:bg-[#f2f5fa]"
            >
              <Filter className="size-3.5 text-[#2457d6]" />
              Focus on this service
            </button>
          )}

          {openMenu.service.regions.map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => {
                onSelectRegion(activeRegion === region ? "all" : region);
                setOpenMenu(null);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#263650] transition hover:bg-[#f2f5fa]"
            >
              <Globe className="size-3.5 text-[#68758c]" />
              {activeRegion === region ? `Clear region (${region})` : `Filter region: ${region}`}
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              setInspectedService(openMenu.service);
              setOpenMenu(null);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#263650] transition hover:bg-[#f2f5fa]"
          >
            <Activity className="size-3.5 text-[#68758c]" />
            View diagnostics
          </button>

          <button
            type="button"
            onClick={() => copySummary(openMenu.service)}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#263650] transition hover:bg-[#f2f5fa]"
          >
            <Copy className="size-3.5 text-[#68758c]" />
            Copy status summary
          </button>
        </div>
      )}

      <ServiceDiagnosticsDialog
        service={inspectedService}
        issues={issues}
        onClose={() => setInspectedService(null)}
        onFocusService={onSelect}
      />
    </section>
  );
}
