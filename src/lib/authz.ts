import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { Role } from "@/generated/prisma/client";

export async function requireRole(roles: Role[]) {
  const session = await auth();
  if (!session?.user) redirect(`/login?next=${encodeURIComponent("/account")}`);
  if (!roles.includes(session.user.role)) redirect("/account");
  return session.user;
}

export async function apiUser(roles?: Role[]) {
  const session = await auth();
  if (!session?.user) return { user: null, response: Response.json({ error: "Sign in to continue." }, { status: 401 }) };
  if (roles && !roles.includes(session.user.role)) return { user: null, response: Response.json({ error: "You do not have access to this action." }, { status: 403 }) };
  return { user: session.user, response: null };
}
