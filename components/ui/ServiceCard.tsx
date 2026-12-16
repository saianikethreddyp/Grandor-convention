import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface ServiceCardProps {
  icon: LucideIcon;
  title: string;
  /** Price or short explanation under the title */
  note?: string;
  selected?: boolean;
  /** Compact form without its own frame, for use inside a grouped list */
  row?: boolean;
  action?: ReactNode;
  children?: ReactNode;
}

export function ServiceCard({ icon: Icon, title, note, selected = false, row = false, action, children }: ServiceCardProps) {
  return (
    <section className={row ? "px-4 py-3 sm:px-5" : "rounded-xl border border-line bg-white p-4 sm:p-5"}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 items-center gap-3">
          <Icon size={18} aria-hidden className={`shrink-0 transition-colors ${selected ? "text-ink" : "text-muted"}`} />
          <div className="min-w-0">
            <h3 className="font-medium">{title}</h3>
            {note && <p className="text-sm text-muted">{note}</p>}
          </div>
        </div>
        {action}
      </div>
      {children && <div className={row ? "mt-3" : "mt-4 space-y-4"}>{children}</div>}
    </section>
  );
}
