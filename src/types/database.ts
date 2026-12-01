export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      branches: {
        Row: {
          address: string
          areas: string[]
          auto_confirm: boolean
          city: string
          district: string
          id: string
          is_primary: boolean
          last_seating_minutes: number
          lead_minutes: number
          maps_embed_url: string | null
          maps_link: string | null
          max_covers_per_slot: number | null
          max_days_ahead: number
          max_party_online: number
          name: string
          opening_hours: NonNullable<Json>
          phone: string
          reservations_enabled: boolean
          slot_minutes: number
          slug: string
          updated_at: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          areas?: string[]
          auto_confirm?: boolean
          city?: string
          district?: string
          id?: string
          is_primary?: boolean
          last_seating_minutes?: number
          lead_minutes?: number
          maps_embed_url?: string | null
          maps_link?: string | null
          max_covers_per_slot?: number | null
          max_days_ahead?: number
          max_party_online?: number
          name: string
          opening_hours: NonNullable<Json>
          phone?: string
          reservations_enabled?: boolean
          slot_minutes?: number
          slug: string
          updated_at?: string
          whatsapp?: string
        }
        Update: {
          address?: string
          areas?: string[]
          auto_confirm?: boolean
          city?: string
          district?: string
          id?: string
          is_primary?: boolean
          last_seating_minutes?: number
          lead_minutes?: number
          maps_embed_url?: string | null
          maps_link?: string | null
          max_covers_per_slot?: number | null
          max_days_ahead?: number
          max_party_online?: number
          name?: string
          opening_hours?: NonNullable<Json>
          phone?: string
          reservations_enabled?: boolean
          slot_minutes?: number
          slug?: string
          updated_at?: string
          whatsapp?: string
        }
        Relationships: []
      }
      closed_days: {
        Row: {
          branch_id: string
          day: string
          id: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          branch_id: string
          day: string
          id?: string
          reason?: string
        }
        Update: {
          branch_id?: string
          day?: string
          id?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "closed_days_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_images: {
        Row: {
          alt: string
          created_at: string
          height: number
          id: string
          is_featured: boolean
          path: string
          sort_order: number
          width: number
        }
        ComputedFields: never
        Insert: {
          alt?: string
          created_at?: string
          height?: number
          id?: string
          is_featured?: boolean
          path: string
          sort_order?: number
          width?: number
        }
        Update: {
          alt?: string
          created_at?: string
          height?: number
          id?: string
          is_featured?: boolean
          path?: string
          sort_order?: number
          width?: number
        }
        Relationships: []
      }
      menu_versions: {
        Row: {
          created_at: string
          created_by: string | null
          file_size: number
          id: string
          menu_id: string
          page_count: number
          page_height: number
          page_paths: string[]
          page_width: number
          pdf_path: string
          text_content: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          file_size?: number
          id?: string
          menu_id: string
          page_count: number
          page_height?: number
          page_paths?: string[]
          page_width?: number
          pdf_path: string
          text_content?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          file_size?: number
          id?: string
          menu_id?: string
          page_count?: number
          page_height?: number
          page_paths?: string[]
          page_width?: number
          pdf_path?: string
          text_content?: string
        }
        Relationships: [
          {
            foreignKeyName: "menu_versions_menu_id_fkey"
            columns: ["menu_id"]
            isOneToOne: false
            referencedRelation: "menus"
            referencedColumns: ["id"]
          },
        ]
      }
      menus: {
        Row: {
          branch_id: string
          created_at: string
          current_version_id: string | null
          id: string
          is_active: boolean
          slug: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          branch_id: string
          created_at?: string
          current_version_id?: string | null
          id?: string
          is_active?: boolean
          slug: string
          sort_order?: number
          title: string
        }
        Update: {
          branch_id?: string
          created_at?: string
          current_version_id?: string | null
          id?: string
          is_active?: boolean
          slug?: string
          sort_order?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "menus_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menus_current_version_fk"
            columns: ["current_version_id"]
            isOneToOne: false
            referencedRelation: "menu_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_settings: {
        Row: {
          branch_id: string
          low_review_threshold: number
          notify_low_review: boolean
          notify_new_reservation: boolean
          recipients: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          branch_id: string
          low_review_threshold?: number
          notify_low_review?: boolean
          notify_new_reservation?: boolean
          recipients?: string[]
          updated_at?: string
        }
        Update: {
          branch_id?: string
          low_review_threshold?: number
          notify_low_review?: boolean
          notify_new_reservation?: boolean
          recipients?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_settings_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: true
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      qr_scans: {
        Row: {
          branch_id: string
          client_hash: string
          code: string
          id: number
          scanned_at: string
          table_id: string | null
        }
        ComputedFields: never
        Insert: {
          branch_id: string
          client_hash: string
          code: string
          id?: never
          scanned_at?: string
          table_id?: string | null
        }
        Update: {
          branch_id?: string
          client_hash?: string
          code?: string
          id?: never
          scanned_at?: string
          table_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "qr_scans_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qr_scans_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "restaurant_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      reservations: {
        Row: {
          admin_note: string
          area: string | null
          branch_id: string
          client_hash: string | null
          code: string
          confirmed_at: string | null
          consent_kvkk: boolean
          created_at: string
          email: string | null
          guest_name: string
          id: string
          note: string
          party_size: number
          phone: string
          reserved_at: string
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string
          area?: string | null
          branch_id: string
          client_hash?: string | null
          code: string
          confirmed_at?: string | null
          consent_kvkk: boolean
          created_at?: string
          email?: string | null
          guest_name: string
          id?: string
          note?: string
          party_size: number
          phone: string
          reserved_at: string
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_note?: string
          area?: string | null
          branch_id?: string
          client_hash?: string | null
          code?: string
          confirmed_at?: string | null
          consent_kvkk?: boolean
          created_at?: string
          email?: string | null
          guest_name?: string
          id?: string
          note?: string
          party_size?: number
          phone?: string
          reserved_at?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservations_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurant_tables: {
        Row: {
          area: string
          branch_id: string
          code: string
          id: string
          is_active: boolean
          label: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          area?: string
          branch_id: string
          code: string
          id?: string
          is_active?: boolean
          label: string
          sort_order?: number
        }
        Update: {
          area?: string
          branch_id?: string
          code?: string
          id?: string
          is_active?: boolean
          label?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "restaurant_tables_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          admin_note: string
          atmosphere: number | null
          branch_id: string
          cleanliness: number | null
          client_hash: string
          comment: string
          consent_contact: boolean
          consent_kvkk: boolean
          contact: string | null
          created_at: string
          food: number | null
          guest_name: string | null
          id: string
          nps: number | null
          overall: number
          service: number | null
          status: string
          table_id: string | null
          tags: string[]
          value: number | null
        }
        ComputedFields: never
        Insert: {
          admin_note?: string
          atmosphere?: number | null
          branch_id: string
          cleanliness?: number | null
          client_hash: string
          comment?: string
          consent_contact?: boolean
          consent_kvkk: boolean
          contact?: string | null
          created_at?: string
          food?: number | null
          guest_name?: string | null
          id?: string
          nps?: number | null
          overall: number
          service?: number | null
          status?: string
          table_id?: string | null
          tags?: string[]
          value?: number | null
        }
        Update: {
          admin_note?: string
          atmosphere?: number | null
          branch_id?: string
          cleanliness?: number | null
          client_hash?: string
          comment?: string
          consent_contact?: boolean
          consent_kvkk?: boolean
          contact?: string | null
          created_at?: string
          food?: number | null
          guest_name?: string | null
          id?: string
          nps?: number | null
          overall?: number
          service?: number | null
          status?: string
          table_id?: string | null
          tags?: string[]
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "restaurant_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          about_body: string
          about_short: string
          brand_name: string
          contact_email: string | null
          facebook_url: string | null
          favicon_path: string | null
          google_review_url: string | null
          hero_image_id: string | null
          hero_subtitle: string
          hero_title: string
          id: number
          instagram_url: string | null
          kvkk_text: string
          logo_path: string | null
          seo_description: string
          slogan: string
          tiktok_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          about_body?: string
          about_short?: string
          brand_name?: string
          contact_email?: string | null
          facebook_url?: string | null
          favicon_path?: string | null
          google_review_url?: string | null
          hero_image_id?: string | null
          hero_subtitle?: string
          hero_title?: string
          id?: number
          instagram_url?: string | null
          kvkk_text?: string
          logo_path?: string | null
          seo_description?: string
          slogan?: string
          tiktok_url?: string | null
          updated_at?: string
        }
        Update: {
          about_body?: string
          about_short?: string
          brand_name?: string
          contact_email?: string | null
          facebook_url?: string | null
          favicon_path?: string | null
          google_review_url?: string | null
          hero_image_id?: string | null
          hero_subtitle?: string
          hero_title?: string
          id?: number
          instagram_url?: string | null
          kvkk_text?: string
          logo_path?: string | null
          seo_description?: string
          slogan?: string
          tiktok_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_settings_hero_image_id_fkey"
            columns: ["hero_image_id"]
            isOneToOne: false
            referencedRelation: "gallery_images"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_qr_report: { Args: { p_from: string; p_to: string }; Returns: Json }
      admin_reservation_report: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      admin_review_report: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      create_reservation: {
        Args: {
          p_area: string
          p_client_hash: string
          p_consent: boolean
          p_email: string
          p_guest_name: string
          p_note: string
          p_party_size: number
          p_phone: string
          p_reserved_at: string
          p_secret: string
        }
        Returns: Json
      }
      get_notification_settings: { Args: { p_secret: string }; Returns: Json }
      get_reservation_status: { Args: { p_code: string }; Returns: Json }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      log_qr_scan: {
        Args: { p_client_hash: string; p_code: string; p_secret: string }
        Returns: Json
      }
      submit_review: {
        Args: {
          p_atmosphere: number
          p_cleanliness: number
          p_client_hash: string
          p_comment: string
          p_consent_contact: boolean
          p_consent_kvkk: boolean
          p_contact: string
          p_food: number
          p_guest_name: string
          p_nps: number
          p_overall: number
          p_secret: string
          p_service: number
          p_table_code: string
          p_value: number
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
