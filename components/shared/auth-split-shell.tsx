"use client";

import { useAuth } from "@/hooks/use-auth";
import { getSafeCallbackUrl } from "@/lib/utils";
import { ArrowLeft, Mountain } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";

interface AuthSplitShellProps {
  quote: string;
  topActionHref: string;
  topActionLabel: string;
  title: string;
  subtitle: string;
  footerPrompt: string;
  footerLinkHref: string;
  footerLinkLabel: string;
  redirectIfAuthenticated?: string;
  children: ReactNode;
}

export function AuthSplitShell({
  quote,
  topActionHref,
  topActionLabel,
  title,
  subtitle,
  footerPrompt,
  footerLinkHref,
  footerLinkLabel,
  redirectIfAuthenticated = "/account",
  children,
}: AuthSplitShellProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push(getSafeCallbackUrl(redirectIfAuthenticated));
    }
  }, [isLoading, isAuthenticated, redirectIfAuthenticated, router]);

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-muted p-10 text-white lg:flex">
        <Image
          src="/images/hero-climbing-shoe.webp"
          alt="Climbing shoe edging on rock"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/30" />

        <Link
          href="/"
          className="relative z-10 flex items-center gap-2 text-lg font-bold">
          <Mountain className="h-6 w-6" />
          <span>SOS Resoles</span>
        </Link>

        <blockquote className="relative z-10 space-y-2">
          <p className="text-lg leading-relaxed">&ldquo;{quote}&rdquo;</p>
          <footer className="text-sm text-white/75">
            Summit Outdoor Store · Ontario, Canada
          </footer>
        </blockquote>
      </div>

      <div className="flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
          <Link
            href={topActionHref}
            className="text-sm font-medium hover:underline">
            {topActionLabel}
          </Link>
        </div>

        <div className="mx-auto w-full max-w-sm space-y-6">
          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>

          {children}

          <p className="text-center text-sm text-muted-foreground">
            {footerPrompt}{" "}
            <Link
              href={footerLinkHref}
              className="font-medium text-foreground underline underline-offset-4">
              {footerLinkLabel}
            </Link>
          </p>
        </div>

        <div className="text-center text-xs text-muted-foreground">
          Summit Outdoor Store
        </div>
      </div>
    </div>
  );
}
