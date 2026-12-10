import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEFAULT_OG_IMAGE_PATH, DEFAULT_OG_IMAGE_SIZE, SITE_NAME, SITE_URL, absoluteUrl } from "../../seo";
import { SvedenPage } from "../SvedenPage";
import { SVEDEN_SECTIONS, SVEDEN_SECTION_SLUGS, type SvedenSectionSlug } from "../data";

// Keep known sections prerendered, but let unknown slugs reach notFound().
// Next 15's static-only fallback otherwise logs an internal NoFallbackError.
export const dynamicParams = true;

export function generateStaticParams() {
  return SVEDEN_SECTION_SLUGS.map((section) => ({ section }));
}

function isSection(value: string): value is SvedenSectionSlug {
  return (SVEDEN_SECTION_SLUGS as readonly string[]).includes(value);
}

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params;
  if (!isSection(section)) notFound();
  const info = SVEDEN_SECTIONS[section];
  const url = `${SITE_URL}/sveden/${section}`;
  return {
    title: `${info.title} — ${SITE_NAME}`,
    description: info.description,
    alternates: { canonical: url },
    openGraph: {
      title: info.title,
      description: info.description,
      url,
      type: "website",
      images: [{ url: absoluteUrl(DEFAULT_OG_IMAGE_PATH), ...DEFAULT_OG_IMAGE_SIZE, alt: info.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: info.title,
      description: info.description,
      images: [absoluteUrl(DEFAULT_OG_IMAGE_PATH)],
    },
    robots: { index: false, follow: true },
  };
}

export default async function SvedenSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!isSection(section)) notFound();
  return <SvedenPage section={section} />;
}
