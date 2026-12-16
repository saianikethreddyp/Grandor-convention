"use client";

import { useId } from "react";
import type { Option } from "@/config/services";
import { formatINR } from "@/lib/format";
import { ErrorText } from "./Fields";

const tileClass = (selected: boolean, error?: string) =>
  `relative flex min-h-14 items-center gap-3 rounded-lg border px-4 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${
    selected
      ? "border-gold bg-gold-wash ring-1 ring-gold ring-inset"
      : `bg-white hover:border-field ${error ? "border-danger" : "border-line"}`
  }`;

function Mark({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid size-5 shrink-0 place-items-center rounded-full border transition-colors ${selected ? "border-ink bg-ink" : "border-field bg-white"}`}
    >
      {selected && <span className="size-2 rounded-full bg-white" />}
    </span>
  );
}

interface ChoiceGroupProps<T extends string> {
  /** Read by screen readers; visible unless hideLabel is set */
  label: string;
  hideLabel?: boolean;
  options: (Omit<Option<T>, "price"> & { price?: number })[];
  error?: string;
  columns?: string;
}

/** Single choice, shown as tiles with their prices */
export function OptionGroup<T extends string>({
  label, hideLabel, options, value, onChange, error, columns = "sm:grid-cols-2",
}: ChoiceGroupProps<T> & { value: T | null; onChange: (value: T) => void }) {
  const name = useId();
  return (
    <fieldset>
      <legend className={hideLabel ? "sr-only" : "mb-2 text-sm font-medium"}>{label}</legend>
      <div className={`grid gap-3 ${columns}`}>
        {options.map((option) => (
          <label key={option.id} className={tileClass(value === option.id, error)}>
            <input type="radio" name={name} className="sr-only" checked={value === option.id} onChange={() => onChange(option.id)} />
            <Mark selected={value === option.id} />
            <span className="min-w-0">
              <span className="block text-sm font-medium">{option.label}</span>
              {option.price ? (
                <span className="block text-sm text-muted">
                  {formatINR(option.price)}
                  {option.per && ` ${option.per}`}
                </span>
              ) : null}
            </span>
          </label>
        ))}
      </div>
      <ErrorText message={error} />
    </fieldset>
  );
}

/** Required / Not Required switch */
export function RequiredToggle({ service, value, onChange }: { service: string; value: boolean; onChange: (value: boolean) => void }) {
  const name = useId();
  return (
    <fieldset className="shrink-0">
      <legend className="sr-only">{service}</legend>
      <div className="inline-flex rounded-lg bg-canvas p-1">
        {[
          { label: "Not Required", on: false },
          { label: "Required", on: true },
        ].map((item) => (
          <label
            key={item.label}
            className={`flex h-9 items-center rounded px-3 text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-ink ${
              value !== item.on ? "text-muted hover:text-ink" : item.on ? "bg-ink text-white" : "bg-white text-ink shadow-sm"
            }`}
          >
            <input type="radio" name={name} className="sr-only" checked={value === item.on} onChange={() => onChange(item.on)} />
            {item.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
