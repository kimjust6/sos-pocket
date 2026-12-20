import {
  getServerAuthContext,
  requireServerAdmin,
} from "@/lib/pocketbase-server";
import { getErrorMessage } from "@/lib/utils";
import { TypedPocketBase, UsersResponse } from "@/pocketbase-types";
import { ActionResult, err, ok } from "@/types";

export interface AuthenticatedContext {
  pb: TypedPocketBase;
  user: UsersResponse;
}

/**
 * Execute an authenticated Server Action with uniform error handling.
 */
export async function withAuthAction<T>(
  actionName: string,
  fallbackError: string,
  handler: (ctx: AuthenticatedContext) => Promise<T>
): Promise<ActionResult<T>> {
  const { pb, user } = await getServerAuthContext();
  if (!user) {
    return err("Not authenticated");
  }

  try {
    const data = await handler({ pb, user });
    return ok(data);
  } catch (error: unknown) {
    console.error(`${actionName} error:`, error);
    return err(getErrorMessage(error, fallbackError));
  }
}

/**
 * Execute a staff-only (admin/employee) Server Action with uniform error handling.
 */
export async function withStaffAction<T>(
  actionName: string,
  fallbackError: string,
  handler: (ctx: AuthenticatedContext) => Promise<T>
): Promise<ActionResult<T>> {
  const auth = await requireServerAdmin();
  if (!auth) {
    return err("Unauthorized");
  }

  try {
    const data = await handler(auth);
    return ok(data);
  } catch (error: unknown) {
    console.error(`${actionName} error:`, error);
    return err(getErrorMessage(error, fallbackError));
  }
}
