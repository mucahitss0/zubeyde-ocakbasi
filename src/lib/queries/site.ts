import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type {
  BranchRow,
  ClosedDayRow,
  GalleryImageRow,
  MenuVersionRow,
  MenuWithVersion,
  RestaurantTableRow,
  Result,
  SiteSettingsRow,
} from "@/types/app";

const MISSING_ENV_MSG =
  "Veritabanı bağlantı ayarları henüz yapılandırılmadı.";

export async function getSiteSettings(): Promise<Result<SiteSettingsRow | null>> {
  "use cache";
  cacheTag("site");

  const supabase = createPublicClient();
  if (!supabase) {
    cacheLife("seconds");
    return { ok: false, error: MISSING_ENV_MSG };
  }

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      cacheLife("seconds");
      return { ok: false, error: error.message };
    }

    cacheLife("days");
    return { ok: true, data };
  } catch (err) {
    cacheLife("seconds");
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Site ayarları yüklenemedi.",
    };
  }
}

export async function getPrimaryBranch(): Promise<Result<BranchRow | null>> {
  "use cache";
  cacheTag("branch");

  const supabase = createPublicClient();
  if (!supabase) {
    cacheLife("seconds");
    return { ok: false, error: MISSING_ENV_MSG };
  }

  try {
    const { data, error } = await supabase
      .from("branches")
      .select("*")
      .eq("is_primary", true)
      .maybeSingle();

    if (error) {
      cacheLife("seconds");
      return { ok: false, error: error.message };
    }

    cacheLife("days");
    return { ok: true, data };
  } catch (err) {
    cacheLife("seconds");
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Şube bilgileri yüklenemedi.",
    };
  }
}

export async function getClosedDays(
  branchId?: string,
): Promise<Result<ClosedDayRow[]>> {
  "use cache";
  cacheTag("branch");

  const supabase = createPublicClient();
  if (!supabase) {
    cacheLife("seconds");
    return { ok: false, error: MISSING_ENV_MSG };
  }

  try {
    let query = supabase
      .from("closed_days")
      .select("*")
      .order("day", { ascending: true });

    if (branchId) {
      query = query.eq("branch_id", branchId);
    }

    const { data, error } = await query;
    if (error) {
      cacheLife("seconds");
      return { ok: false, error: error.message };
    }

    cacheLife("days");
    return { ok: true, data: data ?? [] };
  } catch (err) {
    cacheLife("seconds");
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Kapalı günler yüklenemedi.",
    };
  }
}

export async function getMenus(): Promise<Result<MenuWithVersion[]>> {
  "use cache";
  cacheTag("menus");

  const supabase = createPublicClient();
  if (!supabase) {
    cacheLife("seconds");
    return { ok: false, error: MISSING_ENV_MSG };
  }

  try {
    const { data: menus, error: menusErr } = await supabase
      .from("menus")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (menusErr) {
      cacheLife("seconds");
      return { ok: false, error: menusErr.message };
    }

    const list = menus ?? [];
    const versionIds = list
      .map((m) => m.current_version_id)
      .filter((id): id is string => Boolean(id));

    const versionMap = new Map<string, MenuVersionRow>();
    if (versionIds.length > 0) {
      const { data: versions, error: verErr } = await supabase
        .from("menu_versions")
        .select("*")
        .in("id", versionIds);

      if (verErr) {
        cacheLife("seconds");
        return { ok: false, error: verErr.message };
      }

      for (const v of versions ?? []) {
        versionMap.set(v.id, v);
      }
    }

    const combined: MenuWithVersion[] = list.map((m) => ({
      ...m,
      current_version: m.current_version_id
        ? (versionMap.get(m.current_version_id) ?? null)
        : null,
    }));

    cacheLife("days");
    return { ok: true, data: combined };
  } catch (err) {
    cacheLife("seconds");
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Menüler yüklenemedi.",
    };
  }
}

export async function getGallery(): Promise<Result<GalleryImageRow[]>> {
  "use cache";
  cacheTag("gallery");

  const supabase = createPublicClient();
  if (!supabase) {
    cacheLife("seconds");
    return { ok: false, error: MISSING_ENV_MSG };
  }

  try {
    const { data, error } = await supabase
      .from("gallery_images")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      cacheLife("seconds");
      return { ok: false, error: error.message };
    }

    cacheLife("days");
    return { ok: true, data: data ?? [] };
  } catch (err) {
    cacheLife("seconds");
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Galeri yüklenemedi.",
    };
  }
}

export async function getTables(): Promise<Result<RestaurantTableRow[]>> {
  "use cache";
  cacheTag("branch");

  const supabase = createPublicClient();
  if (!supabase) {
    cacheLife("seconds");
    return { ok: false, error: MISSING_ENV_MSG };
  }

  try {
    const { data, error } = await supabase
      .from("restaurant_tables")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      cacheLife("seconds");
      return { ok: false, error: error.message };
    }

    cacheLife("days");
    return { ok: true, data: data ?? [] };
  } catch (err) {
    cacheLife("seconds");
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Masalar yüklenemedi.",
    };
  }
}
