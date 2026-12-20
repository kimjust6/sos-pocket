"use client";

import { ThemeToggle } from "@/components/shared/themeToggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { ArrowRight, Menu, Mountain } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const navLinks = [
  { label: "Services", href: "#services" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Reviews", href: "#reviews" },
  { label: "FAQ", href: "#faq" },
];

export function LandingHeader() {
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-7xl 3xl:max-w-[1800px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-bold tracking-tight">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-summit text-white shadow-sm">
            <Mountain className="h-4 w-4" />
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
          <Button asChild variant="ghost" size="sm">
            <Link href={isAuthenticated ? "/orders" : "/auth/login"}>
              {isAuthenticated ? "My Orders" : "Log in"}
            </Link>
          </Button>
          <Button asChild variant="gradient" size="sm" className="gap-1.5">
            <Link href="/resole-form">
              Start Resole
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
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
                <SheetTitle className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-summit text-white shadow-sm">
                    <Mountain className="h-4 w-4" />
                  </div>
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
                <Button asChild variant="gradient" className="w-full gap-2">
                  <Link
                    href="/resole-form"
                    onClick={() => setMobileMenuOpen(false)}>
                    Start Resole
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link
                    href={isAuthenticated ? "/orders" : "/auth/login"}
                    onClick={() => setMobileMenuOpen(false)}>
                    {isAuthenticated ? "My Orders" : "Log in"}
                  </Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
