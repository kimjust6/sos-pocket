import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";

const TESTIMONIALS = [
  {
    initials: "AK",
    name: "Alex K.",
    role: "V10 Boulderer",
    content: "My Miuras edge even crisper than out of the box.",
  },
  {
    initials: "SM",
    name: "Sarah M.",
    role: "Route Setter",
    content: "Fast turnaround and consistent quality every single pair.",
  },
  {
    initials: "MD",
    name: "Mike D.",
    role: "Gym Owner",
    content: "Fair pricing, great craft, and far less rubber waste.",
  },
];

export function TestimonialsSection() {
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] px-4 sm:px-6 lg:px-8">
        <h2
          id="reviews-heading"
          className="mb-10 text-center text-3xl font-bold tracking-tight sm:text-4xl">
          Climber Reviews
        </h2>

        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          {TESTIMONIALS.map((t) => (
            <Card key={t.name}>
              <CardContent className="flex h-full flex-col justify-between pt-6">
                <div className="space-y-3">
                  <div className="flex gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed">
                    &ldquo;{t.content}&rdquo;
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-3 border-t pt-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
