import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";
import * as db from "../db";
import { jwtVerify } from "jose";
import { COOKIE_NAME } from "@shared/const";
import { parse as parseCookieHeader } from "cookie";

const JWT_SECRET = new TextEncoder().encode(
  process.env.SESSION_SECRET || "transbook2026secret"
);

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

async function getLocalUser(req: CreateExpressContextOptions["req"]): Promise<User | null> {
  try {
    const cookieHeader = req.headers.cookie || "";
    const cookies = parseCookieHeader(cookieHeader);
    const token = cookies[COOKIE_NAME] || cookies["local_session"];
    if (!token) return null;

    // Try local JWT first
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      if (payload.userId) {
        return await db.getUserById(payload.userId as number);
      }
    } catch {}

    return null;
  } catch {
    return null;
  }
}

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  // Try Manus OAuth first
  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch {}

  // Fallback to local JWT auth
  if (!user) {
    user = await getLocalUser(opts.req);
  }

  return { req: opts.req, res: opts.res, user };
}
