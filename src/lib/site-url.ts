/**
 * Resolves the canonical public origin for sitemaps, robots.txt, and metadata.
 * Priority: explicit NEXT_PUBLIC_SITE_URL -> Vercel's production domain -> default fallback.
 */
export function getSiteUrl(): string {
  const explicit = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
  if (explicit) {
    return /^https?:\/\//i.test(explicit) ? explicit : `https://${explicit}`;
  }

  const vercelProd = (process.env.VERCEL_PROJECT_PRODUCTION_URL || "").trim().replace(/\/+$/, "");
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//i, "")}`;
  }

  return "https://aurabydaniyal.vercel.app";
}
