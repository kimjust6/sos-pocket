"use client";

import Spinner from "@/components/shared/spinner";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { getErrorMessage, getSafeCallbackUrl } from "@/lib/utils";
import { loginWithGoogle } from "@/services/pocketbase.service";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FcGoogle } from "react-icons/fc";

interface GoogleOAuthButtonProps {
  disabled?: boolean;
  redirectTo?: string;
  successTitle?: string;
  onLoadingChange?: (loading: boolean) => void;
}

export function GoogleOAuthButton({
  disabled = false,
  redirectTo = "/account",
  successTitle = "Welcome!",
  onLoadingChange,
}: GoogleOAuthButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleGoogleLogin() {
    setIsLoading(true);
    onLoadingChange?.(true);
    try {
      const result = await loginWithGoogle();
      if (result.success) {
        toast({
          title: successTitle,
          description: "Signed in with Google.",
        });
        router.push(getSafeCallbackUrl(redirectTo));
      } else {
        toast({
          title: "Sign in failed",
          variant: "destructive",
          description: result.error || "Google authentication failed.",
        });
      }
    } catch (error: unknown) {
      toast({
        title: "Sign in failed",
        variant: "destructive",
        description: getErrorMessage(error, "Google authentication failed."),
      });
    } finally {
      setIsLoading(false);
      onLoadingChange?.(false);
    }
  }

  return (
    <>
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
        disabled={disabled || isLoading}
        onClick={handleGoogleLogin}>
        {isLoading ? (
          <Spinner />
        ) : (
          <>
            <FcGoogle className="mr-2 h-4 w-4" />
            Google
          </>
        )}
      </Button>
    </>
  );
}
