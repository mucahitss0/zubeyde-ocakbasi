"use server";

import { revalidatePath, updateTag } from "next/cache";
import {
  createMenuSchema,
  createMenuVersionSchema,
  updateMenuSchema,
} from "@/lib/validators/menu";
import {
  type AdminActionResult,
  getPrimaryBranchId,
  requireAdminAction,
  zodErrorResult,
} from "./shared";

export async function createMenuAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = createMenuSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const branchId = await getPrimaryBranchId(auth.supabase);
  if (!branchId) {
    return { ok: false, message: "Birincil şube bulunamadı." };
  }

  const d = parsed.data;
  const { error } = await auth.supabase.from("menus").insert({
    branch_id: branchId,
    title: d.title,
    slug: d.slug,
    sort_order: d.sortOrder,
    is_active: true,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("menus");
  revalidatePath("/admin/menu");
  return { ok: true, message: "Menü başlığı eklendi." };
}

export async function updateMenuAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = updateMenuSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const d = parsed.data;
  const { error } = await auth.supabase
    .from("menus")
    .update({
      title: d.title,
      sort_order: d.sortOrder,
      is_active: d.isActive,
    })
    .eq("id", d.id);

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("menus");
  revalidatePath("/admin/menu");
  return { ok: true, message: "Menü güncellendi." };
}

export async function deleteMenuAction(
  menuId: string,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const { data: versions } = await auth.supabase
    .from("menu_versions")
    .select("pdf_path, page_paths")
    .eq("menu_id", menuId);

  const pathsToRemove = (versions ?? []).flatMap((v) => [
    v.pdf_path,
    ...v.page_paths,
  ]);
  if (pathsToRemove.length > 0) {
    await auth.supabase.storage.from("menus").remove(pathsToRemove);
  }

  const { error } = await auth.supabase.from("menus").delete().eq("id", menuId);
  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("menus");
  revalidatePath("/admin/menu");
  return { ok: true, message: "Menü silindi." };
}

export async function createMenuVersionAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = createMenuVersionSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const d = parsed.data;
  const prefix = `${d.menuId}/${d.versionId}/`;
  if (
    !d.pdfPath.startsWith(prefix) ||
    d.pagePaths.some((p) => !p.startsWith(prefix))
  ) {
    return { ok: false, message: "Geçersiz dosya yolu ön eki." };
  }

  const { error: verErr } = await auth.supabase.from("menu_versions").insert({
    id: d.versionId,
    menu_id: d.menuId,
    pdf_path: d.pdfPath,
    page_paths: d.pagePaths,
    page_width: d.pageWidth,
    page_height: d.pageHeight,
    page_count: d.pageCount,
    text_content: d.textContent,
    file_size: d.fileSize,
    created_by: auth.userId,
  });

  if (verErr) {
    return { ok: false, message: verErr.message };
  }

  const { error: menuErr } = await auth.supabase
    .from("menus")
    .update({ current_version_id: d.versionId })
    .eq("id", d.menuId);

  if (menuErr) {
    return { ok: false, message: menuErr.message };
  }

  updateTag("menus");
  revalidatePath("/admin/menu");
  return { ok: true, message: "Yeni menü PDF sürümü yayınlandı." };
}

export async function activateMenuVersionAction(
  menuId: string,
  versionId: string,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const { data: ver } = await auth.supabase
    .from("menu_versions")
    .select("id")
    .eq("id", versionId)
    .eq("menu_id", menuId)
    .maybeSingle();

  if (!ver) {
    return { ok: false, message: "Sürüm bulunamadı." };
  }

  const { error } = await auth.supabase
    .from("menus")
    .update({ current_version_id: versionId })
    .eq("id", menuId);

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("menus");
  revalidatePath("/admin/menu");
  return { ok: true, message: "Seçili sürüm aktif edildi." };
}

export async function deleteMenuVersionAction(
  menuId: string,
  versionId: string,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const { data: menu } = await auth.supabase
    .from("menus")
    .select("current_version_id")
    .eq("id", menuId)
    .maybeSingle();

  if (menu?.current_version_id === versionId) {
    return {
      ok: false,
      message: "Yayında olan aktif sürüm silinemez. Önce başka bir sürümü aktif yapın.",
    };
  }

  const { data: ver } = await auth.supabase
    .from("menu_versions")
    .select("pdf_path, page_paths")
    .eq("id", versionId)
    .eq("menu_id", menuId)
    .maybeSingle();

  if (!ver) {
    return { ok: false, message: "Sürüm bulunamadı." };
  }

  const files = [ver.pdf_path, ...ver.page_paths].filter(Boolean);
  if (files.length > 0) {
    await auth.supabase.storage.from("menus").remove(files);
  }

  const { error } = await auth.supabase
    .from("menu_versions")
    .delete()
    .eq("id", versionId);

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("menus");
  revalidatePath("/admin/menu");
  return { ok: true, message: "Eski sürüm silindi." };
}
