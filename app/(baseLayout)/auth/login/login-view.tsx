"use client";

import { AuthSplitShell } from "@/components/shared/auth-split-shell";
import { GoogleOAuthButton } from "@/components/shared/google-oauth-button";
import Spinner from "@/components/shared/spinner";
import { getErrorMessage, getSafeCallbackUrl } from "@/lib/utils";
import { loginWithEmail } from "@/services/pocketbase.service";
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
import { Eye, EyeOff, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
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
  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));

  const form = useForm<z.infer<typeof LoginFormSchema>>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: { email: "", password: "" },
  });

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
    } catch (error: unknown) {
      toast({
        title: "Sign in failed",
        variant: "destructive",
        description: getErrorMessage(error, "Something went wrong."),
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
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground">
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

      <GoogleOAuthButton
        disabled={isLoadingEmail}
        redirectTo={callbackUrl}
        successTitle="Welcome back!"
        onLoadingChange={setIsLoadingGoogle}
      />
    </div>
  );
}

function LoginPageContent() {
  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));

  return (
    <AuthSplitShell
      quote="Resoling saves your broken-in fit and keeps worn rubber out of landfills."
      topActionHref="/auth/register"
      topActionLabel="Create account"
      title="Welcome back"
      subtitle="Sign in to track your resole orders and saved addresses."
      footerPrompt="Don't have an account?"
      footerLinkHref="/auth/register"
      footerLinkLabel="Sign up"
      redirectIfAuthenticated={callbackUrl}>
      <LoginForm />
    </AuthSplitShell>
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
