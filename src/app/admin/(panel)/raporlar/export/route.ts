import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/supabase/admin-guard";
import { addDaysISO, formatIstanbulDateTime, getIstanbulParts } from "@/lib/hours";

function csvCell(raw: unknown): string {
  let str = raw === null || raw === undefined ? "" : String(raw);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replaceAll('"', '""');
  return `"${escaped}"`;
}

function buildCsv(headers: string[], rows: unknown[][]): string {
  const lines = [
    headers.map(csvCell).join(";"),
    ...rows.map((row) => row.map(csvCell).join(";")),
  ];
  return `\uFEFF${lines.join("\r\n")}`;
}

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session.supabase || !session.user || !session.isAdmin) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const sp = request.nextUrl.searchParams;
  const type = sp.get("type") || "reviews";
  const { dateISO: todayISO } = getIstanbulParts();
  const from = /^\d{4}-\d{2}-\d{2}$/.test(sp.get("from") || "")
    ? sp.get("from")!
    : addDaysISO(todayISO, -29);
  const to = /^\d{4}-\d{2}-\d{2}$/.test(sp.get("to") || "")
    ? sp.get("to")!
    : todayISO;

  const fromTs = `${from}T00:00:00+03:00`;
  const toTs = `${to}T23:59:59+03:00`;

  let csv = "";

  if (type === "reviews") {
    const { data, error } = await session.supabase
      .from("reviews")
      .select(
        "created_at, overall, food, service, cleanliness, value, atmosphere, nps, comment, guest_name, contact, consent_contact, status, tags, admin_note, table_id",
      )
      .gte("created_at", fromTs)
      .lte("created_at", toTs)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data: tables } = await session.supabase
      .from("restaurant_tables")
      .select("id, label, area");
    const tableMap = new Map(
      (tables ?? []).map((t) => [t.id, `${t.label} (${t.area})`]),
    );

    csv = buildCsv(
      [
        "Tarih",
        "Masa",
        "Genel Puan",
        "Lezzet",
        "Servis",
        "Hijyen",
        "Fiyat/Perf",
        "Atmosfer",
        "NPS",
        "Yorum",
        "Misafir",
        "İletişim",
        "Durum",
        "Etiketler",
        "Yönetici Notu",
      ],
      (data ?? []).map((r) => [
        formatIstanbulDateTime(r.created_at),
        r.table_id ? (tableMap.get(r.table_id) ?? "") : "Genel",
        r.overall,
        r.food ?? "",
        r.service ?? "",
        r.cleanliness ?? "",
        r.value ?? "",
        r.atmosphere ?? "",
        r.nps ?? "",
        r.comment,
        r.guest_name ?? "",
        r.consent_contact ? (r.contact ?? "") : "",
        r.status,
        (r.tags ?? []).join(", "),
        r.admin_note,
      ]),
    );
  } else if (type === "reservations") {
    const { data, error } = await session.supabase
      .from("reservations")
      .select(
        "code, reserved_at, guest_name, phone, email, party_size, area, source, status, note, admin_note, created_at",
      )
      .gte("reserved_at", fromTs)
      .lte("reserved_at", toTs)
      .order("reserved_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    csv = buildCsv(
      [
        "Takip Kodu",
        "Rezervasyon Zamanı",
        "Misafir",
        "Telefon",
        "E-posta",
        "Kişi",
        "Alan",
        "Kaynak",
        "Durum",
        "Misafir Notu",
        "Yönetici Notu",
        "Oluşturulma",
      ],
      (data ?? []).map((r) => [
        r.code,
        formatIstanbulDateTime(r.reserved_at),
        r.guest_name,
        r.phone,
        r.email ?? "",
        r.party_size,
        r.area ?? "",
        r.source,
        r.status,
        r.note,
        r.admin_note,
        formatIstanbulDateTime(r.created_at),
      ]),
    );
  } else if (type === "qr") {
    const { data, error } = await session.supabase
      .from("qr_scans")
      .select("code, scanned_at")
      .gte("scanned_at", fromTs)
      .lte("scanned_at", toTs)
      .order("scanned_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    csv = buildCsv(
      ["Kod", "Okutma Zamanı"],
      (data ?? []).map((s) => [s.code, formatIstanbulDateTime(s.scanned_at)]),
    );
  } else {
    return NextResponse.json({ error: "Geçersiz rapor türü." }, { status: 400 });
  }

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="zubeyde-${type}-${from}-${to}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
