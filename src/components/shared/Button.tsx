import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "quiet";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-[0.97] disabled:pointer-events-none";

const variants: Record<ButtonVariant, string> = {
  primary: "min-h-14 px-7 bg-ink text-ground disabled:bg-panel disabled:text-quiet",
  secondary: "min-h-14 px-7 bg-panel text-ink disabled:text-quiet",
  quiet: "min-h-11 px-3 text-[15px] text-quiet hover:text-ink disabled:opacity-50"
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant };

export function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: ButtonVariant };

export function ButtonLink({ variant = "primary", className = "", ...props }: LinkProps) {
  return <a className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
