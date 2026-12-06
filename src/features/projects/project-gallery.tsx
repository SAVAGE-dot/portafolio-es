import Image from "next/image";
import type { ProjectMedia } from "@/content/projects";
import type { AppLocale } from "@/i18n/routing";

type ProjectGalleryProps = {
  media: readonly ProjectMedia[];
  locale: AppLocale;
  title: string;
};

export function ProjectGallery({ media, locale, title }: ProjectGalleryProps) {
  if (media.length === 0) {
    return null;
  }

  return (
    <section aria-label={title} className="grid gap-4 md:grid-cols-2">
      {media.map((item) => (
        <figure key={item.src} className="border border-border bg-surface">
          <Image
            src={item.src}
            width={item.width}
            height={item.height}
            alt={item.alt[locale]}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="h-auto w-full"
          />
        </figure>
      ))}
    </section>
  );
}
