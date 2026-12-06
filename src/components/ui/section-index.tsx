type SectionIndexProps = {
  value: string;
};

export function SectionIndex({ value }: SectionIndexProps) {
  return (
    <p
      data-chapter-index
      className="flex items-center gap-4 font-mono text-label text-muted uppercase"
    >
      <span>{value}</span>
      <span
        aria-hidden="true"
        data-chapter-rule
        className="chapter-rule h-px w-12 sm:w-20"
      />
    </p>
  );
}
