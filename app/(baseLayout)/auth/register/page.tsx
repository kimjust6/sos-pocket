"use client";

import Spinner from "@/app/common/components/spinner";
import {
  isAuthenticated,
  loginWithGoogle,
  onAuthStateChange,
  registerWithEmail,
} from "@/app/common/services/pocketbase.service";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { ArrowLeft, Mail, Mountain } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FcGoogle } from "react-icons/fc";
import * as z from "zod";

const RegisterFormSchema = z
  .object({
    fName: z.string().min(1, "First name is required."),
    lName: z.string().min(1, "Last name is required."),
    email: z.string().email("Please enter a valid email address."),
    password1: z.string().min(8, "Password must be at least 8 characters."),
    password2: z.string().min(8, "Please confirm your password."),
    tocAccepted: z.boolean().refine((v) => v === true, {
      message: "You must accept the terms of service.",
    }),
  })
  .refine((data) => data.password1 === data.password2, {
    message: "Passwords do not match.",
    path: ["password2"],
  });

export function RegisterForm() {
  const router = useRouter();
  const [isLoadingEmail, setIsLoadingEmail] = useState(false);
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);

  const form = useForm<z.infer<typeof RegisterFormSchema>>({
    resolver: zodResolver(RegisterFormSchema),
    defaultValues: {
      fName: "",
      lName: "",
      email: "",
      password1: "",
      password2: "",
      tocAccepted: false,
    },
  });

  async function onSubmitGoogle() {
    setIsLoadingGoogle(true);
    try {
      const result = await loginWithGoogle();
      if (result.success) {
        toast({ title: "Welcome!", description: "Signed in with Google." });
        router.push("/account");
      } else {
        toast({
          title: "Sign up failed",
          variant: "destructive",
          description: result.error || "Google authentication failed.",
        });
      }
    } catch (error: any) {
      toast({
        title: "Sign up failed",
        variant: "destructive",
        description: error?.message || "Google authentication failed.",
      });
    } finally {
      setIsLoadingGoogle(false);
    }
  }

  async function onSubmitEmail(data: z.infer<typeof RegisterFormSchema>) {
    setIsLoadingEmail(true);
    try {
      const result = await registerWithEmail(
        data.email,
        data.password1,
        data.password2,
        {
          name: `${data.fName.trim()} ${data.lName.trim()}`,
          toc_accepted: data.tocAccepted,
        }
      );

      if (result.success) {
        toast({
          title: "Welcome to SOS!",
          description: "Your account has been created.",
        });
        router.push("/auth/new-user");
      } else {
        toast({
          title: "Registration failed",
          variant: "destructive",
          description: result.error || "Could not create account.",
        });
      }
    } catch (error: any) {
      toast({
        title: "Registration failed",
        variant: "destructive",
        description: error?.message || "Internal Server Error.",
      });
    } finally {
      setIsLoadingEmail(false);
    }
  }

  return (
    <div className="grid gap-5">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmitEmail)}
          className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="fName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Alex"
                      autoComplete="given-name"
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
              name="lName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Honnold"
                      autoComplete="family-name"
                      disabled={isLoadingEmail || isLoadingGoogle}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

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
            name="password1"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input
                    placeholder="At least 8 characters"
                    type="password"
                    autoComplete="new-password"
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
            name="password2"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm Password</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Repeat password"
                    type="password"
                    autoComplete="new-password"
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
            name="tocAccepted"
            render={({ field }) => (
              <FormItem className="flex flex-col space-y-1">
                <div className="flex items-start space-x-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) =>
                        field.onChange(checked === true)
                      }
                    />
                  </FormControl>
                  <div className="text-xs leading-snug text-muted-foreground">
                    I agree to the{" "}
                    <Dialog>
                      <DialogTrigger asChild>
                        <button
                          type="button"
                          className="font-medium text-foreground underline underline-offset-2">
                          Terms of Service
                        </button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Terms of Service</DialogTitle>
                          <DialogDescription>
                            Summit Outdoor Store Resole Service
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3 text-sm text-muted-foreground">
                          <p>
                            Shoes sent in for resoling should be clean and dry.
                            Turnaround times are estimates (~2 weeks) and may
                            vary with seasonal volume.
                          </p>
                          <p>
                            If rand damage is discovered upon inspection, we
                            will contact you before proceeding with additional
                            repairs.
                          </p>
                        </div>
                      </DialogContent>
                    </Dialog>
                    .
                  </div>
                </div>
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
                Create Account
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

export default function Register() {
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated()) {
      router.push("/account");
    }
    const unsubscribe = onAuthStateChange((token, record) => {
      if (token && record) {
        router.push("/account");
      }
    });
    return () => unsubscribe();
  }, [router]);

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
          <p className="text-lg leading-relaxed">
            &ldquo;Track your resoles, save your shipping addresses, and reorder
            in seconds.&rdquo;
          </p>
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
            href="/auth/login"
            className="text-sm font-medium hover:underline">
            Sign in
          </Link>
        </div>

        <div className="mx-auto w-full max-w-sm space-y-6">
          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl font-bold tracking-tight">
              Create an account
            </h1>
            <p className="text-sm text-muted-foreground">
              Get started with SOS Resoles in less than a minute.
            </p>
          </div>

          <RegisterForm />

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="font-medium text-foreground underline underline-offset-4">
              Sign in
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
