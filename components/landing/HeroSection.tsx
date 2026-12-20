import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, Mountain, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="border-b py-12 sm:py-20">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-6">
            <Badge
              variant="secondary"
              className="gap-1.5 border border-primary/20 bg-primary/5 px-3 py-1 text-foreground">
              <Mountain className="h-3.5 w-3.5 text-highlight" />
              Ontario Climbing Shoe Resoles
            </Badge>

            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Give Your Shoes{" "}
              <span className="text-primary">a Second Summit</span>
            </h1>

            <p className="max-w-md text-lg text-muted-foreground">
              Vibram® &amp; Unparallel® resoles with a ~2-week turnaround.
              Keep your broken-in fit for less.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                asChild
                variant="gradient"
                size="lg"
                className="group h-12 px-7 text-base font-semibold">
                <Link href="/resole-form">
                  Start Your Resole
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 px-6 text-base">
                <a href="#services">Pricing</a>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <div
                  className="flex text-amber-500"
                  aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <span className="font-semibold text-foreground">4.9/5</span>
                <span>(4,000+ pairs)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-primary" />
                <span>~2-week turnaround</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border bg-muted shadow-xl">
              <Image
                src="/images/hero-climbing-shoe.webp"
                alt="Climber edging on rock in a resoled climbing shoe"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium">
                    Vibram® XS Grip 2 · XS Edge · Unparallel® RS
                  </span>
                  <Badge variant="highlight" className="shadow-sm">
                    From $45
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
