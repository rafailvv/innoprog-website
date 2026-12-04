import { notFound } from "next/navigation";
import { ApplicationSuccess, applicationSuccessMetadata, type ApplicationSuccessSearchParams } from "../../../application/success/ApplicationSuccess";
import { childrenCoursePathForDirection, courseDirectionForThanks } from "../../../courseApplications";

export const metadata = applicationSuccessMetadata;

export default async function LeadEntryThanksPage({ params, searchParams }: {
  params: Promise<{ direction: string; entry: string }>;
  searchParams: ApplicationSuccessSearchParams;
}) {
  const { direction, entry } = await params;
  const courseDirection = courseDirectionForThanks(`/thanks/${direction}/${entry}`);
  if (!courseDirection && !(direction === "home" && entry === "doubts")) notFound();

  const { type } = await searchParams;
  return <ApplicationSuccess type={type} returnHref={courseDirection ? childrenCoursePathForDirection(courseDirection) : undefined} />;
}
