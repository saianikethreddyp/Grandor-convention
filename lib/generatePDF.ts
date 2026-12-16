import type { jsPDF } from "jspdf";
import { BUSINESS, ESTIMATE_NOTICE, TERMS } from "@/config/business";
import type { Booking, Quotation } from "@/types/booking";
import { formatDate, formatINR, formatNumber } from "./format";
import { cleanMobile } from "./validation";

type RGB = [number, number, number];
const INK: RGB = [35, 38, 43];
const MUTED: RGB = [98, 103, 112];
const LINE: RGB = [221, 222, 225];
const GOLD: RGB = [184, 146, 58];
const GOLD_WASH: RGB = [251, 246, 234];

const FONT = "Figtree";
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN = 14;
const RIGHT = PAGE_WIDTH - MARGIN;
const WIDTH = PAGE_WIDTH - MARGIN * 2;
/** Content stops here to leave room for the page footer */
const BOTTOM = PAGE_HEIGHT - 20;

async function fetchBase64(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

export interface QuotationDocument {
  reference: string;
  /** Date shown as the quotation date */
  date: string;
  booking: Booking;
  quotation: Quotation;
}

/** Builds the quotation as a jsPDF document. Libraries load only when first needed. */
export async function createQuotationPDF({ reference, date, booking, quotation }: QuotationDocument): Promise<jsPDF> {
  const [{ jsPDF }, { autoTable }, regular, bold, logo] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
    // Figtree is embedded because the built-in PDF fonts have no rupee sign
    fetchBase64("/fonts/Figtree-Regular.ttf"),
    fetchBase64("/fonts/Figtree-SemiBold.ttf"),
    fetchBase64(BUSINESS.logo).catch(() => null),
  ]);

  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  doc.addFileToVFS("Figtree-Regular.ttf", regular);
  doc.addFont("Figtree-Regular.ttf", FONT, "normal");
  doc.addFileToVFS("Figtree-SemiBold.ttf", bold);
  doc.addFont("Figtree-SemiBold.ttf", FONT, "bold");
  doc.setProperties({ title: `Estimated Booking Quotation ${reference}`, author: BUSINESS.name });

  let y = MARGIN;

  const style = (size: number, color: RGB = INK, weight: "normal" | "bold" = "normal") => {
    doc.setFont(FONT, weight);
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };
  const ensureSpace = (height: number) => {
    if (y + height > BOTTOM) {
      doc.addPage();
      y = MARGIN + 2;
    }
  };
  const rule = (color: RGB, thickness: number, x1 = MARGIN, x2 = RIGHT) => {
    doc.setDrawColor(...color);
    doc.setLineWidth(thickness);
    doc.line(x1, y, x2, y);
  };

  // Header
  if (logo) doc.addImage(`data:image/png;base64,${logo}`, "PNG", MARGIN, y, 20, 20);
  const headerX = logo ? MARGIN + 25 : MARGIN;
  style(16, INK, "bold");
  doc.text(BUSINESS.name, headerX, y + 6);
  style(10, INK);
  doc.text(BUSINESS.venue, headerX, y + 11);
  style(9, MUTED);
  const addressLines: string[] = doc.splitTextToSize(BUSINESS.address, RIGHT - headerX);
  doc.text(addressLines, headerX, y + 16);
  doc.text(`${BUSINESS.phone}  |  ${BUSINESS.email}  |  ${BUSINESS.hours}`, headerX, y + 16 + addressLines.length * 4.4);
  y += Math.max(24, 20 + addressLines.length * 4.4);
  rule(GOLD, 0.7);

  // Title and estimate notice
  y += 10;
  style(15, INK, "bold");
  doc.text("ESTIMATED BOOKING QUOTATION", PAGE_WIDTH / 2, y, { align: "center" });
  y += 4;
  doc.setFillColor(...GOLD_WASH);
  doc.rect(MARGIN, y, WIDTH, 8, "F");
  style(9, INK);
  doc.text(ESTIMATE_NOTICE, PAGE_WIDTH / 2, y + 5.2, { align: "center" });
  y += 14;

  // Quotation information, two columns
  const { customer } = booking;
  const columns: [string, string][][] = [
    [
      ["Quotation no.", reference],
      ["Quotation date", date],
      ["Event type", customer.eventName],
      ["Event date", formatDate(customer.eventDate)],
      ["Expected people", formatNumber(booking.guestCount)],
    ],
    [
      ["Customer name", customer.fullName],
      ["Mobile number", `+91 ${cleanMobile(customer.mobile)}`],
      ["Email", customer.email || "Not provided"],
      ["Address", customer.address],
    ],
  ];
  const columnWidth = WIDTH / 2;
  const columnEnds = columns.map((rows, index) => {
    const x = MARGIN + index * columnWidth;
    let rowY = y;
    for (const [label, value] of rows) {
      style(9, MUTED);
      doc.text(label, x, rowY);
      style(9, INK, "bold");
      const lines: string[] = doc.splitTextToSize(value.trim(), columnWidth - 34);
      doc.text(lines, x + 30, rowY);
      rowY += lines.length * 4.2 + 1.8;
    }
    return rowY;
  });
  y = Math.max(...columnEnds) + 2;

  // Services, one table per category
  for (const category of quotation.categories) {
    if (!category.lines.length) continue;
    ensureSpace(26);
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN, right: MARGIN, top: MARGIN + 2, bottom: PAGE_HEIGHT - BOTTOM },
      pageBreak: "avoid",
      rowPageBreak: "avoid",
      theme: "plain",
      styles: {
        font: FONT,
        fontSize: 9,
        textColor: INK,
        cellPadding: { top: 1.9, bottom: 1.9, left: 2.2, right: 2.2 },
        lineColor: LINE,
        overflow: "linebreak",
      },
      headStyles: { fillColor: INK, textColor: 255, fontStyle: "bold", fontSize: 9 },
      bodyStyles: { lineWidth: { bottom: 0.15 } },
      footStyles: { fontStyle: "bold", fillColor: GOLD_WASH },
      showFoot: "lastPage",
      columnStyles: {
        0: { cellWidth: 56 },
        1: { cellWidth: 46, textColor: MUTED },
        2: { cellWidth: 32, halign: "right" },
        3: { cellWidth: 23, halign: "right" },
        4: { cellWidth: 25, halign: "right" },
      },
      head: [[
        category.title,
        "Selected option",
        { content: "Quantity", styles: { halign: "right" } },
        { content: "Unit price", styles: { halign: "right" } },
        { content: "Total", styles: { halign: "right" } },
      ]],
      body: category.lines.map((item) => [
        item.service,
        item.option,
        item.quantityLabel,
        formatINR(item.unitPrice),
        formatINR(item.total),
      ]),
      foot: [[
        { content: category.subtotalLabel, colSpan: 4, styles: { halign: "right" } },
        { content: formatINR(category.subtotal), styles: { halign: "right" } },
      ]],
      didDrawPage: ({ cursor }) => {
        if (cursor) y = cursor.y;
      },
    });
    y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;
  }

  // Final amount
  const totals: [string, number][] = [
    ...quotation.categories.map((category): [string, number] => [category.subtotalLabel, category.subtotal]),
    ["Overall subtotal", quotation.subtotal],
    ...(quotation.discount ? [[quotation.discount.label, -quotation.discount.amount] as [string, number]] : []),
    ...quotation.taxes.map((tax): [string, number] => [tax.label, tax.amount]),
  ];
  const totalsX = MARGIN + 92;
  ensureSpace(totals.length * 5.6 + 18);
  y += 3;
  for (const [label, amount] of totals) {
    if (label === "Overall subtotal") {
      y -= 1.2;
      rule(LINE, 0.2, totalsX);
      y += 5;
    }
    const strong = label === "Overall subtotal";
    style(9, strong ? INK : MUTED, strong ? "bold" : "normal");
    doc.text(label, totalsX + 3, y);
    style(9, INK, strong ? "bold" : "normal");
    doc.text(formatINR(amount), RIGHT - 2.2, y, { align: "right" });
    y += 5.6;
  }
  doc.setFillColor(...INK);
  doc.rect(totalsX, y - 2, RIGHT - totalsX, 11, "F");
  style(12, [255, 255, 255], "bold");
  doc.text("Grand total", totalsX + 3, y + 5);
  doc.text(formatINR(quotation.grandTotal), RIGHT - 2.2, y + 5, { align: "right" });
  y += 17;

  // Free text can be longer than a page, so it is written line by line
  const paragraph = (title: string, items: string[], numbered = false) => {
    ensureSpace(14);
    style(10, INK, "bold");
    doc.text(title, MARGIN, y);
    y += 5;
    items.forEach((item, index) => {
      style(9, MUTED);
      const indent = numbered ? 5 : 0;
      const lines: string[] = doc.splitTextToSize(item.trim(), WIDTH - indent);
      lines.forEach((text, lineIndex) => {
        ensureSpace(4.5);
        style(9, MUTED);
        if (numbered && lineIndex === 0) doc.text(`${index + 1}.`, MARGIN, y);
        doc.text(text, MARGIN + indent, y);
        y += 4.5;
      });
    });
    y += 4;
  };
  if (booking.food.notes.trim()) {
    paragraph("Additional food requirements", [booking.food.notes]);
  }
  if (customer.additionalRequirements.trim()) {
    paragraph("Additional requirements", [customer.additionalRequirements]);
  }
  paragraph("Terms and conditions", TERMS, true);

  // Signatures
  ensureSpace(30);
  y += 18;
  const signatureWidth = 70;
  for (const [x, label, name] of [
    [MARGIN, "Customer signature", customer.fullName],
    [RIGHT - signatureWidth, "Convention centre representative", BUSINESS.name],
  ] as [number, string, string][]) {
    rule(INK, 0.25, x, x + signatureWidth);
    style(9, INK, "bold");
    doc.text(label, x, y + 5);
    style(8.5, MUTED);
    doc.text((doc.splitTextToSize(name.trim(), signatureWidth) as string[])[0] ?? "", x, y + 9.5);
  }

  // Footer on every page
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    y = PAGE_HEIGHT - 15;
    rule(GOLD, 0.35);
    style(8, MUTED);
    doc.text(`${BUSINESS.name}  |  ${BUSINESS.phone}  |  ${BUSINESS.email}`, MARGIN, y + 5);
    doc.text(`${reference}  |  Page ${page} of ${pages}`, RIGHT, y + 5, { align: "right" });
  }

  return doc;
}

export async function downloadQuotationPDF(data: QuotationDocument) {
  const doc = await createQuotationPDF(data);
  const name = data.booking.customer.fullName.trim().replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
  doc.save(`Quotation-${data.reference}${name ? `-${name}` : ""}.pdf`);
}
