import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";
import Link from "next/link";

interface AdminAccessDeniedProps {
  description?: string;
}

export function AdminAccessDenied({
  description = "You do not have permission to view this page.",
}: AdminAccessDeniedProps) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
      <Card className="w-full text-center">
        <CardHeader>
          <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
          <CardTitle>Admin Access Required</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <Link href="/">Back to Home</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
