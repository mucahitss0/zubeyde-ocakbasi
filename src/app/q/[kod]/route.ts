import { NextResponse, after, type NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { clientHash, rpcSecret } from "@/lib/server/rpc";

/**
 * Single restaurant QR entrypoint: logs scan analytics in the background and
 * sends every guest to `/qr` (two-choice menu & Obenan review hub).
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ kod: string }> },
) {
  const { kod } = await context.params;
  const code = decodeURIComponent(kod).trim().toLowerCase();
  const safeCode = code || "menu";

  const hash = await clientHash();
  const secret = rpcSecret();
  const supabase = createPublicClient();

  after(async () => {
    if (!supabase || !secret) return;
    try {
      await supabase.rpc("log_qr_scan", {
        p_secret: secret,
        p_client_hash: hash,
        p_code: safeCode,
      });
    } catch {
      // Never block or fail QR redirects on analytics logging errors
    }
  });

  const redirectUrl = new URL("/qr", request.url);
  return NextResponse.redirect(redirectUrl, { status: 307 });
}
