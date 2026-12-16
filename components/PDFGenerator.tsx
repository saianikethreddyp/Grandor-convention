"use client";

import { Download, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { downloadQuotationPDF, type QuotationDocument } from "@/lib/generatePDF";
import { Button } from "./ui/Button";

export function PDFGenerator({ data, onDownloaded }: { data: QuotationDocument; onDownloaded: () => void }) {
  const [state, setState] = useState<"idle" | "working" | "failed">("idle");

  const download = async () => {
    setState("working");
    try {
      await downloadQuotationPDF(data);
      setState("idle");
      onDownloaded();
    } catch (error) {
      console.error(error);
      setState("failed");
    }
  };

  return (
    <div>
      <Button variant="primary" disabled={state === "working"} onClick={download} className="w-full">
        {state === "working" ? <LoaderCircle size={18} className="animate-spin" aria-hidden /> : <Download size={18} aria-hidden />}
        {state === "working" ? "Preparing PDF" : "Download PDF Quotation"}
      </Button>
      {state === "failed" && <p role="alert" className="mt-2 text-sm text-danger">The PDF could not be created. Check the connection and try again.</p>}
    </div>
  );
}
