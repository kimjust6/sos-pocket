import { describe, expect, it } from "vitest";
import { createPageMetadata, SITE_NAME } from "@/lib/site-config";

describe("lib/site-config", () => {
  it("builds canonical, OpenGraph, and Twitter metadata for public routes", () => {
    const meta = createPageMetadata({
      title: "Resole Services",
      description: "Vibram and Unparallel resoles.",
      path: "/store",
    });

    expect(meta.title).toBe("Resole Services");
    expect(meta.alternates?.canonical).toBe("/store");
    expect(meta.openGraph?.title).toBe(`Resole Services | ${SITE_NAME}`);
    expect(meta.openGraph?.url).toBe("/store");
    expect(meta.twitter?.title).toBe(`Resole Services | ${SITE_NAME}`);
  });
});
