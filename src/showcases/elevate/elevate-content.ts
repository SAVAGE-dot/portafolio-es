/**
 * Structural data for the ELEVATE showcase. Sentences live in the `Elevate`
 * message namespace. ELEVATE is a fictional learning platform: the courses,
 * lessons and hours are sample content, and no student data exists.
 */
export const elevateSections = ["catalog", "path", "method", "join"] as const;
export type ElevateSection = (typeof elevateSections)[number];

export const elevateAreas = ["design", "code", "data", "writing"] as const;
export type ElevateArea = (typeof elevateAreas)[number];

export const elevateLevels = ["starter", "mid", "pro"] as const;
export type ElevateLevel = (typeof elevateLevels)[number];

export const elevateLessons = ["l1", "l2", "l3", "l4"] as const;
export type ElevateLesson = (typeof elevateLessons)[number];

type Course = {
  id:
    | "shapes"
    | "type"
    | "motion"
    | "web"
    | "react"
    | "perf"
    | "sheets"
    | "story";
  area: ElevateArea;
  level: ElevateLevel;
  /** Sample study time shown on the card. */
  hours: number;
};

export const elevateCourses = [
  { id: "shapes", area: "design", level: "starter", hours: 3 },
  { id: "type", area: "design", level: "mid", hours: 3 },
  { id: "motion", area: "design", level: "pro", hours: 4 },
  { id: "web", area: "code", level: "starter", hours: 4 },
  { id: "react", area: "code", level: "mid", hours: 5 },
  { id: "perf", area: "code", level: "pro", hours: 3 },
  { id: "sheets", area: "data", level: "starter", hours: 3 },
  { id: "story", area: "writing", level: "mid", hours: 2 },
] as const satisfies readonly Course[];
export type ElevateCourseId = (typeof elevateCourses)[number]["id"];

export const elevateMethod = ["make", "feedback", "share"] as const;
export type ElevateMethodId = (typeof elevateMethod)[number];

export const elevateMilestones = ["first", "half", "full"] as const;
export type ElevateMilestone = (typeof elevateMilestones)[number];

export const elevateMarquee = [
  "curious",
  "hands",
  "tiny",
  "daily",
  "shared",
] as const;

export const elevateJoinAreas = elevateAreas;

export type ElevateFilter = {
  area: ElevateArea | "all";
  level: ElevateLevel | "all";
  query: string;
};

export const defaultElevateFilter: ElevateFilter = {
  area: "all",
  level: "all",
  query: "",
};

/** Key used to track a finished lesson. */
export function lessonKey(course: ElevateCourseId, lesson: ElevateLesson) {
  return `${course}:${lesson}`;
}

export function courseDone(course: ElevateCourseId, done: ReadonlySet<string>) {
  return elevateLessons.filter((lesson) => done.has(lessonKey(course, lesson)))
    .length;
}

/** Whole-number percent finished across the courses in the path. */
export function pathPercent(
  path: readonly ElevateCourseId[],
  done: ReadonlySet<string>,
) {
  if (path.length === 0) {
    return 0;
  }
  const total = path.length * elevateLessons.length;
  const finished = path.reduce((sum, id) => sum + courseDone(id, done), 0);
  return Math.round((finished / total) * 100);
}

export function milestoneReached(
  milestone: ElevateMilestone,
  path: readonly ElevateCourseId[],
  done: ReadonlySet<string>,
) {
  const percent = pathPercent(path, done);
  const finished = path.reduce((sum, id) => sum + courseDone(id, done), 0);
  if (milestone === "first") {
    return finished >= 1;
  }
  return milestone === "half"
    ? percent >= 50
    : path.length > 0 && percent === 100;
}
