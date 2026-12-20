import type { Metadata } from "next";
import Footer from "@/components/layout/footer";
import { BrandStrip } from "@/components/landing/BrandStrip";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { LANDING_FAQS } from "@/components/landing/landing-data";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { ProcessSection } from "@/components/landing/ProcessSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { ServiceHighlightCards } from "@/components/shared/service-highlight-cards";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Climbing Shoe Resole Service in Ontario",
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        url: SITE_URL,
        image: `${SITE_URL}/images/hero-climbing-shoe.webp`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Mississauga",
          addressRegion: "ON",
          addressCountry: "CA",
        },
        priceRange: "$$",
      },
      {
        "@type": "FAQPage",
        mainEntity: LANDING_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground scroll-smooth">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingHeader />

      <main className="flex-1 bg-gradient-to-b from-primary/[0.03] via-muted/20 to-muted/30">
        <HeroSection />
        <BrandStrip />

        <section
          id="services"
          aria-labelledby="services-heading"
          className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] px-4 sm:px-6 lg:px-8">
            <h2
              id="services-heading"
              className="mb-10 text-center text-3xl font-bold tracking-tight sm:text-4xl">
              Services &amp; Pricing
            </h2>
            <ServiceHighlightCards
              ctaPrefix="Select"
              gridClassName="mx-auto grid max-w-4xl gap-6 md:grid-cols-2"
            />
          </div>
        </section>

        <ProcessSection />
        <TestimonialsSection />
        <FaqSection />
        <FinalCtaSection />
      </main>

      <Footer />
    </div>
  );
}
