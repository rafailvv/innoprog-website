import { ApplicationSuccess, applicationSuccessMetadata, type ApplicationSuccessSearchParams } from "./ApplicationSuccess";

export const metadata = applicationSuccessMetadata;

export default async function ApplicationSuccessPage({ searchParams }: { searchParams: ApplicationSuccessSearchParams }) {
  const { type } = await searchParams;
  return <ApplicationSuccess type={type} />;
}
