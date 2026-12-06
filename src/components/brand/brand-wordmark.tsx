import { siteConfig } from "@/config/site";

type BrandWordmarkProps = {
  className?: string;
};

export function BrandWordmark({ className = "" }: BrandWordmarkProps) {
  return (
    <span className={`font-display text-lg tracking-tight ${className}`}>
      {siteConfig.name}
    </span>
  );
}
