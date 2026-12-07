import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";

type TextLinkProps = ComponentProps<typeof Link>;

export function TextLink({ className = "", ...props }: TextLinkProps) {
  return (
    <Link
      className={`link-underline text-body-sm text-accent ${className}`}
      {...props}
    />
  );
}
