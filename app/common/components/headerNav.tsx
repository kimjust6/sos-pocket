"use client";

import {
  adminSidebarItems,
  guestSidebarItems,
  navbarItemsGuest,
  navbarItemsUser,
  userSidebarItems,
} from "@/app/common/data/data";
import {
  getCurrentUser,
  onAuthStateChange,
} from "@/app/common/services/pocketbase.service";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { useAtom } from "jotai";
import { Menu, Mountain } from "lucide-react";
import Link, { LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { useEffect, useState } from "react";
import { sidebarAtom } from "../atoms/atoms";

const HeaderNav = () => {
  const [topNavItems, setTopNavItems] = useState<any[]>([]);
  const [sideNavItems, setSideNavItems] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);

  const pathname = usePathname();
  const [sidebar, setSidebar] = useAtom(sidebarAtom);
  const [mobileSidebar, setMobileSidebar] = useState(false);

  useEffect(() => {
    // Initial check
    const currentUser = getCurrentUser();
    setUser(currentUser);
    updateNav(currentUser);

    // Subscribe to changes
    const unsubscribe = onAuthStateChange((token, record) => {
      setUser(record);
      updateNav(record);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const updateNav = (currentUser: any) => {
    if (currentUser?.role) {
      setTopNavItems(navbarItemsUser);
    } else {
      setTopNavItems(navbarItemsGuest);
    }

    if (currentUser?.role === "admin" || currentUser?.role === "employee") {
      setSideNavItems(adminSidebarItems);
    } else if (currentUser?.role === "user") {
      setSideNavItems(userSidebarItems);
    } else {
      setSideNavItems(guestSidebarItems);
    }
  };

  return (
    <>
      {/* Desktop nav */}
      <nav className="items-center space-x-6 text-sm font-medium ml-4 hidden md:flex">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle sidebar"
          onClick={() => setSidebar(!sidebar)}>
          <Menu className="h-5 w-5" />
        </Button>
        {topNavItems.map((navItem) => (
          <Link
            key={navItem.link}
            href={navItem.link}
            className={cn(
              "transition-colors hover:text-foreground/80",
              pathname?.includes(navItem.link)
                ? "text-foreground"
                : "text-foreground/60"
            )}>
            {navItem.name}
          </Link>
        ))}
      </nav>
      {/* Mobile nav */}
      <Sheet open={mobileSidebar} onOpenChange={setMobileSidebar}>
        <SheetTrigger asChild>
          <Button variant="ghost" className="mr-5 px-1 md:hidden">
            <Menu />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="mx-2">
          <SheetHeader>
            <SheetTitle className="sr-only">Mobile Menu</SheetTitle>
            <SheetDescription className="sr-only">
              Navigation menu for mobile devices
            </SheetDescription>
          </SheetHeader>
          <MobileLink
            href="/"
            className="flex items-center gap-2.5"
            onOpenChange={setMobileSidebar}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-summit text-white shadow-sm">
              <Mountain className="h-4 w-4" />
            </div>
            <span className="font-bold tracking-tight">SOS Resoles</span>
          </MobileLink>
          <nav className="flex flex-col space-y-3 ml-1 mt-5">
            {sideNavItems.map((sideNavItem) => (
              <MobileLink
                key={sideNavItem.link}
                href={sideNavItem.link}
                onOpenChange={setMobileSidebar}>
                {sideNavItem.name}
              </MobileLink>
            ))}
            <Separator />
            {topNavItems.map((topNavItem) => (
              <MobileLink
                key={topNavItem.link}
                href={topNavItem.link}
                onOpenChange={setMobileSidebar}>
                {topNavItem.name}
              </MobileLink>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default HeaderNav;

interface MobileLinkProps extends LinkProps {
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

function MobileLink({
  href,
  onOpenChange,
  className,
  children,
  ...props
}: MobileLinkProps) {
  return (
    <Link
      href={href}
      onClick={() => onOpenChange?.(false)}
      className={cn(className)}
      {...props}>
      {children}
    </Link>
  );
}
