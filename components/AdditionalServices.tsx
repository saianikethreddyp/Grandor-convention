import { CloudFog, Crown, Disc3, Drum, Flame, Monitor, Music, PersonStanding, Users, type LucideIcon } from "lucide-react";
import { QUANTITY_SERVICES, SANNAYI_COVERAGE, SERVICE_NAMES } from "@/config/services";
import { formatINR } from "@/lib/format";
import type { QuantityServiceId } from "@/types/booking";
import { CoverageCard } from "./CoverageCard";
import type { SectionProps } from "./MarriageFacilities";
import { RequiredToggle } from "./ui/Choices";
import { ErrorText, NumberField } from "./ui/Fields";
import { ServiceCard } from "./ui/ServiceCard";

const ICONS: Record<QuantityServiceId, LucideIcon> = {
  ledScreens: Monitor,
  djSound: Disc3,
  orchestra: Music,
  chariot: Crown,
  dancers: PersonStanding,
  fogMachine: CloudFog,
  coldFire: Flame,
};

interface AdditionalProps extends SectionProps<"additional"> {
  guestCount: number;
  onGuestCountChange: (count: number) => void;
}

export function AdditionalServices({ value, onChange, errors, guestCount, onGuestCountChange }: AdditionalProps) {
  const row = (id: QuantityServiceId) => {
    const service = QUANTITY_SERVICES[id];
    const selection = value[id];
    const set = (patch: Partial<typeof selection>) => onChange({ ...value, [id]: { ...selection, ...patch } });
    const rate = `${formatINR(service.price)} per ${service.unit[0]}`;
    const errorId = `${id}-error`;
    return (
      <ServiceCard
        key={id}
        row
        icon={ICONS[id]}
        title={service.name}
        note={selection.required ? `${rate}, total ${formatINR(selection.quantity * service.price)}` : rate}
        selected={selection.required}
        action={
          <div className="flex flex-wrap items-center gap-3">
            {selection.required && (
              // Below the switch on narrow screens, so the switch stays put when tapped
              <div className="max-xl:order-last">
                <NumberField compact={{ errorId }} label={service.quantityLabel} max={service.max} value={selection.quantity} onChange={(quantity) => set({ quantity })} error={errors[id]} />
              </div>
            )}
            <RequiredToggle service={service.name} value={selection.required} onChange={(required) => set({ required })} />
          </div>
        }
      >
        {errors[id] && <ErrorText id={errorId} message={errors[id]} />}
      </ServiceCard>
    );
  };

  return (
    <div className="divide-y divide-line rounded-xl border border-line bg-white">
      {(["ledScreens", "djSound", "orchestra"] as const).map(row)}
      <CoverageCard row icon={Drum} title={SERVICE_NAMES.sannayiMela} options={SANNAYI_COVERAGE} value={value.sannayiMela} onChange={(sannayiMela) => onChange({ ...value, sannayiMela })} error={errors.sannayiMela} />
      <ServiceCard
        row
        icon={Users}
        title="People Count"
        note="Shown on the quotation; does not change the price"
        selected={guestCount > 0}
        action={<NumberField compact={{ errorId: "" }} label="Expected number of people" step={50} value={guestCount} onChange={onGuestCountChange} />}
      />
      {(["chariot", "dancers", "fogMachine", "coldFire"] as const).map(row)}
    </div>
  );
}
