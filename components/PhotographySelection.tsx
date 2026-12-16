import { Camera, Video } from "lucide-react";
import { PHOTOGRAPHER_COVERAGE, SERVICE_NAMES, VIDEOGRAPHER_COVERAGE } from "@/config/services";
import { CoverageCard } from "./CoverageCard";
import type { SectionProps } from "./MarriageFacilities";

export function PhotographySelection({ value, onChange, errors }: SectionProps<"photography">) {
  return (
    <>
      <CoverageCard icon={Camera} title={SERVICE_NAMES.photographer} options={PHOTOGRAPHER_COVERAGE} value={value.photographer} onChange={(photographer) => onChange({ ...value, photographer })} error={errors.photographer} />
      <CoverageCard icon={Video} title={SERVICE_NAMES.videographer} options={VIDEOGRAPHER_COVERAGE} value={value.videographer} onChange={(videographer) => onChange({ ...value, videographer })} error={errors.videographer} />
    </>
  );
}
