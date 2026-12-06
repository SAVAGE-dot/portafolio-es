import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";

type TextLinkProps = ComponentProps<typeof Link>;

export function TextLink({ className = "", ...props }: TextLinkProps) {
  return (
    <Link
      className={`text-body-sm text-accent underline-offset-4 hover:underline ${className}`}
      {...props}
    />
  );
}
