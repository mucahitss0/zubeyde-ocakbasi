import type { Database } from "@/types/database";

export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type SiteSettingsRow =
  Database["public"]["Tables"]["site_settings"]["Row"];
export type BranchRow = Database["public"]["Tables"]["branches"]["Row"];
export type ClosedDayRow = Database["public"]["Tables"]["closed_days"]["Row"];
export type MenuRow = Database["public"]["Tables"]["menus"]["Row"];
export type MenuVersionRow =
  Database["public"]["Tables"]["menu_versions"]["Row"];
export type GalleryImageRow =
  Database["public"]["Tables"]["gallery_images"]["Row"];
export type RestaurantTableRow =
  Database["public"]["Tables"]["restaurant_tables"]["Row"];
export type ReservationRow =
  Database["public"]["Tables"]["reservations"]["Row"];
export type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];
export type NotificationSettingsRow =
  Database["public"]["Tables"]["notification_settings"]["Row"];

export interface MenuWithVersion extends MenuRow {
  current_version: MenuVersionRow | null;
}

export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "completed"
  | "no_show";

export type ReviewStatus = "new" | "reviewed" | "actioned";
