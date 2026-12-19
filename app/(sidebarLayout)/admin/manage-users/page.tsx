"use client";

import { AdminGuard } from "@/components/shared/auth-guards";
import Spinner from "@/components/shared/spinner";
import { useAuth } from "@/hooks/use-auth";
import { UsersResponse } from "@/pocketbase-types";
import { getAllUsers } from "@/services/auth.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users } from "lucide-react";
import { useEffect, useState } from "react";

export default function ManageUsersPage() {
  const { isStaff, isLoading: authLoading } = useAuth();
  const [users, setUsers] = useState<UsersResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (isStaff) {
      getAllUsers(1, 50).then((res) => {
        if (res.status === "success") {
          setUsers(res.data);
        }
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [authLoading, isStaff]);

  return (
    <AdminGuard deniedDescription="Only admins and employees can view user accounts.">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Users</h1>
          <p className="text-sm text-muted-foreground">
            Registered customer and staff accounts.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-[40vh] items-center justify-center">
            <Spinner />
          </div>
        ) : users.length === 0 ? (
          <Card className="py-12 text-center">
            <CardContent className="space-y-2">
              <Users className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="font-semibold">No users found</p>
            </CardContent>
          </Card>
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
                    <TableCell className="font-medium">
                      {u.name || "—"}
                    </TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <Badge
                        variant={u.role === "admin" ? "default" : "secondary"}>
                        {u.role || "user"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {u.created
                        ? new Date(u.created).toLocaleDateString()
                        : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </AdminGuard>
  );
}
