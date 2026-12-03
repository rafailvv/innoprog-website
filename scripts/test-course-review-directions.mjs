import { readFileSync } from "node:fs";

const reviewsSource = readFileSync("src/app/studentReviewsData.ts", "utf8");

const expectedCourseDirections = {
  PythonCoursePage: "python",
  DataScienceCoursePage: "data-science",
  FrontendCoursePage: "frontend",
  DataAnalystCoursePage: "data-science",
  CppCoursePage: "cpp",
  MobileDeveloperCoursePage: "mobile",
  UnrealEngineCoursePage: "unreal",
  JavaCoursePage: "java",
  MlEngineerCoursePage: "ml",
};

for (const [componentName, direction] of Object.entries(expectedCourseDirections)) {
  const courseName = componentName.replace(/Page$/, "");
  for (const viewport of ["Desktop", "Mobile"]) {
    const source = readFileSync(`src/imports/${courseName}${viewport}/${courseName}${viewport}.tsx`, "utf8");
    if ((source.match(/<CourseReviewCard /g) || []).length !== 4 ||
        !source.includes(`direction="${direction}"`)) {
      throw new Error(`${courseName}${viewport} must render four server-visible ${direction} reviews`);
    }
  }
}

const requiredDirections = new Set(Object.values(expectedCourseDirections));

for (const direction of requiredDirections) {
  const reviewsCount = [...reviewsSource.matchAll(new RegExp(`direction: "${direction}"`, "g"))].length;

  if (reviewsCount < 4) {
    throw new Error(`Direction "${direction}" must have at least 4 reviews, found ${reviewsCount}`);
  }
}

for (const componentName of Object.keys(expectedCourseDirections)) {
  const courseName = componentName.replace(/Page$/, "");
  for (const viewport of ["Desktop", "Mobile"]) {
    const source = readFileSync(
      `src/imports/${courseName}${viewport}/${courseName}${viewport}.tsx`,
      "utf8",
    );

    const pricingSections = source.match(/<CoursePricingOverview\b[^>]*\/>/g) ?? [];
    if (pricingSections.length !== 1 || /\bcompact\b/.test(pricingSections[0]) !== (viewport === "Mobile")) {
      throw new Error(`${courseName}${viewport} must render the course pricing overview once`);
    }
  }
}

console.log("innoprog-website course review direction contracts ok");
