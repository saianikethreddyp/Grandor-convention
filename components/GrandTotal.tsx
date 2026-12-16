import { formatINR } from "@/lib/format";

/** The total, framed by the arch from the logo */
export function GrandTotal({ amount }: { amount: number }) {
  return (
    <div className="relative shrink-0 bg-ink text-center text-white">
      <svg viewBox="0 0 336 128" preserveAspectRatio="none" fill="none" aria-hidden className="absolute inset-0 size-full text-gold">
        <path d="M16 128V80C16 36 84 12 168 12s152 24 152 68v48" stroke="currentColor" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        <path d="M24 128V82C24 42 90 20 168 20s144 22 144 62v46" stroke="currentColor" strokeOpacity={0.45} vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="relative flex h-32 flex-col items-center justify-end pb-6">
        <p className="text-sm text-white/75">Grand total</p>
        <output className="text-3xl font-semibold">{formatINR(amount)}</output>
      </div>
    </div>
  );
}
