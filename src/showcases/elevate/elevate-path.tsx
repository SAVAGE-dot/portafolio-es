"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  elevateCourses,
  lessonKey,
  type ElevateCourseId,
  type ElevateLesson,
} from "./elevate-content";

type PathApi = {
  /** Courses in the learning path, always in catalogue order. */
  path: readonly ElevateCourseId[];
  done: ReadonlySet<string>;
  inPath: (id: ElevateCourseId) => boolean;
  toggleCourse: (id: ElevateCourseId) => void;
  toggleLesson: (course: ElevateCourseId, lesson: ElevateLesson) => void;
  reset: () => void;
};

const PathContext = createContext<PathApi | null>(null);

export function useElevatePath() {
  const api = useContext(PathContext);
  if (!api) {
    throw new Error("useElevatePath needs ElevatePathProvider");
  }
  return api;
}

/**
 * Learning path and lesson progress shared by the catalog and the progress
 * panel. It lives only in memory: nothing is saved, and the interface says so.
 */
export function ElevatePathProvider({ children }: { children: ReactNode }) {
  const [picked, setPicked] = useState<readonly ElevateCourseId[]>([]);
  const [finished, setFinished] = useState<readonly string[]>([]);

  const toggleCourse = useCallback((id: ElevateCourseId) => {
    setPicked((current) =>
      current.includes(id)
        ? current.filter((entry) => entry !== id)
        : [...current, id],
    );
    // Dropping a course also forgets its lessons so progress stays honest.
    setFinished((current) =>
      current.filter((entry) => !entry.startsWith(`${id}:`)),
    );
  }, []);

  const toggleLesson = useCallback(
    (course: ElevateCourseId, lesson: ElevateLesson) => {
      const key = lessonKey(course, lesson);
      setFinished((current) =>
        current.includes(key)
          ? current.filter((entry) => entry !== key)
          : [...current, key],
      );
    },
    [],
  );

  const reset = useCallback(() => {
    setPicked([]);
    setFinished([]);
  }, []);

  const api = useMemo<PathApi>(() => {
    const path = elevateCourses
      .map((course) => course.id)
      .filter((id) => picked.includes(id));
    return {
      path,
      done: new Set(finished),
      inPath: (id) => path.includes(id),
      toggleCourse,
      toggleLesson,
      reset,
    };
  }, [picked, finished, toggleCourse, toggleLesson, reset]);

  return <PathContext.Provider value={api}>{children}</PathContext.Provider>;
}
