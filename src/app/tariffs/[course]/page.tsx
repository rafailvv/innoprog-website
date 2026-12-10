import { notFound } from "next/navigation";
import App from "../../App";
import { JsonLd, breadcrumbJsonLd, createPageMetadata, webPageJsonLd } from "../../seo";
import {
  adultCoursePrices, courseTariffFromSlug, courseTariffHref, courseTariffKeys, courseTariffName,
} from "../../../imports/shared/standardCoursePricing";

type Props = { params: Promise<{ course: string }> };

function tariffDetails(course: (typeof courseTariffKeys)[number]) {
  const name = courseTariffName(course);
  return {
    title: `Тарифы курса «${name}»`,
    description: `Стоимость курса «${name}» в ИННОПРОГ. Сравните тарифы Junior и Middle по программе и длительности обучения, посмотрите цены и варианты оплаты.`,
    path: courseTariffHref(course),
  };
}

export function generateStaticParams() {
  return courseTariffKeys.map((course) => ({ course: adultCoursePrices[course].path.slice(1) }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props) {
  const course = courseTariffFromSlug((await params).course);
  if (!course) notFound();
  return createPageMetadata(tariffDetails(course));
}

export default async function CourseTariffsPage({ params }: Props) {
  const course = courseTariffFromSlug((await params).course);
  if (!course) notFound();
  const { path, title, description } = tariffDetails(course);
  return (
    <>
      <JsonLd data={webPageJsonLd({ path, name: title, description })} />
      <JsonLd data={breadcrumbJsonLd([
        { name: "Главная", path: "/" },
        { name: "Стоимость обучения", path: "/tariffs" },
        { name: title, path },
      ])} />
      <App initialRoute={{ page: "tariffs", course }} />
    </>
  );
}
