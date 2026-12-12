import historical from "./history.json";
import { matchesGrade, type Olympiad, type Stage } from "./catalog";

export const years = Object.keys(historical).reverse();
export const seasonLabel = (year: string) => year + "/" + String(Number(year) + 1).slice(-2);
type Row = [string, string, string, string, number];

export function pastEvents(year: string, rows: Olympiad[], grade: number) {
  const items = new Map(rows.map((i) => [i.slug, i]));
  return ((historical[year] || []) as Row[]).flatMap(([slug, date, end, label, id]) => {
    const item = items.get(slug);
    const group = label.match(/для (\d+)(?:[-–](\d+))? класс/);
    const grades = group ? [+group[1], +(group[2] || group[1])] : undefined;
    if (!item || (grades && !matchesGrade(grades, grade))) return [];
    const e: Stage = { date, end: end || undefined, label: label.replace(/(\d)-(\d)/g, "$1–$2") };
    return [{ item, e, source: item.calendar + "/events/" + id + "?year=" + year }];
  });
}
export function archiveYears(item: Olympiad) {
  return years.filter((year) => pastEvents(year, [item], 0).length);
}
