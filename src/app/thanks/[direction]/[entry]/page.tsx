import { notFound, permanentRedirect } from "next/navigation";
import { ApplicationSuccess, applicationSuccessMetadata, type ApplicationSuccessSearchParams } from "../../../application/success/ApplicationSuccess";
import { courseDirectionForThanks, courseThanksPath } from "../../../courseApplications";

export const metadata = applicationSuccessMetadata;

export default async function LeadEntryThanksPage({ params, searchParams }: {
  params: Promise<{ direction: string; entry: string }>;
  searchParams: ApplicationSuccessSearchParams;
}) {
  const { direction, entry } = await params;
  const courseDirection = courseDirectionForThanks(`/thanks/${direction}/${entry}`);
  if (!courseDirection && !(direction === "home" && entry === "doubts")) notFound();

  const { type } = await searchParams;
  if (courseDirection) {
    const path = courseThanksPath(courseDirection);
    const query = typeof type === "string" && type !== "trial" ? `?${new URLSearchParams({ type })}` : "";
    permanentRedirect(path + query);
  }
  return <ApplicationSuccess type={type} />;
}
