import type { AdultCourseOverviewKey } from "./adultCourseOverviewContent";
import { courseLearningContent } from "./courseLearningContent";
import { CourseLearningSteps } from "./CourseLearningSteps";

export function AdultCourseStart({ course, compact = false }: {
  course: AdultCourseOverviewKey;
  compact?: boolean;
}) {
  return <CourseLearningSteps {...courseLearningContent[course]} compact={compact} />;
}
