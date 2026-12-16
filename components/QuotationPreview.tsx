import { FilePlus2, Pencil } from "lucide-react";
import { ESTIMATE_NOTICE } from "@/config/business";
import { formatDate, formatINR, formatNumber } from "@/lib/format";
import type { QuotationDocument } from "@/lib/generatePDF";
import { cleanMobile, STEPS } from "@/lib/validation";
import { PDFGenerator } from "./PDFGenerator";
import { GrandTotal } from "./GrandTotal";
import { AdjustmentRows } from "./PriceSummary";
import { Button } from "./ui/Button";

interface QuotationPreviewProps {
  data: QuotationDocument;
  onEdit: (step: number) => void;
  onPrevious: () => void;
  onStartNew: () => void;
  onDownloaded: () => void;
}

export function QuotationPreview({ data, onEdit, onPrevious, onStartNew, onDownloaded }: QuotationPreviewProps) {
  const { booking, quotation, reference, date } = data;
  const { customer } = booking;
  const details: [string, string][] = [
    ["Quotation number", reference],
    ["Quotation date", date],
    ["Customer name", customer.fullName],
    ["Mobile number", `+91 ${cleanMobile(customer.mobile)}`],
    ["Email", customer.email || "Not provided"],
    ["Event", customer.eventName],
    ["Event date", formatDate(customer.eventDate)],
    ["Expected people", formatNumber(booking.guestCount)],
    ["Address", customer.address],
  ];
  const notes = [
    ["Additional food requirements", booking.food.notes],
    ["Additional requirements", customer.additionalRequirements],
  ].filter(([, text]) => text.trim());

  return (
    <div className="space-y-5">
      <article className="overflow-hidden rounded-xl border border-line bg-white">
        <p className="border-b border-line bg-canvas px-4 py-3 text-sm sm:px-6">{ESTIMATE_NOTICE}</p>

        <section className="px-4 py-5 sm:px-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h3 className="text-lg font-medium">Quotation details</h3>
            <Button variant="quiet" className="-mr-4" onClick={() => onEdit(5)} aria-label="Edit customer information"><Pencil size={18} aria-hidden /> Edit</Button>
          </div>
          <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {details.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-muted">{label}</dt>
                <dd className="font-medium break-words whitespace-pre-line">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {quotation.categories.map((category, index) => (
          <section key={category.id} className="border-t border-line px-4 py-5 sm:px-6">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-lg font-medium">{index + 1}. {category.title}</h3>
              <Button variant="quiet" className="-mr-4" onClick={() => onEdit(index)} aria-label={`Edit ${STEPS[index].title}`}><Pencil size={18} aria-hidden /> Edit</Button>
            </div>
            {category.lines.length === 0 ? (
              <p className="mt-1 text-sm text-muted">No services selected</p>
            ) : (
              <table className="mt-2 w-full table-fixed text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-muted [&>th]:py-2 [&>th]:font-medium">
                    <th>Service</th>
                    <th className="hidden md:table-cell">Selected option</th>
                    <th className="hidden w-44 text-right md:table-cell">Quantity</th>
                    <th className="hidden w-28 text-right md:table-cell">Unit price</th>
                    <th className="w-28 text-right">Total price</th>
                  </tr>
                </thead>
                <tbody>
                  {category.lines.map((item) => (
                    <tr key={item.id} className="border-b border-line align-top [&>td]:py-3">
                      <td className="pr-3 break-words">
                        <span className="font-medium">{item.service}</span>
                        <span className="mt-0.5 block text-muted md:hidden">
                          {item.option}
                          <br />
                          {item.quantityLabel} at {formatINR(item.unitPrice)}
                        </span>
                      </td>
                      <td className="hidden pr-3 break-words text-muted md:table-cell">{item.option}</td>
                      <td className="hidden text-right md:table-cell">{item.quantityLabel}</td>
                      <td className="hidden text-right md:table-cell">{formatINR(item.unitPrice)}</td>
                      <td className="text-right font-medium">{formatINR(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        ))}

        {notes.length > 0 && (
          <section className="space-y-4 border-t border-line px-4 py-5 text-sm sm:px-6">
            {notes.map(([label, text]) => (
              <div key={label}>
                <h3 className="font-medium">{label}</h3>
                <p className="mt-1 break-words whitespace-pre-line text-muted">{text}</p>
              </div>
            ))}
          </section>
        )}

        <section className="border-t border-line px-4 py-5 sm:px-6">
          <div className="ml-auto max-w-md">
            <dl className="space-y-2 text-sm">
            {quotation.categories.map((category) => (
              <div key={category.id} className="flex justify-between gap-4">
                <dt className="text-muted">{category.subtotalLabel}</dt>
                <dd>{formatINR(category.subtotal)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 border-t border-line pt-2 font-medium">
              <dt>Overall subtotal</dt>
              <dd>{formatINR(quotation.subtotal)}</dd>
            </div>
            <AdjustmentRows quotation={quotation} />
            </dl>
            <div className="mt-4 overflow-hidden rounded-lg">
              <GrandTotal amount={quotation.grandTotal} />
            </div>
          </div>
        </section>
      </article>

      <div className="grid gap-3 sm:grid-cols-2 lg:flex lg:justify-between">
        <div className="grid gap-3 sm:contents lg:flex">
          <Button onClick={onPrevious}>Previous</Button>
          <Button onClick={() => onEdit(0)}>Edit Selections</Button>
        </div>
        <div className="grid gap-3 max-sm:order-first sm:contents lg:flex">
          <Button onClick={onStartNew} className="max-sm:order-last"><FilePlus2 size={18} aria-hidden /> Start New Quotation</Button>
          <PDFGenerator data={data} onDownloaded={onDownloaded} />
        </div>
      </div>
    </div>
  );
}
