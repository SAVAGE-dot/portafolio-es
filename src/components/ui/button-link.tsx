import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import { buttonClassName, type ButtonVariant } from "./button";

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
};

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ButtonLinkProps) {
  return <Link className={buttonClassName(variant, className)} {...props} />;
}
