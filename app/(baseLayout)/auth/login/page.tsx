"use client";

import Spinner from "@/app/common/components/spinner";
import {
  isAuthenticated,
  loginWithEmail,
  loginWithGoogle,
  onAuthStateChange,
} from "@/app/common/services/pocketbase.service";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Eye, EyeOff, Mail, Mountain } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FcGoogle } from "react-icons/fc";
import * as z from "zod";

const LoginFormSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

function LoginForm() {
  const [isLoadingEmail, setIsLoadingEmail] = useState(false);
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/account";

  const form = useForm<z.infer<typeof LoginFormSchema>>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmitGoogle() {
    setIsLoadingGoogle(true);
    try {
      const result = await loginWithGoogle();
      if (result.success) {
        toast({
          title: "Welcome back!",
          description: "Signed in with Google.",
        });
        router.push(callbackUrl);
      } else {
        toast({
          title: "Sign in failed",
          variant: "destructive",
          description: result.error || "Google authentication failed.",
        });
      }
    } catch (error: any) {
      toast({
        title: "Sign in failed",
        variant: "destructive",
        description: error?.message || "Google authentication failed.",
      });
    } finally {
      setIsLoadingGoogle(false);
    }
  }

  async function onSubmitEmail(data: z.infer<typeof LoginFormSchema>) {
    setIsLoadingEmail(true);
    try {
      const result = await loginWithEmail(data.email, data.password);
      if (result.success) {
        toast({
          title: "Welcome back!",
          description: "Signed in successfully.",
        });
        router.push(callbackUrl);
      } else {
        toast({
          title: "Sign in failed",
          variant: "destructive",
          description: result.error || "Invalid email or password.",
        });
      }
    } catch (error: any) {
      toast({
        title: "Sign in failed",
        variant: "destructive",
        description: error?.message || "Something went wrong.",
      });
    } finally {
      setIsLoadingEmail(false);
    }
  }

  return (
    <div className="grid gap-6">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmitEmail)}
          className="grid gap-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    placeholder="name@example.com"
                    type="email"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect="off"
                    disabled={isLoadingEmail || isLoadingGoogle}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>Password</FormLabel>
                  <Link
                    href="/auth/recovery"
                    className="text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="••••••••"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      disabled={isLoadingEmail || isLoadingGoogle}
                      className="pr-10"
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={isLoadingEmail || isLoadingGoogle}>
            {isLoadingEmail ? (
              <Spinner />
            ) : (
              <>
                <Mail className="mr-2 h-4 w-4" />
                Sign In with Email
              </>
            )}
          </Button>
        </form>
      </Form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Or continue with
          </span>
        </div>
      </div>

      <Button
        variant="outline"
        type="button"
        disabled={isLoadingEmail || isLoadingGoogle}
        onClick={onSubmitGoogle}>
        {isLoadingGoogle ? (
          <Spinner />
        ) : (
          <>
            <FcGoogle className="mr-2 h-4 w-4" />
            Google
          </>
        )}
      </Button>
    </div>
  );
}

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/account";

  useEffect(() => {
    if (isAuthenticated()) {
      router.push(callbackUrl);
    }
    const unsubscribe = onAuthStateChange((token, record) => {
      if (token && record) {
        router.push(callbackUrl);
      }
    });
    return () => unsubscribe();
  }, [router, callbackUrl]);

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-2">
      {/* Visual Side */}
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
          <p className="text-lg leading-relaxed">
            &ldquo;Resoling saves your broken-in fit and keeps worn rubber out
            of landfills.&rdquo;
          </p>
          <footer className="text-sm text-white/75">
            Summit Outdoor Store · Ontario, Canada
          </footer>
        </blockquote>
      </div>

      {/* Form Side */}
      <div className="flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
          <Link
            href="/auth/register"
            className="text-sm font-medium hover:underline">
            Create account
          </Link>
        </div>

        <div className="mx-auto w-full max-w-sm space-y-6">
          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
            <p className="text-sm text-muted-foreground">
              Sign in to track your resole orders and saved addresses.
            </p>
          </div>

          <LoginForm />

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/auth/register"
              className="font-medium text-foreground underline underline-offset-4">
              Sign up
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

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Spinner />
        </div>
      }>
      <LoginPageContent />
    </Suspense>
  );
}
