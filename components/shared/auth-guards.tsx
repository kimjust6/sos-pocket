"use client";

import React from "react";
import Link from "next/link";
import { LogIn, ShieldAlert } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface RoleGuardProps {
  children: React.ReactNode;
  hasAccess?: (auth: ReturnType<typeof useAuth>) => boolean;
  deniedTitle?: string;
  deniedDescription?: string;
  fallbackHref?: string;
  fallbackLabel?: string;
}

export function RoleGuard({
  children,
  hasAccess = (auth) => auth.isAuthenticated,
  deniedTitle = "Access Restricted",
  deniedDescription = "You do not have permission to view this page.",
  fallbackHref = "/",
  fallbackLabel = "Back to Home",
}: RoleGuardProps) {
  const auth = useAuth();

  if (auth.isLoading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <Card className="w-full">
          <CardHeader className="items-center space-y-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-56" />
          </CardHeader>
          <CardContent className="flex justify-center">
            <Skeleton className="h-9 w-28" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!hasAccess(auth)) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <Card className="w-full text-center">
          <CardHeader>
            <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
            <CardTitle>{deniedTitle}</CardTitle>
            <CardDescription>{deniedDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href={fallbackHref}>{fallbackLabel}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}

interface AdminGuardProps {
  children: React.ReactNode;
  deniedDescription?: string;
}

export function AdminGuard({
  children,
  deniedDescription = "You do not have permission to view this page.",
}: AdminGuardProps) {
  return (
    <RoleGuard
      hasAccess={(auth) => auth.isStaff}
      deniedTitle="Admin Access Required"
      deniedDescription={deniedDescription}>
      {children}
    </RoleGuard>
  );
}

interface AuthPromptCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  callbackUrl?: string;
}

export function AuthPromptCard({
  icon,
  title,
  description,
  callbackUrl,
}: AuthPromptCardProps) {
  const loginHref = callbackUrl
    ? `/auth/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/auth/login";

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-md items-center justify-center px-4">
      <Card className="w-full text-center">
        <CardHeader className="space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {icon}
          </div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center gap-3">
          <Button asChild className="gap-2">
            <Link href={loginHref}>
              <LogIn className="h-4 w-4" />
              Sign In
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/auth/register">Register</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
