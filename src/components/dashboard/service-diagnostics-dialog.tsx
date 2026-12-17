"use client";

import { useEffect, useId, useRef } from "react";
import { AlertTriangle, CheckCircle2, Clock3, ShieldAlert, X } from "lucide-react";
import type { DataIssue, ServiceSummary } from "@/lib/usage/types";

type Props = {
  service: ServiceSummary | null;
  issues: DataIssue[];
  onClose: () => void;
  onFocusService: (service: string) => void;
};

const statusBadge = {
  healthy: "bg-[#e9f7f0] text-[#267858]",
  watch: "bg-[#fff4df] text-[#a96716]",
  critical: "bg-[#fff0ef] text-[#b84b49]",
};

function getReasons(service: ServiceSummary): string[] {
  const reasons: string[] = [];
  if (service.successRate < 98) {
    reasons.push(`Success rate (${service.successRate.toFixed(2)}%) is below the 98.00% critical threshold.`);
  } else if (service.successRate < 99.5) {
    reasons.push(`Success rate (${service.successRate.toFixed(2)}%) is below the 99.50% healthy target.`);
  }

  if (service.trend > 25) {
    reasons.push(`7-day p95 latency degraded by +${service.trend.toFixed(1)}% (above +25% critical threshold).`);
  } else if (service.trend > 10) {
    reasons.push(`7-day p95 latency rose +${service.trend.toFixed(1)}% (above +10% watch threshold).`);
  }

  if (service.p95Ms > 800) {
    reasons.push(`Weighted p95 latency (${Math.round(service.p95Ms)} ms) exceeds 800 ms.`);
  }

  if (!reasons.length) {
    reasons.push("Success rate (>= 99.50%), p95 latency (<= 800 ms), and 7-day trend (<= +10%) are within target.");
  }
  return reasons;
}

export function ServiceDiagnosticsDialog({ service, issues, onClose, onFocusService }: Props) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const serviceIssues = service ? issues.filter((issue) => issue.service === service.service) : [];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (service) {
      if (!dialog.open) {
        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        } else {
          dialog.setAttribute("open", "");
        }
      }
    } else if (dialog.open) {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
    }
  }, [service]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };
    const onPointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };
    const onPointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event)) {
        if (typeof dialog.close === "function") dialog.close();
        else onClose();
      }
    };
    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-[min(92vw,560px)] rounded-2xl border border-[#dce3ef] bg-white p-0 text-[#14213d] shadow-[0_24px_60px_rgba(20,33,61,0.22)]"
    >
      {service && (
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 border-b border-[#eef1f5] pb-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 id={titleId} className="text-lg font-bold tracking-[-0.02em] text-[#14213c]">
                  {service.service}
                </h1>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${statusBadge[service.status]}`}>
                  {service.status === "critical" ? <ShieldAlert className="size-3" /> : service.status === "watch" ? <AlertTriangle className="size-3" /> : <CheckCircle2 className="size-3" />}
                  {service.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#77849a]">
                Regions: {service.regions.join(", ")}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close diagnostics"
              className="grid size-8 place-items-center rounded-lg text-[#68758c] transition hover:bg-[#f2f5fa] hover:text-[#16274c]"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl border border-[#eef1f5] bg-[#fafbfd] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8995a9]">Requests</p>
              <p className="mt-1 text-base font-bold text-[#17233d]">{Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 }).format(service.requests)}</p>
            </div>
            <div className="rounded-xl border border-[#eef1f5] bg-[#fafbfd] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8995a9]">Errors</p>
              <p className="mt-1 text-base font-bold text-[#17233d]">{service.errors.toLocaleString("en")}</p>
            </div>
            <div className="rounded-xl border border-[#eef1f5] bg-[#fafbfd] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8995a9]">Success rate</p>
              <p className="mt-1 text-base font-bold text-[#17233d]">{service.successRate.toFixed(2)}%</p>
            </div>
            <div className="rounded-xl border border-[#eef1f5] bg-[#fafbfd] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8995a9]">Weighted p95</p>
              <p className="mt-1 text-base font-bold text-[#17233d]">{Math.round(service.p95Ms)} ms</p>
            </div>
            <div className="rounded-xl border border-[#eef1f5] bg-[#fafbfd] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8995a9]">7-day trend</p>
              <p className={`mt-1 text-base font-bold ${service.trend > 10 ? "text-[#c04d4a]" : service.trend > 0 ? "text-[#b17820]" : "text-[#28805a]"}`}>
                {service.trend >= 0 ? "+" : ""}{service.trend.toFixed(1)}%
              </p>
            </div>
            <div className="rounded-xl border border-[#eef1f5] bg-[#fafbfd] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8995a9]">Total cost</p>
              <p className="mt-1 text-base font-bold text-[#17233d]">${service.costUsd.toLocaleString("en", { maximumFractionDigits: 2 })}</p>
            </div>
          </div>

          <section className="mt-4 rounded-xl border border-[#e7ecf4] bg-[#f8fafd] p-3.5">
            <h2 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#53617a]">
              <Clock3 className="size-3.5" /> Status rationale
            </h2>
            <ul className="mt-2 space-y-1 text-xs leading-5 text-[#34425c]">
              {getReasons(service).map((reason) => (
                <li key={reason}>• {reason}</li>
              ))}
            </ul>
          </section>

          <section className="mt-4">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#53617a]">
              Data quality notes ({serviceIssues.length})
            </h2>
            {serviceIssues.length ? (
              <ul className="mt-2 space-y-1.5">
                {serviceIssues.map((issue, index) => (
                  <li key={`${issue.action}-${issue.row}-${index}`} className="flex items-start justify-between gap-3 rounded-lg border border-[#eef1f5] bg-white px-3 py-2 text-xs text-[#34425c]">
                    <span>{issue.message}</span>
                    <span className="shrink-0 rounded bg-[#eef3fb] px-1.5 py-0.5 text-[10px] font-semibold capitalize text-[#3459b8]">
                      {issue.action}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 rounded-lg border border-[#eef1f5] bg-[#fafbfd] px-3 py-2 text-xs text-[#77849a]">
                No normalization issues or coverage gaps recorded for this service.
              </p>
            )}
          </section>

          <div className="mt-5 flex items-center justify-end gap-2 border-t border-[#eef1f5] pt-4">
            <button
              type="button"
              onClick={() => {
                onFocusService(service.service);
                onClose();
              }}
              className="rounded-lg bg-[#2457d6] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1e49b8]"
            >
              Filter dashboard to {service.service}
            </button>
            <button
              type="button"
              onClick={onClose}
              autoFocus
              className="rounded-lg border border-[#dfe5ee] bg-white px-3.5 py-2 text-xs font-semibold text-[#34425c] transition hover:bg-[#f2f5fa]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
