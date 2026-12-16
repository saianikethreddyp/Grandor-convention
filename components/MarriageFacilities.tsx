import { Car, Flower2, Ruler, Snowflake, Sparkles, SquareParking, Theater } from "lucide-react";
import { PRICES } from "@/config/prices";
import { DECORATIONS, HALL_AC, HOUSEKEEPING, PARKING, SERVICE_NAMES, STAGE_HEIGHTS } from "@/config/services";
import { formatINR } from "@/lib/format";
import type { Errors } from "@/lib/validation";
import type { Booking } from "@/types/booking";
import { OptionGroup, RequiredToggle } from "./ui/Choices";
import { NumberField, TextField } from "./ui/Fields";
import { ServiceCard } from "./ui/ServiceCard";

export interface SectionProps<K extends keyof Booking> {
  value: Booking[K];
  onChange: (value: Booking[K]) => void;
  errors: Errors;
}

export function MarriageFacilities({ value, onChange, errors }: SectionProps<"marriage">) {
  const set = (patch: Partial<Booking["marriage"]>) => onChange({ ...value, ...patch });
  return (
    <>
      <ServiceCard
        icon={Flower2}
        title={SERVICE_NAMES.decoration}
        note={`From ${formatINR(Math.min(...DECORATIONS.map((item) => item.price)))}`}
        selected={value.decorationRequired}
        action={<RequiredToggle service={SERVICE_NAMES.decoration} value={value.decorationRequired} onChange={(decorationRequired) => set({ decorationRequired })} />}
      >
        {value.decorationRequired && (
          <>
            <OptionGroup label="Stage decoration" options={DECORATIONS} value={value.decoration} onChange={(decoration) => set({ decoration })} error={errors.decoration} />
            {value.decoration === "custom" && (
              <TextField label="Custom decoration details" required value={value.decorationDetails} onChange={(decorationDetails) => set({ decorationDetails })} error={errors.decorationDetails} inputProps={{ placeholder: "Theme, flowers, colours" }} />
            )}
          </>
        )}
      </ServiceCard>

      <ServiceCard icon={Ruler} title={SERVICE_NAMES.stageHeight} selected={value.stageHeight !== null}>
        <OptionGroup label={SERVICE_NAMES.stageHeight} hideLabel columns="grid-cols-2 xl:grid-cols-4" options={STAGE_HEIGHTS} value={value.stageHeight} onChange={(stageHeight) => set({ stageHeight })} error={errors.stageHeight} />
        {value.stageHeight === "custom" && (
          <NumberField label="Height in feet" max={20} value={value.customStageFeet} onChange={(customStageFeet) => set({ customStageFeet })} error={errors.customStageFeet} />
        )}
      </ServiceCard>

      <ServiceCard
        icon={Theater}
        title={SERVICE_NAMES.completeStage}
        note={formatINR(PRICES.marriage.completeStageSetup)}
        selected={value.completeStage}
        action={<RequiredToggle service={SERVICE_NAMES.completeStage} value={value.completeStage} onChange={(completeStage) => set({ completeStage })} />}
      />

      <ServiceCard icon={Snowflake} title={SERVICE_NAMES.hallAC} selected={value.hallAC !== null && value.hallAC !== "notRequired"}>
        <OptionGroup label={SERVICE_NAMES.hallAC} hideLabel columns="sm:grid-cols-3" options={HALL_AC} value={value.hallAC} onChange={(hallAC) => set({ hallAC })} error={errors.hallAC} />
      </ServiceCard>

      <ServiceCard
        icon={Car}
        title={SERVICE_NAMES.valetParking}
        note={formatINR(PRICES.marriage.valetParking)}
        selected={value.valetParking}
        action={<RequiredToggle service={SERVICE_NAMES.valetParking} value={value.valetParking} onChange={(valetParking) => set({ valetParking })} />}
      />

      <ServiceCard icon={Sparkles} title={SERVICE_NAMES.housekeeping} selected={value.housekeeping !== null && value.housekeeping !== "notRequired"}>
        <OptionGroup label={SERVICE_NAMES.housekeeping} hideLabel columns="sm:grid-cols-3" options={HOUSEKEEPING} value={value.housekeeping} onChange={(housekeeping) => set({ housekeeping })} error={errors.housekeeping} />
      </ServiceCard>

      <ServiceCard icon={SquareParking} title={SERVICE_NAMES.parkingArea} selected={value.parkingArea !== null}>
        <OptionGroup label={SERVICE_NAMES.parkingArea} hideLabel columns="sm:grid-cols-3" options={PARKING} value={value.parkingArea} onChange={(parkingArea) => set({ parkingArea })} error={errors.parkingArea} />
        {value.parkingArea === "custom" && (
          <NumberField label="Number of vehicles" max={5000} step={10} value={value.customVehicles} onChange={(customVehicles) => set({ customVehicles })} error={errors.customVehicles} />
        )}
      </ServiceCard>
    </>
  );
}
