"use client";

import { Check, CircleAlert } from "lucide-react";
import { useEffect, useRef } from "react";
import { STEPS } from "@/lib/validation";
import { Arch } from "./ui/Arch";

export type StepStatus = "new" | "complete" | "incomplete";

interface BookingProgressProps {
  step: number;
  statuses: StepStatus[];
  onSelect: (step: number) => void;
}

/** Every step can be opened at any time. The row scrolls sideways on small screens. */
export function BookingProgress({ step, statuses, onSelect }: BookingProgressProps) {
  const list = useRef<HTMLOListElement>(null);

  // Keep the current step visible when the row is scrollable
  useEffect(() => {
    const row = list.current;
    const item = row?.children[step] as HTMLElement | undefined;
    if (row && item) row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.clientWidth) / 2 });
  }, [step]);

  return (
    <nav aria-label="Booking steps" className="sticky top-0 z-10 border-b border-line bg-white">
      <ol ref={list} className="relative mx-auto flex max-w-7xl gap-3 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:px-6">
        {STEPS.map((item, index) => {
          const current = index === step;
          const status = statuses[index];
          return (
            <li key={item.id} className="min-w-28 flex-1 shrink-0">
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-current={current ? "step" : undefined}
                aria-label={`Step ${index + 1}: ${item.title}${status === "new" ? "" : `, ${status}`}`}
                className="group block min-h-11 w-full py-2 text-left -outline-offset-2"
              >
                <span
                  className={`block h-1 rounded-full transition-colors ${
                    current ? "bg-ink" : status === "complete" ? "bg-gold" : "bg-line group-hover:bg-field"
                  }`}
                />
                <span className={`mt-2 flex items-center gap-2 text-sm whitespace-nowrap transition-colors ${current ? "font-medium text-ink" : "text-muted group-hover:text-ink"}`}>
                  {current ? (
                    <Arch />
                  ) : status === "complete" ? (
                    <Check size={18} className="shrink-0 text-gold-deep" aria-hidden />
                  ) : status === "incomplete" ? (
                    <CircleAlert size={18} className="shrink-0 text-danger" aria-hidden />
                  ) : (
                    <span>{index + 1}.</span>
                  )}
                  {item.short}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
