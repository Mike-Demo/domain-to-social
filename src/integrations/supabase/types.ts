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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      browser_runs: {
        Row: {
          domain: string
          id: string
          run_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          domain: string
          id?: string
          run_at?: string
          user_id: string
        }
        Update: {
          domain?: string
          id?: string
          run_at?: string
          user_id?: string
        }
        Relationships: []
      }
      gift_codes: {
        Row: {
          code_hash: string
          created_at: string
          created_by: string
          disabled_at: string | null
          duration_days: number | null
          expires_at: string | null
          id: string
          max_uses: number
          note: string | null
          plan: Database["public"]["Enums"]["plan_tier"]
          uses: number
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          created_by: string
          disabled_at?: string | null
          duration_days?: number | null
          expires_at?: string | null
          id?: string
          max_uses?: number
          note?: string | null
          plan: Database["public"]["Enums"]["plan_tier"]
          uses?: number
        }
        Update: {
          code_hash?: string
          created_at?: string
          created_by?: string
          disabled_at?: string | null
          duration_days?: number | null
          expires_at?: string | null
          id?: string
          max_uses?: number
          note?: string | null
          plan?: Database["public"]["Enums"]["plan_tier"]
          uses?: number
        }
        Relationships: []
      }
      gift_redemptions: {
        Row: {
          code_id: string
          gift_until: string | null
          id: string
          plan: Database["public"]["Enums"]["plan_tier"]
          redeemed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_id: string
          gift_until?: string | null
          id?: string
          plan: Database["public"]["Enums"]["plan_tier"]
          redeemed_at?: string
          user_id: string
        }
        Update: {
          code_id?: string
          gift_until?: string | null
          id?: string
          plan?: Database["public"]["Enums"]["plan_tier"]
          redeemed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gift_redemptions_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "gift_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      list_items: {
        Row: {
          added_at: string
          domain: string
          id: string
          list_id: string
          result: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          domain: string
          id?: string
          list_id: string
          result: NonNullable<Json>
          user_id: string
        }
        Update: {
          added_at?: string
          domain?: string
          id?: string
          list_id?: string
          result?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "list_items_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "lists"
            referencedColumns: ["id"]
          },
        ]
      }
      lists: {
        Row: {
          created_at: string
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      lookup_quota_buckets: {
        Row: {
          count: number
          key: string
          reset_at: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          key: string
          reset_at?: string
        }
        Update: {
          count?: number
          key?: string
          reset_at?: string
        }
        Relationships: []
      }
      lookups: {
        Row: {
          checked_at: string
          domain: string
          id: string
          result: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          domain: string
          id?: string
          result: NonNullable<Json>
          user_id: string
        }
        Update: {
          checked_at?: string
          domain?: string
          id?: string
          result?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      mfa_recovery_codes: {
        Row: {
          code_hash: string
          created_at: string
          id: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          owner_email: string | null
          owner_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
          owner_email?: string | null
          owner_name?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          owner_email?: string | null
          owner_name?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          current_period_end: string | null
          environment: string
          operative_lifetime: boolean
          plan: Database["public"]["Enums"]["plan_tier"]
          price_id: string | null
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          current_period_end?: string | null
          environment?: string
          operative_lifetime?: boolean
          plan?: Database["public"]["Enums"]["plan_tier"]
          price_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          current_period_end?: string | null
          environment?: string
          operative_lifetime?: boolean
          plan?: Database["public"]["Enums"]["plan_tier"]
          price_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_create_gift_code: {
        Args: {
          _days: number
          _expires_at?: string
          _hash: string
          _max_uses: number
          _note: string
          _plan: Database["public"]["Enums"]["plan_tier"]
        }
        Returns: string
      }
      admin_disable_gift_code: { Args: { _id: string }; Returns: undefined }
      admin_list_gift_codes: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          disabled_at: string
          duration_days: number
          expires_at: string
          id: string
          max_uses: number
          note: string
          plan: Database["public"]["Enums"]["plan_tier"]
          uses: number
        }[]
      }
      gift_code_is_active: { Args: { _code_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_saved_lists_access: { Args: { _user_id: string }; Returns: boolean }
      redeem_gift_code: { Args: { _hash: string }; Returns: Json }
      reserve_lookup_quota: {
        Args: { _hosts: string[]; _user_id: string }
        Returns: boolean
      }
      session_mfa_ok: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      app_role: "admin"
      plan_tier: "free" | "operative" | "deep_recon" | "brand_command"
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
    Enums: {
      app_role: ["admin"],
      plan_tier: ["free", "operative", "deep_recon", "brand_command"],
    },
  },
} as const
