"use client";

import React from "react";
import Link from "next/link";
import { LogIn, ShieldAlert } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import Spinner from "@/components/shared/spinner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AdminGuardProps {
  children: React.ReactNode;
  deniedDescription?: string;
}

export function AdminGuard({
  children,
  deniedDescription = "You do not have permission to view this page.",
}: AdminGuardProps) {
  const { isStaff, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!isStaff) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <Card className="w-full text-center">
          <CardHeader>
            <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
            <CardTitle>Admin Access Required</CardTitle>
            <CardDescription>{deniedDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/">Back to Home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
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
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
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
