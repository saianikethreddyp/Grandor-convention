import { Save } from "lucide-react";
import type { ReactNode } from "react";
import { BUSINESS } from "@/config/business";
import { Button } from "./ui/Button";

interface BookingLayoutProps {
  onSaveDraft: () => void;
  progress: ReactNode;
  /** Live price panel; omitted on the final summary */
  aside?: ReactNode;
  children: ReactNode;
}

export function BookingLayout({ onSaveDraft, progress, aside, children }: BookingLayoutProps) {
  return (
    <div className="min-h-dvh">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={BUSINESS.logo} alt="" width={44} height={44} className="size-11 shrink-0 rounded-lg bg-white p-1" />
            <div>
              <h1 className="text-base leading-snug font-medium sm:text-lg">Convention Centre Booking &amp; Quotation System</h1>
              <p className="text-sm text-white/70">{BUSINESS.name}, {BUSINESS.venue}</p>
            </div>
          </div>
          <Button variant="onDark" onClick={onSaveDraft}>
            <Save size={18} aria-hidden /> Save Draft
          </Button>
        </div>
      </header>
      {progress}
      <div className={`mx-auto px-4 py-6 sm:px-6 lg:py-8 ${aside ? "grid max-w-7xl items-start gap-8 pb-28 lg:grid-cols-[minmax(0,1fr)_21rem] lg:pb-8" : "max-w-5xl"}`}>
        <main className="min-w-0">{children}</main>
        {aside}
      </div>
    </div>
  );
}
