import { ArrowRight, CircleAlert, Sparkles, TrendingUp } from "lucide-react";
import type { ServiceSummary } from "@/lib/usage/types";

export function AttentionCard({ service, onSelect }: { service?: ServiceSummary; onSelect: (service: string) => void }) {
  if (!service) return null;
  const worsening = service.trend > 0;

  return (
    <article className="relative overflow-hidden rounded-2xl border border-[#dce3ef] bg-[#16274c] p-5 text-white shadow-[0_12px_30px_rgba(25,43,82,0.16)]">
      <div className="absolute -right-10 -top-12 size-36 rounded-full bg-[#436ad2]/30 blur-2xl" />
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#aebee5]"><Sparkles className="size-3.5" /> Needs attention</span>
          <span className={`grid size-8 place-items-center rounded-lg ${service.status === "critical" ? "bg-[#ef6a67]/20 text-[#ff9a96]" : "bg-[#f4b85d]/20 text-[#ffd083]"}`}><CircleAlert className="size-4" /></span>
        </div>
        <h2 className="mt-5 text-xl font-bold tracking-[-0.025em]">{service.service}</h2>
        <p className="mt-1.5 text-xs leading-5 text-[#c3cee8]">
          {worsening ? `Response time is ${service.trend.toFixed(1)}% slower over the last 7 days.` : `Reliability is ${service.successRate.toFixed(2)}% for this period.`}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-white/[0.07] p-3"><p className="text-[9px] uppercase tracking-wider text-[#98a9cf]">Weighted p95</p><p className="mt-1 text-lg font-bold">{Math.round(service.p95Ms)}<span className="ml-0.5 text-[10px] font-normal text-[#9badcf]">ms</span></p></div>
          <div className="rounded-xl bg-white/[0.07] p-3"><p className="text-[9px] uppercase tracking-wider text-[#98a9cf]">7-day trend</p><p className="mt-1 flex items-center gap-1 text-lg font-bold text-[#ffb17c]"><TrendingUp className="size-4" />{service.trend.toFixed(1)}%</p></div>
        </div>
        <button onClick={() => onSelect(service.service)} className="mt-5 flex items-center gap-1.5 text-[11px] font-semibold text-[#b9ccff] transition hover:text-white">View service details <ArrowRight className="size-3.5" /></button>
      </div>
    </article>
  );
}
