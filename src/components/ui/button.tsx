import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "text";

const variantClass: Record<ButtonVariant, string> = {
  primary:
    "bg-primary-strong text-primary-foreground hover:brightness-110 active:brightness-95",
  secondary:
    "border border-border bg-surface text-foreground hover:border-primary active:bg-surface-interactive",
  text: "bg-transparent px-2 text-foreground hover:text-accent",
};

export function buttonClassName(
  variant: ButtonVariant = "primary",
  className = "",
) {
  return `inline-flex min-h-11 items-center justify-center rounded-md px-4 py-2 text-body-sm font-medium transition duration-200 ease-out motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 ${variantClass[variant]} ${className}`;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName(variant, className)}
      {...props}
    />
  );
}
