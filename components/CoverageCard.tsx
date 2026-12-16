import type { LucideIcon } from "lucide-react";
import type { Option } from "@/config/services";
import { formatINR } from "@/lib/format";
import type { CoverageId, CoverageSelection } from "@/types/booking";
import { OptionGroup, RequiredToggle } from "./ui/Choices";
import { ServiceCard } from "./ui/ServiceCard";

interface CoverageCardProps {
  icon: LucideIcon;
  title: string;
  options: Option<CoverageId>[];
  value: CoverageSelection;
  onChange: (value: CoverageSelection) => void;
  error?: string;
  row?: boolean;
}

/** A service charged by event day or for all events */
export function CoverageCard({ icon, title, options, value, onChange, error, row }: CoverageCardProps) {
  return (
    <ServiceCard
      row={row}
      icon={icon}
      title={title}
      note={`From ${formatINR(Math.min(...options.map((option) => option.price)))}`}
      selected={value.required}
      action={<RequiredToggle service={title} value={value.required} onChange={(required) => onChange({ ...value, required })} />}
    >
      {value.required && (
        <OptionGroup label={`${title} coverage`} hideLabel options={options} value={value.coverage} onChange={(coverage) => onChange({ ...value, coverage })} error={error} />
      )}
    </ServiceCard>
  );
}
