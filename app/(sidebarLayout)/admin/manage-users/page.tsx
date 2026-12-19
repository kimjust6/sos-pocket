"use client";

import Spinner from "@/app/common/components/spinner";
import { getAllUsers } from "@/app/common/services/auth.service";
import { getCurrentUser } from "@/app/common/services/pocketbase.service";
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
import { ShieldAlert, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function ManageUsersPage() {
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = getCurrentUser();
    setUser(u);
    setAuthChecked(true);
    if (u?.role === "admin" || u?.role === "employee") {
      getAllUsers(1, 50).then((res: any) => {
        if (res?.status === "success") {
          setUsers(res.data || []);
        }
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, []);

  if (!authChecked || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (user?.role !== "admin" && user?.role !== "employee") {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <Card className="w-full text-center">
          <CardHeader>
            <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
            <CardTitle>Admin Access Required</CardTitle>
            <CardDescription>
              Only admins and employees can view user accounts.
            </CardDescription>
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

  return (
    <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Users</h1>
        <p className="text-sm text-muted-foreground">
          Registered customer and staff accounts.
        </p>
      </div>

      {users.length === 0 ? (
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
                  <TableCell className="font-medium">{u.name || "—"}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Badge
                      variant={u.role === "admin" ? "default" : "secondary"}>
                      {u.role || "user"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {u.created ? new Date(u.created).toLocaleDateString() : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
