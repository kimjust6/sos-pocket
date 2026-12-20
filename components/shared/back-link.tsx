import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface BackLinkProps {
  href: string;
  label: string;
  className?: string;
}

export function BackLink({
  href,
  label,
  className = "text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-1.5",
}: BackLinkProps) {
  return (
    <Link href={href} className={className}>
      <ArrowLeft className="h-4 w-4" />
      {label}
    </Link>
  );
}
