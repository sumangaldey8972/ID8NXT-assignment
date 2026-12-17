import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

type Props = {
  label: string;
  value: string;
  detail: string;
  change: number;
  changeSuffix?: string;
  inverse?: boolean;
  icon: LucideIcon;
  tone: "blue" | "violet" | "amber";
};

const tones = {
  blue: "bg-[#eaf1ff] text-[#2859ce]",
  violet: "bg-[#f0edff] text-[#6c54cf]",
  amber: "bg-[#fff4df] text-[#c47b19]",
};

export function MetricCard({ label, value, detail, change, changeSuffix = "%", inverse, icon: Icon, tone }: Props) {
  const positive = inverse ? change <= 0 : change >= 0;
  const neutral = Math.abs(change) < 0.01;
  const TrendIcon = neutral ? Minus : change >= 0 ? ArrowUpRight : ArrowDownRight;

  return (
    <article className="group rounded-2xl border border-[#e1e6ee] bg-white p-5 shadow-[0_2px_10px_rgba(28,45,78,0.03)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(28,45,78,0.08)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#8995a9]">{label}</p>
          <p className="mt-2 text-[28px] font-bold tracking-[-0.04em] text-[#17233d]">{value}</p>
        </div>
        <span className={`grid size-10 place-items-center rounded-xl ${tones[tone]}`}><Icon className="size-[18px]" /></span>
      </div>
      <div className="mt-4 flex items-center gap-2 border-t border-[#eef1f5] pt-3">
        <span className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${neutral ? "bg-[#f0f2f6] text-[#6f7b8e]" : positive ? "bg-[#e8f7ef] text-[#25845b]" : "bg-[#fff0ef] text-[#c74c49]"}`}>
          <TrendIcon className="size-3" /> {Math.abs(change).toFixed(changeSuffix === "pp" ? 2 : 1)}{changeSuffix}
        </span>
        <span className="text-[10px] text-[#909bad]">{detail}</span>
      </div>
    </article>
  );
}
