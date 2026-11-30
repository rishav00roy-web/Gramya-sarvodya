import { query } from "./_generated/server";
import { adminId } from "./admins";

/* The most members one load returns. Far above what the Foundation expects
   for now; past it the page says it is showing the newest ones only. */
const LIMIT = 2000;

/* Everyone who has signed in, newest first, with the profile each filled
   in. Admins only: anyone else gets null, so the page can say so. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    if (!(await adminId(ctx))) return null;
    const rows = await ctx.db.query("users").order("desc").take(LIMIT + 1);
    return {
      more: rows.length > LIMIT,
      members: rows.slice(0, LIMIT).map((u) => ({
        id: u._id,
        name: u.name ?? "",
        email: u.email ?? "",
        phone: u.phone ?? "",
        village: u.village ?? "",
        district: u.district ?? "",
        interest: u.interest ?? "",
        about: u.about ?? "",
        joined: u._creationTime,
      })),
    };
  },
});
