export const skillGroups = [
  {
    id: "backend",
    items: [
      "C#",
      ".NET",
      "Python",
      "FastAPI",
      "Java",
      "Node.js",
      "PHP",
      "Laravel",
      "REST APIs",
    ],
  },
  {
    id: "frontend",
    items: ["React", "Next.js", "TypeScript", "JavaScript", "Angular"],
  },
  {
    id: "mobile",
    items: ["Android", "Kotlin", "Java", "Flutter"],
  },
  {
    id: "databases",
    items: ["SQL Server", "MySQL", "Redis"],
  },
  {
    id: "cloud",
    items: [
      "Docker",
      "AWS Lambda",
      "AWS API Gateway",
      "GitHub Actions",
      "CI/CD",
      "Vercel",
    ],
  },
  {
    id: "engineering",
    items: ["SOLID", "Clean Code", "architecture", "performance", "database"],
  },
  {
    id: "ai",
    items: [
      "Cursor",
      "Claude",
      "agents",
      "context",
      "prompting",
      "testing",
      "review",
      "documentation",
    ],
  },
] as const;

export type SkillGroupId = (typeof skillGroups)[number]["id"];
