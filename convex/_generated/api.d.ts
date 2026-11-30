/* eslint-disable */
  /**
   * Generated `api` utility.
   *
   * THIS CODE IS AUTOMATICALLY GENERATED.
   *
   * To regenerate, run `npx convex dev`.
   * @module
   */
  
  import type { ApiFromModules, FilterApi, FunctionReference } from "convex/server";
  import type * as EmailOTP from "../EmailOTP.js";
import type * as admins from "../admins.js";
import type * as auth from "../auth.js";
import type * as content from "../content.js";
import type * as http from "../http.js";
import type * as members from "../members.js";
import type * as profile from "../profile.js";

  /**
   * A utility for referencing Convex functions in your app's API.
   *
   * Usage:
   * ```js
   * const myFunctionReference = api.myModule.myFunction;
   * ```
   */
  declare const fullApi: ApiFromModules<{
    "EmailOTP": typeof EmailOTP,
"admins": typeof admins,
"auth": typeof auth,
"content": typeof content,
"http": typeof http,
"members": typeof members,
"profile": typeof profile,
  }>;
  export declare const api: FilterApi<typeof fullApi, FunctionReference<any, "public">>;
  export declare const internal: FilterApi<typeof fullApi, FunctionReference<any, "internal">>;
  