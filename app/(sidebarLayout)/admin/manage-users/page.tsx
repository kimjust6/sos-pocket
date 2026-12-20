import type { Metadata } from "next";
import { AdminAccessDenied } from "@/components/shared/admin-access-denied";
import { formatShortDate } from "@/lib/utils";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { PageContainer } from "@/components/shared/page-container";
import { requireServerAdmin } from "@/lib/pocketbase-server";
import { getAllUsers } from "@/services/admin-users.service";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Manage Users",
  robots: { index: false, follow: false },
};

export default async function ManageUsersPage() {
  const auth = await requireServerAdmin();
  if (!auth) {
    return (
      <AdminAccessDenied description="Only admins and employees can view user accounts." />
    );
  }

  const res = await getAllUsers(1, 50);
  const users = res.success ? res.data.items : [];

  return (
    <PageContainer>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Users</h1>
        <p className="text-sm text-muted-foreground">
          Registered customer and staff accounts.
        </p>
      </div>

      {users.length === 0 ? (
        <EmptyStateCard icon={Users} title="No users found" />
      ) : (
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.name || "—"}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Badge
                      variant={u.role === "admin" ? "default" : "secondary"}>
                      {u.role || "user"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatShortDate(u.created)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </PageContainer>
  );
}
