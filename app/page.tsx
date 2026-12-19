"use client";

import { ThemeToggle } from "@/app/common/components/themeToggle";
import { isAuthenticated } from "@/app/common/services/pocketbase.service";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  ArrowRight,
  Clock,
  Menu,
  Mountain,
  Recycle,
  Shield,
  Sparkles,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const navLinks = [
  { label: "Services", href: "#services" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Reviews", href: "#reviews" },
  { label: "FAQ", href: "#faq" },
];

const supportedBrands = [
  "La Sportiva",
  "Scarpa",
  "Evolv",
  "Five Ten",
  "Black Diamond",
  "Tenaya",
  "Mad Rock",
];

const services = [
  {
    icon: Recycle,
    title: "Full Resole",
    badge: "Most Popular",
    featured: true,
    price: "From $45",
    summary: "Half-sole replacement with Vibram® or Unparallel® rubber.",
  },
  {
    icon: Sparkles,
    title: "Rand Repair",
    badge: "Add-on",
    featured: false,
    price: "From $25",
    summary: "Toe rand patch to restore tension before upper damage.",
  },
  {
    icon: Shield,
    title: "Heel Patch",
    badge: "Targeted",
    featured: false,
    price: "From $20",
    summary: "Heel rubber reinforcement for aggressive downturned shoes.",
  },
];

const processSteps = [
  {
    step: "01",
    title: "Submit Form",
    description: "Pick your rubber and repair options online.",
  },
  {
    step: "02",
    title: "Ship Shoes",
    description: "Send your clean, dry pair to our Ontario shop.",
  },
  {
    step: "03",
    title: "Expert Resole",
    description: "Hand-prepped, bonded, and edged to factory spec.",
  },
  {
    step: "04",
    title: "Climb Again",
    description: "Fresh rubber back at your door in ~2 weeks.",
  },
];

const testimonials = [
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

const faqs = [
  {
    question: "When should I resole my shoes?",
    answer:
      "Before a hole wears through the thin toe rand. Catching it early avoids extra rand repair costs.",
  },
  {
    question: "What rubber do you use?",
    answer:
      "Vibram® XS Grip 2, Vibram® XS Edge, and Unparallel® RS. Choose your preference in the form.",
  },
  {
    question: "How long does it take?",
    answer:
      "About 2 weeks from when your shoes arrive, depending on volume and rand work.",
  },
  {
    question: "Which brands do you resole?",
    answer:
      "All major brands—La Sportiva, Scarpa, Evolv, Five Ten, Black Diamond, Tenaya, Mad Rock, and more.",
  },
];

const Home = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setIsLoggedIn(isAuthenticated());
  }, []);

  return (
    <TooltipProvider>
      <div className="flex min-h-screen w-full flex-col bg-background text-foreground scroll-smooth">
        {/* Sticky Navigation Header */}
        <header className="sticky top-0 z-50 w-full border-b bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
          <div className="mx-auto flex h-16 max-w-7xl 3xl:max-w-[1800px] items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-bold tracking-tight">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Mountain className="h-5 w-5" />
              </div>
              <span className="text-base font-bold">SOS Resoles</span>
            </Link>

            <nav
              aria-label="Primary"
              className="hidden items-center gap-8 text-sm font-medium md:flex">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-muted-foreground transition-colors hover:text-foreground">
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="hidden items-center gap-2 md:flex">
              <ThemeToggle />
              <Link href={isLoggedIn ? "/orders" : "/auth/login"}>
                <Button variant="ghost" size="sm">
                  {isLoggedIn ? "My Orders" : "Log in"}
                </Button>
              </Link>
              <Link href="/resole-form">
                <Button size="sm" className="gap-1.5">
                  Start Resole
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-2 md:hidden">
              <ThemeToggle />
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Open navigation menu">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-72">
                  <SheetHeader className="text-left">
                    <SheetTitle className="flex items-center gap-2">
                      <Mountain className="h-5 w-5 text-primary" />
                      SOS Resoles
                    </SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 flex flex-col gap-3">
                    {navLinks.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="rounded-md px-2 py-2 text-base font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
                        {link.label}
                      </a>
                    ))}
                    <div className="my-2 border-t" />
                    <Link
                      href="/resole-form"
                      onClick={() => setMobileMenuOpen(false)}>
                      <Button className="w-full gap-2">
                        Start Resole
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link
                      href={isLoggedIn ? "/orders" : "/auth/login"}
                      onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full">
                        {isLoggedIn ? "My Orders" : "Log in"}
                      </Button>
                    </Link>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </header>

        <main className="flex-1">
          {/* Hero Section */}
          <section className="border-b py-12 sm:py-20">
            <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] px-4 sm:px-6 lg:px-8">
              <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="space-y-6 lg:col-span-6">
                  <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                    <Mountain className="h-3.5 w-3.5" />
                    Ontario Climbing Shoe Resoles
                  </Badge>

                  <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                    Give Your Shoes{" "}
                    <span className="text-muted-foreground">
                      a Second Summit
                    </span>
                  </h1>

                  <p className="max-w-md text-lg text-muted-foreground">
                    Vibram® &amp; Unparallel® resoles with a ~2-week
                    turnaround. Keep your broken-in fit for less.
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <Link href="/resole-form">
                      <Button
                        size="lg"
                        className="group h-12 px-7 text-base font-semibold">
                        Start Your Resole
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                      </Button>
                    </Link>
                    <a href="#services">
                      <Button
                        variant="outline"
                        size="lg"
                        className="h-12 px-6 text-base">
                        Pricing
                      </Button>
                    </a>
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
                      <span className="font-semibold text-foreground">
                        4.9/5
                      </span>
                      <span>(4,000+ pairs)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-primary" />
                      <span>~2-week turnaround</span>
                    </div>
                  </div>
                </div>

                {/* Hero Photo */}
                <div className="lg:col-span-6">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border bg-muted shadow-xl">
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
                        <Badge className="bg-white text-black hover:bg-white/90">
                          From $45
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Supported Brands Strip */}
          <section
            aria-label="Supported shoe brands"
            className="border-b bg-muted/30 py-6">
            <div className="mx-auto flex max-w-7xl 3xl:max-w-[1800px] flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 text-sm font-semibold text-muted-foreground sm:px-6 lg:px-8">
              {supportedBrands.map((brand) => (
                <span key={brand}>{brand}</span>
              ))}
            </div>
          </section>

          {/* Services & Pricing */}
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

              <div className="grid gap-6 md:grid-cols-3">
                {services.map((service) => (
                  <Card
                    key={service.title}
                    className={`flex flex-col justify-between ${
                      service.featured ? "border-primary shadow-md" : ""
                    }`}>
                    <CardHeader>
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <service.icon className="h-5 w-5" />
                        </div>
                        <Badge
                          variant={service.featured ? "default" : "secondary"}>
                          {service.badge}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl">{service.title}</CardTitle>
                      <div className="text-2xl font-bold">{service.price}</div>
                    </CardHeader>

                    <CardContent className="flex-1">
                      <p className="text-sm text-muted-foreground">
                        {service.summary}
                      </p>
                    </CardContent>

                    <CardFooter>
                      <Link href="/resole-form" className="w-full">
                        <Button
                          variant={service.featured ? "default" : "outline"}
                          className="w-full gap-2">
                          Select {service.title}
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          {/* How It Works */}
          <section
            id="how-it-works"
            aria-labelledby="process-heading"
            className="border-y bg-muted/30 py-16 sm:py-20">
            <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] px-4 sm:px-6 lg:px-8">
              <h2
                id="process-heading"
                className="mb-10 text-center text-3xl font-bold tracking-tight sm:text-4xl">
                How It Works
              </h2>

              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {processSteps.map((item, index) => (
                  <div key={item.step} className="relative flex flex-col">
                    {index < processSteps.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="absolute left-14 top-6 hidden h-px w-[calc(100%-2.5rem)] bg-border lg:block"
                      />
                    )}
                    <div className="relative z-10 mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground">
                      {item.step}
                    </div>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Testimonials */}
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

              <div className="grid gap-6 md:grid-cols-3">
                {testimonials.map((t) => (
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
                          <p className="text-xs text-muted-foreground">
                            {t.role}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section
            id="faq"
            aria-labelledby="faq-heading"
            className="border-t bg-muted/30 py-16 sm:py-20">
            <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
              <h2
                id="faq-heading"
                className="mb-8 text-center text-3xl font-bold tracking-tight sm:text-4xl">
                FAQ
              </h2>

              <Accordion
                type="single"
                collapsible
                className="rounded-xl border bg-card px-5">
                {faqs.map((faq, index) => (
                  <AccordionItem
                    key={faq.question}
                    value={`faq-${index}`}
                    className={index === faqs.length - 1 ? "border-b-0" : ""}>
                    <AccordionTrigger className="text-left text-sm font-medium hover:no-underline sm:text-base">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>

          {/* Final CTA */}
          <section className="py-16">
            <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] px-4 sm:px-6 lg:px-8">
              <Card className="border-0 bg-primary text-primary-foreground">
                <CardContent className="flex flex-col items-center justify-between gap-6 px-6 py-10 text-center sm:flex-row sm:px-10 sm:text-left">
                  <div>
                    <h2 className="text-2xl font-bold sm:text-3xl">
                      Ready for fresh rubber?
                    </h2>
                    <p className="mt-1 text-sm text-primary-foreground/80 sm:text-base">
                      Start your resole order in under 2 minutes.
                    </p>
                  </div>
                  <Link href="/resole-form">
                    <Button
                      size="lg"
                      variant="secondary"
                      className="group h-12 shrink-0 px-7 text-base font-semibold">
                      Start Your Order
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t bg-muted/30">
          <div className="mx-auto flex max-w-7xl 3xl:max-w-[1800px] flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <Mountain className="h-4 w-4 text-primary" />
              <span>Summit Outdoor Store</span>
            </div>
            <nav aria-label="Footer" className="flex flex-wrap gap-6">
              <a href="#services" className="hover:text-foreground">
                Services
              </a>
              <a href="#how-it-works" className="hover:text-foreground">
                How It Works
              </a>
              <a href="#faq" className="hover:text-foreground">
                FAQ
              </a>
              <Link href="/resole-form" className="hover:text-foreground">
                Resole Form
              </Link>
              <Link href="/store" className="hover:text-foreground">
                Store
              </Link>
            </nav>
            <span className="text-xs">
              © {new Date().getFullYear()} Summit Outdoor Store
            </span>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
};

export default Home;
