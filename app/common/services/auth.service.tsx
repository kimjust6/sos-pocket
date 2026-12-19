"use server";

import { cookies } from "next/headers";
import PocketBase from "pocketbase";
import {
  Collections,
  TypedPocketBase,
  UsersRoleOptions,
} from "@/pocketbase-types";

const POCKETBASE_URL =
  process.env.PB_TYPEGEN_URL ||
  process.env.NEXT_PUBLIC_POCKETBASE_URL ||
  "https://sos-be.jkim.win";

async function getServerPocketBase(): Promise<TypedPocketBase> {
  const pb = new PocketBase(POCKETBASE_URL) as TypedPocketBase;
  const cookieStore = await cookies();
  const authCookie = cookieStore.get("pb_auth");

  if (authCookie) {
    pb.authStore.loadFromCookie(`pb_auth=${authCookie.value}`);
  }

  return pb;
}

/**
 * @name getAllUsers
 * @description gets all users from PocketBase
 * @returns object with status and user list
 */
export async function getAllUsers(page = 1, limit = 50) {
  const pb = await getServerPocketBase();
  try {
    const result = await pb.collection(Collections.Users).getList(page, limit, {
      sort: "-created",
    });

    return {
      status: "ok",
      data: result.items,
      totalItems: result.totalItems,
    };
  } catch (error: any) {
    console.error("getAllUsers error:", error);
    return { status: "error", data: [], message: error?.message };
  }
}

/**
 * @name registerUser
 * @description register a user in PocketBase
 * @param userData
 * @returns
 */
export async function registerUser(userData: any) {
  const pb = await getServerPocketBase();
  const password = userData?.password1 ?? userData?.password;
  const fullName = [userData?.fName, userData?.lName]
    .filter(Boolean)
    .join(" ")
    .trim();

  try {
    const record = await pb.collection(Collections.Users).create({
      email: userData?.email,
      password,
      passwordConfirm: password,
      name: fullName || userData?.name || "",
      emailVisibility: true,
      role: UsersRoleOptions.user,
      phone: userData?.phone || undefined,
      toc_accepted: Boolean(userData?.tocAccepted),
    });

    return { status: "ok", data: record };
  } catch (error: any) {
    console.error("registerUser error:", error);
    return {
      status: "error",
      message: error?.message || "Registration failed",
    };
  }
}

/**
 * @name loginUser
 * @description authenticate user with PocketBase
 * @param userEmail
 * @param userPassword
 * @returns
 */
export async function loginUser(userEmail: string, userPassword: string) {
  const pb = await getServerPocketBase();
  try {
    const authData = await pb
      .collection(Collections.Users)
      .authWithPassword(userEmail, userPassword);

    return {
      status: "ok",
      data: authData.record,
      token: authData.token,
    };
  } catch (error: any) {
    console.error("loginUser error:", error);
    return { status: "error", message: error?.message || "Login failed" };
  }
}

/**
 * @name getOauthUser
 * @description get current authenticated user or lookup user by email in PocketBase
 * @param userEmail
 * @param provider
 * @returns
 */
export async function getOauthUser(userEmail: string, provider?: string) {
  const pb = await getServerPocketBase();
  try {
    if (
      pb.authStore.isValid &&
      pb.authStore.record &&
      (!userEmail || pb.authStore.record.email === userEmail)
    ) {
      return { status: "ok", data: pb.authStore.record };
    }

    if (!userEmail) {
      return { status: "error", message: "Email is required" };
    }

    const user = await pb
      .collection(Collections.Users)
      .getFirstListItem(`email = "${userEmail}"`);

    return { status: "ok", data: user };
  } catch (error: any) {
    console.error("getOauthUser error:", error);
    return { status: "error", message: error?.message || "User not found" };
  }
}
