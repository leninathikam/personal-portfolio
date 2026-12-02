"use client";

import { Printer } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export default function PrintButton({ slug }: { slug: string }) {
  return (
    <button
      onClick={() => {
        trackEvent("project_one_pager_print", { project: slug });
        window.print();
      }}
      className="folio-button primary print:hidden"
    >
      <Printer size={14} />
      Save as PDF
    </button>
  );
}
