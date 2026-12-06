export const education = {
  institution: "Instituto Cibertec",
  program: "Computing and Information Technology",
  startYear: 2023,
  endYear: null,
} as const;

export const languages = [
  { id: "es", levelId: "native" },
  { id: "en", levelId: "technicalReading" },
] as const;

export type LanguageId = (typeof languages)[number]["id"];
export type LanguageLevelId = (typeof languages)[number]["levelId"];
