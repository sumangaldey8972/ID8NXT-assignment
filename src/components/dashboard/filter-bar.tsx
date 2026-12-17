import { CalendarDays, ChevronDown, RotateCcw, Search, SlidersHorizontal } from "lucide-react";

export type Filters = { service: string; region: string; from: string; to: string; search: string };

type Props = {
  filters: Filters;
  services: string[];
  regions: string[];
  onChange: (next: Filters) => void;
  onReset: () => void;
};

const inputClass = "h-10 rounded-lg border border-[#dfe5ee] bg-white text-xs text-[#34425c] outline-none transition hover:border-[#c7d1e0] focus:border-[#7b9bea] focus:ring-2 focus:ring-[#dce7ff]";

export function FilterBar({ filters, services, regions, onChange, onReset }: Props) {
  const update = (key: keyof Filters, value: string) => onChange({ ...filters, [key]: value });

  return (
    <section aria-label="Dashboard filters" className="rounded-2xl border border-[#e1e6ee] bg-white p-3 shadow-[0_2px_10px_rgba(28,45,78,0.03)] sm:p-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#53617a] xl:pr-2">
          <span className="grid size-8 place-items-center rounded-lg bg-[#f1f4f9] text-[#596a88]"><SlidersHorizontal className="size-4" /></span>
          Filters
        </div>
        <div className="grid flex-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-[minmax(160px,0.9fr)_minmax(150px,0.8fr)_minmax(250px,1.25fr)_minmax(190px,1fr)_auto]">
          <label className="relative">
            <span className="sr-only">Service</span>
            <select value={filters.service} onChange={(event) => update("service", event.target.value)} className={`${inputClass} w-full appearance-none pl-3 pr-9`}>
              <option value="all">All services</option>
              {services.map((service) => <option key={service} value={service}>{service}</option>)}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-[#8090a8]" />
          </label>
          <label className="relative">
            <span className="sr-only">Region</span>
            <select value={filters.region} onChange={(event) => update("region", event.target.value)} className={`${inputClass} w-full appearance-none pl-3 pr-9`}>
              <option value="all">All regions</option>
              {regions.map((region) => <option key={region} value={region}>{region}</option>)}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-[#8090a8]" />
          </label>
          <div className={`${inputClass} flex items-center gap-1.5 px-3`}>
            <CalendarDays className="mr-1 size-4 shrink-0 text-[#8090a8]" />
            <input aria-label="From date" type="date" value={filters.from} onChange={(event) => update("from", event.target.value)} className="min-w-0 flex-1 bg-transparent outline-none" />
            <span className="text-[#a3adbc]">–</span>
            <input aria-label="To date" type="date" value={filters.to} onChange={(event) => update("to", event.target.value)} className="min-w-0 flex-1 bg-transparent outline-none" />
          </div>
          <label className="relative sm:col-span-2 xl:col-span-1">
            <Search aria-hidden="true" className="absolute left-3 top-3 size-4 text-[#8090a8]" />
            <input value={filters.search} onChange={(event) => update("search", event.target.value)} placeholder="Search services…" className={`${inputClass} w-full pl-9 pr-3`} />
          </label>
          <button onClick={onReset} className="flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold text-[#66748c] transition hover:bg-[#f1f4f8] hover:text-[#29406b]">
            <RotateCcw className="size-3.5" /> Reset
          </button>
        </div>
      </div>
    </section>
  );
}
