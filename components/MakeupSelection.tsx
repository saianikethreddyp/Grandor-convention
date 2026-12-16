import { Brush } from "lucide-react";
import { PRICES } from "@/config/prices";
import { SERVICE_NAMES } from "@/config/services";
import { formatINR } from "@/lib/format";
import type { SectionProps } from "./MarriageFacilities";
import { RequiredToggle } from "./ui/Choices";
import { ServiceCard } from "./ui/ServiceCard";

export function MakeupSelection({ value, onChange }: SectionProps<"makeup">) {
  return (["bride", "groom"] as const).map((person) => (
    <ServiceCard
      key={person}
      icon={Brush}
      title={SERVICE_NAMES[person]}
      note={formatINR(PRICES.makeup[person])}
      selected={value[person]}
      action={<RequiredToggle service={SERVICE_NAMES[person]} value={value[person]} onChange={(required) => onChange({ ...value, [person]: required })} />}
    />
  ));
}
