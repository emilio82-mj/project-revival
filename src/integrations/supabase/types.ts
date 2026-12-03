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
      booking_requests: {
        Row: {
          created_at: string
          customer_name: string
          email: string
          id: string
          note: string | null
          participants: number
          phone: string
          preferred_date: string
          preferred_time: string
          service_id: string | null
          service_name: string
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name: string
          email: string
          id?: string
          note?: string | null
          participants?: number
          phone: string
          preferred_date: string
          preferred_time: string
          service_id?: string | null
          service_name: string
          status?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          customer_name?: string
          email?: string
          id?: string
          note?: string | null
          participants?: number
          phone?: string
          preferred_date?: string
          preferred_time?: string
          service_id?: string | null
          service_name?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_requests_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      business_registrations: {
        Row: {
          about: string | null
          business_name: string
          category: string | null
          contact_name: string
          created_at: string
          email: string
          id: string
          offering: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          about?: string | null
          business_name: string
          category?: string | null
          contact_name: string
          created_at?: string
          email: string
          id?: string
          offering: string
          phone?: string | null
        }
        Update: {
          about?: string | null
          business_name?: string
          category?: string | null
          contact_name?: string
          created_at?: string
          email?: string
          id?: string
          offering?: string
          phone?: string | null
        }
        Relationships: []
      }
      businesses: {
        Row: {
          about: string
          added_date: string | null
          category: string
          created_at: string
          email: string | null
          featured: boolean
          id: string
          kind: string
          legacy_id: string | null
          location: string
          name: string
          opening_hours: string | null
          phone: string | null
          photo_url: string | null
          price_from: number | null
          slug: string
          summary: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          about?: string
          added_date?: string | null
          category?: string
          created_at?: string
          email?: string | null
          featured?: boolean
          id?: string
          kind?: string
          legacy_id?: string | null
          location?: string
          name: string
          opening_hours?: string | null
          phone?: string | null
          photo_url?: string | null
          price_from?: number | null
          slug: string
          summary?: string
          website?: string | null
        }
        Update: {
          about?: string
          added_date?: string | null
          category?: string
          created_at?: string
          email?: string | null
          featured?: boolean
          id?: string
          kind?: string
          legacy_id?: string | null
          location?: string
          name?: string
          opening_hours?: string | null
          phone?: string | null
          photo_url?: string | null
          price_from?: number | null
          slug?: string
          summary?: string
          website?: string | null
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      orders: {
        Row: {
          created_at: string
          customer_name: string
          email: string
          id: string
          items: NonNullable<Json>
          note: string | null
          phone: string
          status: string
          total: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name: string
          email: string
          id?: string
          items: NonNullable<Json>
          note?: string | null
          phone: string
          status?: string
          total: number
          user_id?: string | null
        }
        Update: {
          created_at?: string
          customer_name?: string
          email?: string
          id?: string
          items?: NonNullable<Json>
          note?: string | null
          phone?: string
          status?: string
          total?: number
          user_id?: string | null
        }
        Relationships: []
      }
      products: {
        Row: {
          business_id: string | null
          category: string
          compare_at_price: number | null
          created_at: string
          description: string
          id: string
          image_url: string | null
          in_stock: boolean
          legacy_id: string | null
          name: string
          price: number
          slug: string
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          category?: string
          compare_at_price?: number | null
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          in_stock?: boolean
          legacy_id?: string | null
          name: string
          price: number
          slug: string
        }
        Update: {
          business_id?: string | null
          category?: string
          compare_at_price?: number | null
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          in_stock?: boolean
          legacy_id?: string | null
          name?: string
          price?: number
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          business_id: string | null
          category: string
          created_at: string
          description: string
          duration_minutes: number | null
          id: string
          image_url: string | null
          legacy_id: string | null
          location: string
          name: string
          price: number
          price_is_from: boolean
          slug: string
          tag_line: string
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          category?: string
          created_at?: string
          description?: string
          duration_minutes?: number | null
          id?: string
          image_url?: string | null
          legacy_id?: string | null
          location?: string
          name: string
          price?: number
          price_is_from?: boolean
          slug: string
          tag_line?: string
        }
        Update: {
          business_id?: string | null
          category?: string
          created_at?: string
          description?: string
          duration_minutes?: number | null
          id?: string
          image_url?: string | null
          legacy_id?: string | null
          location?: string
          name?: string
          price?: number
          price_is_from?: boolean
          slug?: string
          tag_line?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
