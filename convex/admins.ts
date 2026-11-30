import { getAuthUserId } from "@convex-dev/auth/server";
import type { QueryCtx } from "./_generated/server";

/* Admins are the email addresses listed in ADMIN_EMAILS (comma separated)
   on the Convex deployment. Returns the signed-in admin's id, or null for
   anyone else. Every admin-only function checks this on the server. */
export async function adminId(ctx: QueryCtx) {
  const id = await getAuthUserId(ctx);
  if (!id) return null;
  const user = await ctx.db.get(id);
  const email = user?.email?.toLowerCase();
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return email && admins.includes(email) ? id : null;
}
