"use client";

import { ChevronUp } from "lucide-react";
import { useState } from "react";
import { formatINR } from "@/lib/format";
import type { Quotation } from "@/types/booking";
import { GrandTotal } from "./GrandTotal";

/** Discount and tax rows, shared by the live panel and the final summary */
export function AdjustmentRows({ quotation }: { quotation: Quotation }) {
  return (
    <>
      {quotation.discount && (
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{quotation.discount.label}</dt>
          <dd>{formatINR(-quotation.discount.amount)}</dd>
        </div>
      )}
      {quotation.taxes.map((tax) => (
        <div key={tax.label} className="flex justify-between gap-4">
          <dt className="text-muted">{tax.label}</dt>
          <dd>{formatINR(tax.amount)}</dd>
        </div>
      ))}
    </>
  );
}

function Breakdown({ quotation }: { quotation: Quotation }) {
  const active = quotation.categories.filter((category) => category.lines.length > 0);
  if (!active.length) return <p className="text-sm text-muted">Selected services and their prices will appear here.</p>;
  return (
    <div className="space-y-4 text-sm">
      {active.map((category) => (
        <div key={category.id}>
          <div className="flex justify-between gap-4 font-medium">
            <h3>{category.title}</h3>
            <span>{formatINR(category.subtotal)}</span>
          </div>
          <ul className="mt-2 space-y-1 text-muted">
            {category.lines.map((item) => (
              <li key={item.id} className="flex items-end gap-2">
                <span className="min-w-0">{item.service}</span>
                <span aria-hidden className="mb-1 min-w-3 flex-1 border-b border-dotted border-field" />
                <span>{formatINR(item.total)}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {(quotation.discount || quotation.taxes.length > 0) && (
        <dl className="space-y-1 border-t border-line pt-3">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Overall subtotal</dt>
            <dd>{formatINR(quotation.subtotal)}</dd>
          </div>
          <AdjustmentRows quotation={quotation} />
        </dl>
      )}
    </div>
  );
}

/** Side panel on desktop, bottom bar that expands on phones and tablets */
export function PriceSummary({ quotation }: { quotation: Quotation }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <aside aria-label="Live price summary" className="sticky top-22 hidden max-h-[calc(100dvh-7rem)] flex-col overflow-hidden rounded-xl border border-line bg-white lg:flex">
        <h2 className="px-5 pt-5 pb-3 font-medium">Live price summary</h2>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
          <Breakdown quotation={quotation} />
        </div>
        <GrandTotal amount={quotation.grandTotal} />
      </aside>

      <aside aria-label="Live price summary" className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-gold bg-white pb-[env(safe-area-inset-bottom)] shadow-lg lg:hidden">
        {open && (
          <div className="max-h-[55dvh] overflow-y-auto border-b border-line px-4 py-4 sm:px-6">
            <Breakdown quotation={quotation} />
          </div>
        )}
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <span className="flex items-center gap-2 text-sm font-medium">
            <ChevronUp size={18} aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`} />
            {open ? "Hide details" : "Price details"}
          </span>
          <span className="text-xl font-semibold">{formatINR(quotation.grandTotal)}</span>
        </button>
      </aside>
    </>
  );
}
