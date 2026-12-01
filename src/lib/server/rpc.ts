import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

export async function clientHash(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const ua = h.get("user-agent") || "unknown";
  const salt =
    process.env.CLIENT_HASH_SALT ||
    (process.env.NODE_ENV === "production"
      ? rpcSecret()
      : "zubeyde-dev-salt");
  return createHash("sha256")
    .update(`${ip}|${ua}|${salt}`)
    .digest("hex");
}

export function rpcSecret(): string {
  return process.env.SUPABASE_RPC_SECRET || "";
}
