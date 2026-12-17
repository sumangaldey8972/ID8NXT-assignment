import { Bell, ChevronDown, HelpCircle } from "lucide-react";
import { Logo } from "@/components/ui/logo";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e1e7f0] bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1500px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />
        <div className="flex items-center gap-1.5 sm:gap-3">
          <button aria-label="Help" className="grid size-9 place-items-center rounded-lg text-[#68758c] transition hover:bg-[#f2f5fa] hover:text-[#263552]">
            <HelpCircle className="size-[18px]" />
          </button>
          <button aria-label="Notifications" className="relative grid size-9 place-items-center rounded-lg text-[#68758c] transition hover:bg-[#f2f5fa] hover:text-[#263552]">
            <Bell className="size-[18px]" />
            <span className="absolute right-2 top-1.5 size-1.5 rounded-full bg-[#ef6a67] ring-2 ring-white" />
          </button>
          <div className="mx-1 hidden h-7 w-px bg-[#e4e9f1] sm:block" />
          <button className="flex items-center gap-2.5 rounded-xl p-1.5 pr-2 transition hover:bg-[#f2f5fa]">
            <span className="grid size-8 place-items-center rounded-lg bg-[#edf2ff] text-xs font-bold text-[#3459b8]">OP</span>
            <span className="hidden text-left sm:block">
              <span className="block text-xs font-semibold text-[#263552]">Operations</span>
              <span className="block text-[10px] text-[#8a96a9]">Admin workspace</span>
            </span>
            <ChevronDown className="hidden size-3.5 text-[#8a96a9] sm:block" />
          </button>
        </div>
      </div>
    </header>
  );
}
