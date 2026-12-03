import { notFound } from "next/navigation";
import App from "../../App";
import { createPageMetadata } from "../../seo";
import {
  adultCoursePrices, courseTariffFromSlug, courseTariffHref, courseTariffKeys, courseTariffName,
} from "../../../imports/shared/standardCoursePricing";

type Props = { params: Promise<{ course: string }> };

export function generateStaticParams() {
  return courseTariffKeys.map((course) => ({ course: adultCoursePrices[course].path.slice(1) }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props) {
  const course = courseTariffFromSlug((await params).course);
  if (!course) notFound();
  return createPageMetadata({
    title: `Тарифы курса «${courseTariffName(course)}»`,
    description: "Сравните Junior и Middle, состав программы и варианты оплаты курса ИННОПРОГ.",
    path: courseTariffHref(course),
  });
}

export default async function CourseTariffsPage({ params }: Props) {
  const course = courseTariffFromSlug((await params).course);
  if (!course) notFound();
  return <App initialRoute={{ page: "tariffs", course }} />;
}
