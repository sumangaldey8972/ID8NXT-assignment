export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-10 place-items-center rounded-xl bg-[#2457d6] shadow-[0_8px_24px_rgba(36,87,214,0.25)]">
        <svg aria-hidden="true" className="size-5 text-white" viewBox="0 0 24 24" fill="none">
          <path d="M4 14.5 8.2 10l3.2 3.2L20 5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 5h4v4" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-[17px] font-bold tracking-[-0.03em] text-[#15213b]">PulseOps</span>
          <span className="rounded bg-[#e9eef8] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#60708c]">Live</span>
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8c98ac]">Operations intelligence</p>
      </div>
    </div>
  );
}
