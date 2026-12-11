import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as outlines from "../courseProgramData";
import subjects from "../../app/sveden/professional-program-subjects.json";
import { adultCoursePrices, courseTariffHref, courseTariffKeys } from "./standardCoursePricing";
import programs from "./professionalPrograms.json";
import { extraHours, ProgramLevels } from "./ProgramLevels";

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
    expect(extraHours[course]).toHaveLength(pricing.extensions.length);
    expect(extraHours[course].reduce<number>((sum, hours) => sum + hours, 0)).toBe(256);
    expect(middle.hours - junior.hours).toBe(320);
    const html = renderToStaticMarkup(<ProgramLevels course={course} />);
    expect(html).toContain(courseTariffHref(course));
    for (const title of pricing.extensions) expect(html).toContain(title);
  });
});
