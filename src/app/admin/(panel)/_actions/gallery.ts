"use server";

import { revalidatePath, updateTag } from "next/cache";
import {
  createGalleryImageSchema,
  updateGalleryImageSchema,
} from "@/lib/validators/gallery";
import {
  type AdminActionResult,
  requireAdminAction,
  zodErrorResult,
} from "./shared";

export async function createGalleryImageAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = createGalleryImageSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const { data: lastRow } = await auth.supabase
    .from("gallery_images")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextOrder = (lastRow?.sort_order ?? 0) + 1;
  const d = parsed.data;

  const { error } = await auth.supabase.from("gallery_images").insert({
    path: d.path,
    alt: d.alt,
    width: d.width,
    height: d.height,
    sort_order: nextOrder,
    is_featured: d.isFeatured,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("gallery");
  revalidatePath("/admin/galeri");
  return { ok: true, message: "Fotoğraf galeriye eklendi." };
}

export async function updateGalleryImageAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = updateGalleryImageSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const d = parsed.data;
  const { error } = await auth.supabase
    .from("gallery_images")
    .update({ alt: d.alt, is_featured: d.isFeatured })
    .eq("id", d.id);

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("gallery");
  revalidatePath("/admin/galeri");
  return { ok: true, message: "Görsel güncellendi." };
}

export async function moveGalleryImageAction(
  id: string,
  direction: "up" | "down",
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const { data: list, error } = await auth.supabase
    .from("gallery_images")
    .select("id, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !list) {
    return { ok: false, message: error?.message ?? "Liste okunamadı." };
  }

  const idx = list.findIndex((item) => item.id === id);
  if (idx === -1) return { ok: false, message: "Görsel bulunamadı." };

  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= list.length) {
    return { ok: true };
  }

  const current = list[idx];
  const target = list[targetIdx];

  await Promise.all([
    auth.supabase
      .from("gallery_images")
      .update({ sort_order: targetIdx })
      .eq("id", current.id),
    auth.supabase
      .from("gallery_images")
      .update({ sort_order: idx })
      .eq("id", target.id),
  ]);

  updateTag("gallery");
  revalidatePath("/admin/galeri");
  return { ok: true };
}

export async function setHeroImageAction(
  imageId: string | null,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const { error } = await auth.supabase
    .from("site_settings")
    .update({ hero_image_id: imageId })
    .eq("id", 1);

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("site");
  revalidatePath("/admin/galeri");
  return {
    ok: true,
    message: imageId ? "Ana sayfa giriş görseli seçildi." : "Giriş görseli kaldırıldı.",
  };
}

export async function deleteGalleryImageAction(
  id: string,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const { data: img } = await auth.supabase
    .from("gallery_images")
    .select("path")
    .eq("id", id)
    .maybeSingle();

  if (img?.path) {
    await auth.supabase.storage.from("gallery").remove([img.path]);
  }

  const { error } = await auth.supabase
    .from("gallery_images")
    .delete()
    .eq("id", id);

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("gallery");
  updateTag("site");
  revalidatePath("/admin/galeri");
  return { ok: true, message: "Fotoğraf silindi." };
}
