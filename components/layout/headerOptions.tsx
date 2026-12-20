"use client";

import { ProfileAvatar } from "@/components/shared/profile-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/shared/themeToggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth, useSignOut } from "@/hooks/use-auth";
import { getRecordFileUrl } from "@/lib/media";
import { UsersResponse } from "@/pocketbase-types";
import {
  ChevronDown,
  CreditCard,
  LogIn,
  LogOut,
  Settings,
  User2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const HeaderOptions = ({
  initialUser,
}: {
  initialUser?: UsersResponse | null;
}) => {
  const router = useRouter();
  const { user, isLoading } = useAuth(initialUser);
  const handleLogout = useSignOut();

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="h-9 w-9 rounded-md" />
        <Skeleton className="h-9 w-28 rounded-md" />
      </div>
    );
  }

  const displayName = user?.name || user?.email;
  const profileImage = user ? getRecordFileUrl(user, user.avatar) : null;

  return (
    <>
      <ThemeToggle />
      {user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <ProfileAvatar
                src={profileImage}
                alt="Profile Picture"
                size={24}
                className="-ml-1"
              />
              <span className="mx-2 truncate max-w-[100px]">{displayName}</span>
              <ChevronDown strokeWidth={1.5} className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-52 mr-4">
            <DropdownMenuLabel>Manage Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => router.push("/account")}>
                <User2 strokeWidth={1.5} className="h-4 w-4" />
                <span className="mx-3">Account</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => router.push("/billing")}>
                <CreditCard strokeWidth={1.5} className="h-4 w-4" />
                <span className="mx-3">Billing</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => router.push("/settings")}>
                <Settings strokeWidth={1.5} className="h-4 w-4" />
                <span className="mx-3">Settings</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
              <LogOut strokeWidth={1.5} className="h-4 w-4" />
              <span className="mx-3">Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Button asChild variant="outline">
          <Link href="/auth/login">
            <LogIn strokeWidth={1.5} className="h-5 w-5 -ml-1" />
            <span className="mx-2">Sign In</span>
          </Link>
        </Button>
      )}
    </>
  );
};

export default HeaderOptions;
