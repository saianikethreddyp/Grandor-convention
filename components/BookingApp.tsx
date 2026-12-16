"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createEmptyBooking } from "@/lib/booking";
import { buildQuotation } from "@/lib/calculations";
import { formatTimestamp } from "@/lib/format";
import { clearDraft, createReference, loadDraft, saveDraft } from "@/lib/storage";
import { STEPS, SUMMARY_STEP, validateStep } from "@/lib/validation";
import type { Booking, Draft } from "@/types/booking";
import { AdditionalServices } from "./AdditionalServices";
import { BookingLayout } from "./BookingLayout";
import { BookingProgress, type StepStatus } from "./BookingProgress";
import { CustomerDetails } from "./CustomerDetails";
import { FoodSelection } from "./FoodSelection";
import { MakeupSelection } from "./MakeupSelection";
import { MarriageFacilities } from "./MarriageFacilities";
import { PhotographySelection } from "./PhotographySelection";
import { PriceSummary } from "./PriceSummary";
import { QuotationPreview } from "./QuotationPreview";
import { Button } from "./ui/Button";

const STORAGE_FAILED = "This browser could not save the data. Its storage may be full or blocked.";

export function BookingApp() {
  const [booking, setBooking] = useState(createEmptyBooking);
  const [reference, setReference] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  /** Steps opened so far; only these show as complete or incomplete */
  const [visited, setVisited] = useState<number[]>([0]);
  const [showErrors, setShowErrors] = useState(false);
  /** True when there are changes not yet in a draft or a downloaded PDF */
  const [dirty, setDirty] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [message, setMessage] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  const quotation = useMemo(() => buildQuotation(booking), [booking]);
  const errors = showErrors ? validateStep(step, booking) : {};
  const errorCount = Object.keys(errors).length;

  // Saved data is only available in the browser, after the first render
  useEffect(() => setDraft(loadDraft()), []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  const update = <K extends keyof Booking>(key: K, value: Booking[K]) => {
    setBooking((current) => ({ ...current, [key]: value }));
    setDirty(true);
  };

  const showStep = (target: number) => {
    setStep(target);
    setVisited((current) => [...current, target]);
    setShowErrors(false);
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };

  const isComplete = (index: number) => Object.keys(validateStep(index, booking)).length === 0;

  const statuses = STEPS.map((_, index): StepStatus => {
    if (!visited.includes(index) || index === SUMMARY_STEP) return "new";
    return isComplete(index) ? "complete" : "incomplete";
  });

  const revealErrors = () => {
    setShowErrors(true);
    setTimeout(() => document.querySelector("[data-error]")?.scrollIntoView({ block: "center", behavior: "smooth" }), 50);
  };

  /** Any step opens freely, except the summary, which needs every step to be complete. */
  const goTo = (target: number) => {
    if (target === SUMMARY_STEP) {
      const missing = STEPS.findIndex((_, index) => !isComplete(index));
      if (missing !== -1) {
        if (missing !== step) showStep(missing);
        setMessage(`Complete ${STEPS[missing].title} to see the summary`);
        revealErrors();
        return;
      }
      setReference((current) => current ?? createReference());
    }
    showStep(target);
  };

  const goNext = () => (isComplete(step) ? goTo(step + 1) : revealErrors());

  const load = (next: { booking: Booking; reference: string | null; step: number }) => {
    setBooking(next.booking);
    setReference(next.reference);
    setVisited(Array.from({ length: next.step + 1 }, (_, index) => index));
    setDirty(false);
    showStep(next.step);
  };

  const confirmReplace = () => !dirty || window.confirm("Leave this booking? Changes that are not in a saved draft or a downloaded PDF will be lost.");

  const handleSaveDraft = () => {
    const id = reference ?? createReference();
    const next: Draft = { savedAt: new Date().toISOString(), reference: id, step, booking };
    const other = loadDraft();
    if (other && other.reference !== id && !window.confirm("Another booking is already saved as a draft. Replace it with this one?")) return;
    if (!saveDraft(next)) return setMessage(STORAGE_FAILED);
    setReference(id);
    setDraft(next);
    setDirty(false);
    setMessage("Draft saved on this device");
  };

  const foodLines = quotation.categories.find((category) => category.id === "food")?.lines ?? [];

  const guestCount = {
    guestCount: booking.guestCount,
    onGuestCountChange: (count: number) => update("guestCount", count),
  };

  const sections = [
    <MarriageFacilities key="marriage" value={booking.marriage} onChange={(value) => update("marriage", value)} errors={errors} />,
    <FoodSelection key="food" lines={foodLines} value={booking.food} onChange={(value) => update("food", value)} errors={errors} />,
    <PhotographySelection key="photography" value={booking.photography} onChange={(value) => update("photography", value)} errors={errors} />,
    <MakeupSelection key="makeup" value={booking.makeup} onChange={(value) => update("makeup", value)} errors={errors} />,
    <AdditionalServices key="additional" value={booking.additional} onChange={(value) => update("additional", value)} errors={errors} {...guestCount} />,
    <CustomerDetails key="customer" value={booking.customer} onChange={(value) => update("customer", value)} errors={errors} {...guestCount} />,
  ];
  const isSummary = step === SUMMARY_STEP;

  return (
    <BookingLayout
      onSaveDraft={handleSaveDraft}
      progress={<BookingProgress step={step} statuses={statuses} onSelect={goTo} />}
      aside={isSummary ? undefined : <PriceSummary quotation={quotation} />}
    >
      {draft && draft.reference !== reference && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3">
          <p className="text-sm">
            You have a saved draft{draft.booking.customer.fullName && ` for ${draft.booking.customer.fullName}`} from {formatTimestamp(draft.savedAt)}.
          </p>
          <div className="flex gap-2">
            <Button variant="primary" onClick={() => confirmReplace() && load(draft)}>Resume Draft</Button>
            <Button onClick={() => { if (window.confirm("Discard the saved draft?")) { clearDraft(); setDraft(null); } }}>Discard</Button>
          </div>
        </div>
      )}

      <h2 ref={heading} tabIndex={-1} className="mb-5 text-2xl font-medium outline-none">{STEPS[step].title}</h2>

      {isSummary && reference ? (
        <QuotationPreview
          data={{ reference, date: formatTimestamp(new Date().toISOString()), booking, quotation }}
          onEdit={goTo}
          onPrevious={() => goTo(step - 1)}
          onStartNew={() => confirmReplace() && load({ booking: createEmptyBooking(), reference: null, step: 0 })}
          onDownloaded={() => setDirty(false)}
        />
      ) : (
        <form noValidate onSubmit={(event) => { event.preventDefault(); goNext(); }}>
          <div className="space-y-4">{sections[step]}</div>
          {errorCount > 0 && (
            <p role="alert" className="mt-5 text-sm font-medium text-danger">
              {errorCount === 1 ? "1 item needs" : `${errorCount} items need`} attention before you can continue.
            </p>
          )}
          <div className="mt-6 flex justify-between gap-3">
            {step > 0 ? <Button onClick={() => goTo(step - 1)}><ArrowLeft size={18} aria-hidden /> Previous</Button> : <span />}
            <Button type="submit" variant="primary" className="px-6">
              {step === SUMMARY_STEP - 1 ? "View Summary" : "Next"} <ArrowRight size={18} aria-hidden />
            </Button>
          </div>
        </form>
      )}

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-20 z-20 flex justify-center">
        {message && <p className="rounded-lg bg-ink px-4 py-3 text-sm font-medium text-white shadow-lg">{message}</p>}
      </div>
    </BookingLayout>
  );
}
