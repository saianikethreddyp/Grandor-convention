"use client";

import { CircleAlert, Minus, Plus } from "lucide-react";
import { useId, type InputHTMLAttributes } from "react";

export function ErrorText({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} data-error className="mt-2 flex items-start gap-2 text-sm text-danger">
      <CircleAlert size={18} className="mt-px shrink-0" aria-hidden />
      {message}
    </p>
  );
}

const inputClass = (error?: string) =>
  `w-full rounded-lg border bg-white px-3 text-base transition-colors ${error ? "border-danger" : "border-field hover:border-ink"}`;

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  multiline?: boolean;
  inputProps?: Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">;
  className?: string;
}

export function TextField({ label, value, onChange, error, hint, required, multiline, inputProps, className = "" }: TextFieldProps) {
  const id = useId();
  const shared = {
    id,
    value,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
    "aria-required": required,
  };
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label} {!required && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {multiline ? (
        <textarea {...shared} rows={3} maxLength={1000} onChange={(e) => onChange(e.target.value)} className={`${inputClass(error)} py-3`} />
      ) : (
        <input maxLength={160} {...inputProps} {...shared} onChange={(e) => onChange(e.target.value)} className={`${inputClass(error)} h-11`} />
      )}
      {hint && !error && <p id={`${id}-hint`} className="mt-2 text-sm text-muted">{hint}</p>}
      <ErrorText id={`${id}-error`} message={error} />
    </div>
  );
}

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
  /** Amount added or removed by the minus and plus buttons */
  step?: number;
  error?: string;
  hint?: string;
  /** Hides the label visually and leaves the error message to the parent, which gives its id */
  compact?: { errorId: string };
}

export function NumberField({ label, value, onChange, max = 100000, step = 1, error, hint, compact }: NumberFieldProps) {
  const id = useId();
  const set = (next: number) => onChange(Math.min(Math.max(next, 0), max));
  const stepButton = "grid size-11 shrink-0 place-items-center text-muted transition-colors hover:bg-canvas hover:text-ink disabled:opacity-40";
  return (
    <div>
      <label htmlFor={id} className={compact ? "sr-only" : "mb-2 block text-sm font-medium"}>{label}</label>
      <div className={`flex w-44 overflow-hidden rounded-lg border bg-white transition-colors ${error ? "border-danger" : "border-field hover:border-ink"}`}>
        <button type="button" className={stepButton} disabled={value <= 0} onClick={() => set(value - step)} aria-label={`Decrease: ${label}`}>
          <Minus size={18} aria-hidden />
        </button>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          value={value === 0 ? "" : String(value)}
          onChange={(e) => set(Number(e.target.value.replace(/\D/g, "")))}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? (compact?.errorId ?? `${id}-error`) : hint ? `${id}-hint` : undefined}
          className="h-11 w-full min-w-0 text-center text-base font-medium -outline-offset-2"
        />
        <button type="button" className={stepButton} disabled={value >= max} onClick={() => set(value + step)} aria-label={`Increase: ${label}`}>
          <Plus size={18} aria-hidden />
        </button>
      </div>
      {hint && !error && <p id={`${id}-hint`} className="mt-2 text-sm text-muted">{hint}</p>}
      {!compact && <ErrorText id={`${id}-error`} message={error} />}
    </div>
  );
}
