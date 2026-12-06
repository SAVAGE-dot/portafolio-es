type BrandMarkProps = {
  className?: string;
  title?: string;
};

export function BrandMark({ className = "size-8", title }: BrandMarkProps) {
  const labelled = Boolean(title);

  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      role={labelled ? "img" : undefined}
      aria-hidden={labelled ? undefined : true}
      aria-label={title}
      fill="none"
    >
      <path
        fill="currentColor"
        d="M4 4h13.5v3.4H7.8v5.1H16V16H7.8v5.2H17.5V25H4V4Z"
      />
      <path
        className="fill-accent"
        d="M18.2 4H28v3.4h-6.1V9H28v6.6h-9.8v-3.4h6.1V9h-6.1V4Zm0 12.4H28v3.4h-6.1v1.6H28V28h-9.8v-3.4h6.1V23h-6.1v-6.6Z"
      />
    </svg>
  );
}
