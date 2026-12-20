"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth, useSignOut } from "@/hooks/use-auth";
import { getSidebarItemsForRole } from "@/components/layout/sidebar-config";
import { cn } from "@/lib/utils";
import { UsersResponse } from "@/pocketbase-types";
import { sidebarAtom } from "@/stores/atoms";
import { TooltipArrow } from "@radix-ui/react-tooltip";
import { useAtomValue } from "jotai";
import { Mountain } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IoLogOutOutline } from "react-icons/io5";

const Sidebar = ({ initialUser }: { initialUser?: UsersResponse | null }) => {
  const sidebar = useAtomValue(sidebarAtom);
  const pathname = usePathname();
  const { user, isStaff } = useAuth(initialUser);
  const handleLogout = useSignOut();

  const items = getSidebarItemsForRole(isStaff, Boolean(user));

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

          const Icon = navItem.icon;
          return sidebar ? (
            <Link key={navItem.link} href={navItem.link} className={linkClass}>
              <div>
                <Icon />
              </div>
              <span className="ml-3">{navItem.name}</span>
            </Link>
          ) : (
            <Tooltip delayDuration={0} key={"tooltip" + navItem.link}>
              <TooltipTrigger asChild>
                <Link href={navItem.link} className={linkClass}>
                  <div>
                    <Icon />
                  </div>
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
              <Button
                variant="ghost"
                className="justify-start hover:bg-transparent hover:underline"
                onClick={handleLogout}>
                <IoLogOutOutline />
                <span className="ml-3">Sign Out</span>
              </Button>
            ) : (
              <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-fit justify-start hover:bg-transparent hover:underline"
                    onClick={handleLogout}>
                    <IoLogOutOutline />
                  </Button>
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
