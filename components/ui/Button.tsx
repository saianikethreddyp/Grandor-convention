import type { ButtonHTMLAttributes } from "react";

const VARIANTS = {
  primary: "bg-ink text-white hover:bg-ink-hover",
  secondary: "border border-line bg-white text-ink hover:border-field",
  quiet: "text-muted hover:bg-canvas hover:text-ink",
  onDark: "border border-white/25 text-white hover:bg-white/10 focus-visible:outline-white",
};

export function Button({
  variant = "secondary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
