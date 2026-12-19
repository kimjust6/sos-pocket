"use client";

import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import {
  adminSidebarItems,
  guestSidebarItems,
  userSidebarItems,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { logout } from "@/services/pocketbase.service";
import { sidebarAtom } from "@/stores/atoms";
import { TooltipArrow } from "@radix-ui/react-tooltip";
import { useAtomValue } from "jotai";
import { Mountain } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { IoLogOutOutline } from "react-icons/io5";

const Sidebar = () => {
  const sidebar = useAtomValue(sidebarAtom);
  const router = useRouter();
  const pathname = usePathname();
  const { user, isStaff } = useAuth();

  const items = isStaff
    ? adminSidebarItems
    : user
      ? userSidebarItems
      : guestSidebarItems;

  const handleLogout = () => {
    logout();
    router.push("/");
    router.refresh();
  };

  return (
    <aside
      className={cn(
        "sticky top-0 z-50 h-[100dvh] border-r py-6 pl-2 hidden md:block",
        sidebar ? "w-[250px] pr-2" : "w-[64px]"
      )}>
      <nav className="flex flex-col">
        <Link href="/" className="flex items-center gap-2.5 mb-4 mx-1">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-summit text-white shadow-sm">
            <Mountain className="h-5 w-5" />
          </div>
          {sidebar && (
            <span className="font-bold tracking-tight text-base truncate">
              SOS Resoles
            </span>
          )}
        </Link>
        {items.map((navItem) => {
          const isActive =
            pathname === navItem.link || pathname.includes(navItem.link);
          const linkClass = cn(
            buttonVariants({ variant: "ghost" }),
            isActive
              ? "bg-gradient-summit-subtle text-primary font-semibold" +
                  (sidebar ? " border-l-2 border-primary" : "")
              : "hover:bg-accent/70 hover:text-foreground",
            !sidebar && "w-fit",
            "justify-start mt-1"
          );

          return sidebar ? (
            <Link key={navItem.link} href={navItem.link} className={linkClass}>
              <div>{navItem.icon}</div>
              <span className="ml-3">{navItem.name}</span>
            </Link>
          ) : (
            <Tooltip delayDuration={0} key={"tooltip" + navItem.link}>
              <TooltipTrigger asChild>
                <Link href={navItem.link} className={linkClass}>
                  <div>{navItem.icon}</div>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>{navItem.name}</p>
                <TooltipArrow width={11} height={5} />
              </TooltipContent>
            </Tooltip>
          );
        })}
        {user && (
          <>
            <Separator className="my-4" />
            {sidebar ? (
              <button
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  "hover:bg-transparent hover:underline justify-start"
                )}
                onClick={handleLogout}>
                <IoLogOutOutline />
                <span className="ml-3">Sign Out</span>
              </button>
            ) : (
              <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                  <button
                    className={cn(
                      buttonVariants({ variant: "ghost" }),
                      "hover:bg-transparent hover:underline justify-start"
                    )}
                    onClick={handleLogout}>
                    <IoLogOutOutline />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p>Sign Out</p>
                  <TooltipArrow width={15} height={8} />
                </TooltipContent>
              </Tooltip>
            )}
          </>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
