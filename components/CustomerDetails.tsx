import { toISODate } from "@/lib/format";
import type { SectionProps } from "./MarriageFacilities";
import { NumberField, TextField } from "./ui/Fields";

interface CustomerProps extends SectionProps<"customer"> {
  guestCount: number;
  onGuestCountChange: (count: number) => void;
}

export function CustomerDetails({ value, onChange, errors, guestCount, onGuestCountChange }: CustomerProps) {
  const field = (key: keyof typeof value) => ({
    value: value[key],
    onChange: (next: string) => onChange({ ...value, [key]: next }),
    error: errors[key],
  });
  return (
    <div className="grid gap-5 rounded-xl border border-line bg-white p-4 sm:grid-cols-2 sm:p-6">
      <TextField label="Customer Full Name" required {...field("fullName")} inputProps={{ autoComplete: "off" }} />
      <TextField label="Mobile Number" required {...field("mobile")} inputProps={{ type: "tel", autoComplete: "off", maxLength: 18 }} />
      <TextField label="Email Address" {...field("email")} inputProps={{ type: "email", autoComplete: "off" }} />
      <TextField label="Event Name" required {...field("eventName")} inputProps={{ placeholder: "Wedding, reception, engagement" }} />
      <TextField label="Event Date" required {...field("eventDate")} inputProps={{ type: "date", min: toISODate(new Date()) }} />
      <NumberField label="Expected Guest Count" step={50} value={guestCount} onChange={onGuestCountChange} error={errors.guestCount} />
      <TextField className="sm:col-span-2" label="Address" required multiline {...field("address")} />
      <TextField className="sm:col-span-2" label="Additional Requirements" multiline {...field("additionalRequirements")} />
    </div>
  );
}
