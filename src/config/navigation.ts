export const sectionNavigation = [
  { href: "/#work", key: "work" },
  { href: "/experiences", key: "experiences" },
  { href: "/#about", key: "about" },
  { href: "/#experience", key: "experience" },
] as const;

export const contactHref = "/contact";

export type SectionHref = (typeof sectionNavigation)[number]["href"];
