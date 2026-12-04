import { ApplicationSuccess, applicationSuccessMetadata, type ApplicationSuccessSearchParams } from "../../application/success/ApplicationSuccess";

export const metadata = applicationSuccessMetadata;

export default async function ChildrenThanksPage({ searchParams }: { searchParams: ApplicationSuccessSearchParams }) {
  const { type } = await searchParams;
  return <ApplicationSuccess type={type} returnHref="/children" />;
}
