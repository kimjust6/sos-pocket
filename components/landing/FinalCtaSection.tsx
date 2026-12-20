import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function FinalCtaSection() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] px-4 sm:px-6 lg:px-8">
        <Card className="border-0 bg-gradient-summit text-white shadow-lg">
          <CardContent className="flex flex-col items-center justify-between gap-6 px-6 py-10 text-center sm:flex-row sm:px-10 sm:text-left">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">
                Ready for fresh rubber?
              </h2>
              <p className="mt-1 text-sm text-white/85 sm:text-base">
                Start your resole order in under 2 minutes.
              </p>
            </div>
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="group h-12 shrink-0 bg-white px-7 text-base font-semibold text-slate-900 hover:bg-white/90">
              <Link href="/resole-form">
                Start Your Order
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
