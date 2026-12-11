import { describe, expect, it } from "vitest";
import * as outlines from "../courseProgramData";
import subjects from "../../app/sveden/professional-program-subjects.json";
import { adultCoursePrices, courseTariffKeys } from "./standardCoursePricing";
import programs from "./professionalPrograms.json";

const approved: Record<string, string[]> = subjects;

describe("Published professional study plans", () => {
  it.each(courseTariffKeys)("matches the approved curriculum and both price cards for %s", course => {
    const { junior, middle } = programs[course];
    const pricing = adultCoursePrices[course];
    const outline = outlines[`${course}CourseProgramModules` as keyof typeof outlines];
    const core = approved[junior.fileName];
    const extended = approved[middle.fileName];
    expect(outline.map(block => block.title)).toEqual(core);
    expect(outline.reduce((total, block) => total + parseInt(block.tags[0], 10), 0)).toBe(junior.hours);
    expect(extended.filter(title => !core.includes(title))).toEqual(pricing.extensions);
    expect(extended.filter(title => core.includes(title))).toEqual(core);
    expect(pricing.junior.months).toBe(junior.months);
    expect(pricing.middle.months).toBe(middle.months);
    expect(pricing.extensions).toHaveLength(4);
    expect(middle.hours - junior.hours).toBe(320);
  });
});
