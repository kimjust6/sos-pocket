import Link from "next/link";
import { footerItems } from "@/app/common/data/data";
import { Instagram, Mountain } from "lucide-react";

const Footer = () => {
  return (
    <footer className="mt-12 border-t bg-background w-full">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1 space-y-2">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold tracking-tight">
              <Mountain className="h-5 w-5 text-primary" />
              <span>SOS Resoles</span>
            </Link>
            <p className="text-xs text-muted-foreground max-w-xs">
              Summit Outdoor Store — Climbing shoe resoling in Ontario, Canada.
            </p>
          </div>
          {footerItems.map((section) => (
            <div key={section.name}>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-foreground">
                {section.name}
              </h2>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {section.items.map((item) => (
                  <li key={item.name}>
                    <Link
                      href={item.link}
                      className="transition-colors hover:text-foreground">
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t pt-6 text-xs text-muted-foreground sm:flex-row">
          <span>
            © {new Date().getFullYear()} Summit Outdoor Store. All rights
            reserved.
          </span>
          <a
            href="https://www.instagram.com/resole.ca/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-foreground"
            aria-label="SOS Resoles on Instagram">
            <Instagram className="h-4 w-4" />
            <span>@resole.ca</span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
