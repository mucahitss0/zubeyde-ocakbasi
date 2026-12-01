import { NextResponse, after, type NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { clientHash, rpcSecret } from "@/lib/server/rpc";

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

  let target = "/menu";

  if (supabase && safeCode !== "menu") {
    try {
      const { data: table } = await supabase
        .from("restaurant_tables")
        .select("code")
        .eq("code", safeCode)
        .eq("is_active", true)
        .maybeSingle();

      if (table?.code) {
        target = `/menu?masa=${encodeURIComponent(table.code)}`;
      }
    } catch {
      target = "/menu";
    }
  }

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

  const redirectUrl = new URL(target, request.url);
  return NextResponse.redirect(redirectUrl, { status: 307 });
}
