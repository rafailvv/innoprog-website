import { notFound } from "next/navigation";
import { ApplicationSuccess, applicationSuccessMetadata, type ApplicationSuccessSearchParams } from "../../application/success/ApplicationSuccess";
import { starterPathForDirection, childrenCoursePathForDirection, isCourseDirection } from "../../courseApplications";

export const metadata = applicationSuccessMetadata;

export default async function CourseThanksPage({ params, searchParams }: {
  params: Promise<{ direction: string }>;
  searchParams: ApplicationSuccessSearchParams;
}) {
  const { direction } = await params;
  if (!isCourseDirection(direction)) notFound();

  const { type } = await searchParams;
  return <ApplicationSuccess type={type} returnHref={starterPathForDirection(direction) ?? childrenCoursePathForDirection(direction)} />;
}
