import type { Metadata } from "next";

export const SITE_NAME = "SOS Resoles";
export const SITE_TITLE = "SOS Resoles | Climbing Shoe Resole Service";
export const SITE_DESCRIPTION =
  "Summit Outdoor Store is an Ontario climbing shoe resole workshop and outdoor shop. Full resoles with Vibram and Unparallel rubber, plus toe rand repair.";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "https://sosresoles.ca";

const DEFAULT_OG_IMAGE = "/images/hero-climbing-shoe.webp";

export function createPageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      locale: "en_CA",
      url: path,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: `${title} — ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}
