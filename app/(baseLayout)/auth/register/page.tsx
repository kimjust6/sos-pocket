"use client";

import { AuthSplitShell } from "@/components/shared/auth-split-shell";
import { GoogleOAuthButton } from "@/components/shared/google-oauth-button";
import Spinner from "@/components/shared/spinner";
import { getErrorMessage } from "@/lib/utils";
import { registerWithEmail } from "@/services/pocketbase.service";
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
import { Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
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
    } catch (error: unknown) {
      toast({
        title: "Registration failed",
        variant: "destructive",
        description: getErrorMessage(error, "Internal Server Error."),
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
                          className="cursor-pointer font-medium text-foreground underline underline-offset-2">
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

      <GoogleOAuthButton
        disabled={isLoadingEmail}
        redirectTo="/account"
        successTitle="Welcome!"
        onLoadingChange={setIsLoadingGoogle}
      />
    </div>
  );
}

export default function Register() {
  return (
    <AuthSplitShell
      quote="Track your resoles, save your shipping addresses, and reorder in seconds."
      topActionHref="/auth/login"
      topActionLabel="Sign in"
      title="Create an account"
      subtitle="Get started with SOS Resoles in less than a minute."
      footerPrompt="Already have an account?"
      footerLinkHref="/auth/login"
      footerLinkLabel="Sign in">
      <RegisterForm />
    </AuthSplitShell>
  );
}
