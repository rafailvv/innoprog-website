export const localPreview = process.env.NEXT_PUBLIC_LOCAL_PREVIEW === "true";

// A static preview can share the site's existing public files while keeping its own assets isolated.
export const previewPrefix = localPreview ? process.env.NEXT_PUBLIC_PREVIEW_PREFIX || "" : "";

export function previewPathname(pathname: string | null) {
  return previewPrefix && pathname?.startsWith(`${previewPrefix}/`)
    ? pathname.slice(previewPrefix.length)
    : pathname;
}
