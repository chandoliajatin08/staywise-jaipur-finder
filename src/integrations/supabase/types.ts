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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      leads: {
        Row: {
          admin_notes: string | null
          admin_verified_at: string | null
          booking_confirmed_at: string | null
          created_at: string
          deal_id: string
          id: string
          listing_id: string
          message: string | null
          name: string
          owner_confirmed_booking: boolean
          phone: string
          requester_confirmed_booking: boolean
          requester_id: string
          status: string
        }
        Insert: {
          admin_notes?: string | null
          admin_verified_at?: string | null
          booking_confirmed_at?: string | null
          created_at?: string
          deal_id: string
          id?: string
          listing_id: string
          message?: string | null
          name: string
          owner_confirmed_booking?: boolean
          phone: string
          requester_confirmed_booking?: boolean
          requester_id: string
          status?: string
        }
        Update: {
          admin_notes?: string | null
          admin_verified_at?: string | null
          booking_confirmed_at?: string | null
          created_at?: string
          deal_id?: string
          id?: string
          listing_id?: string
          message?: string | null
          name?: string
          owner_confirmed_booking?: boolean
          phone?: string
          requester_confirmed_booking?: boolean
          requester_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_photos: {
        Row: {
          category: string | null
          created_at: string
          id: string
          listing_id: string
          sort_order: number
          storage_path: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          listing_id: string
          sort_order?: number
          storage_path: string
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          listing_id?: string
          sort_order?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_photos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_videos: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          storage_path: string
        }
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          storage_path: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_videos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          address: string | null
          agency_name: string | null
          agreement: Json | null
          amenities: string[] | null
          amenity_details: Json | null
          audience: Database["public"]["Enums"]["audience_kind"] | null
          available_spaces: string[] | null
          created_at: string
          extra_charges: string[] | null
          flat: Json | null
          food: Json | null
          id: string
          included: string[] | null
          kind: Database["public"]["Enums"]["property_kind"]
          listed_by_kind: Database["public"]["Enums"]["listed_by_kind"]
          locality: string | null
          maps_url: string | null
          name: string | null
          owner_id: string
          owner_lives_here: boolean | null
          owner_spaces: Json | null
          pincode: string | null
          rera: string | null
          room_types: Json | null
          rules: Json | null
          starting_price: number | null
          status: Database["public"]["Enums"]["listing_status"]
          updated_at: string
        }
        Insert: {
          address?: string | null
          agency_name?: string | null
          agreement?: Json | null
          amenities?: string[] | null
          amenity_details?: Json | null
          audience?: Database["public"]["Enums"]["audience_kind"] | null
          available_spaces?: string[] | null
          created_at?: string
          extra_charges?: string[] | null
          flat?: Json | null
          food?: Json | null
          id?: string
          included?: string[] | null
          kind: Database["public"]["Enums"]["property_kind"]
          listed_by_kind: Database["public"]["Enums"]["listed_by_kind"]
          locality?: string | null
          maps_url?: string | null
          name?: string | null
          owner_id: string
          owner_lives_here?: boolean | null
          owner_spaces?: Json | null
          pincode?: string | null
          rera?: string | null
          room_types?: Json | null
          rules?: Json | null
          starting_price?: number | null
          status?: Database["public"]["Enums"]["listing_status"]
          updated_at?: string
        }
        Update: {
          address?: string | null
          agency_name?: string | null
          agreement?: Json | null
          amenities?: string[] | null
          amenity_details?: Json | null
          audience?: Database["public"]["Enums"]["audience_kind"] | null
          available_spaces?: string[] | null
          created_at?: string
          extra_charges?: string[] | null
          flat?: Json | null
          food?: Json | null
          id?: string
          included?: string[] | null
          kind?: Database["public"]["Enums"]["property_kind"]
          listed_by_kind?: Database["public"]["Enums"]["listed_by_kind"]
          locality?: string | null
          maps_url?: string | null
          name?: string | null
          owner_id?: string
          owner_lives_here?: boolean | null
          owner_spaces?: Json | null
          pincode?: string | null
          rera?: string | null
          room_types?: Json | null
          rules?: Json | null
          starting_price?: number | null
          status?: Database["public"]["Enums"]["listing_status"]
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wishlist: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlist_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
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
      viewer_has_verified_lead: {
        Args: { _listing_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "user" | "owner" | "broker" | "admin"
      audience_kind: "boys" | "girls" | "any"
      listed_by_kind: "owner" | "broker"
      listing_status: "pending" | "verified" | "rejected"
      property_kind: "pg" | "owners-house" | "flat" | "room"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["user", "owner", "broker", "admin"],
      audience_kind: ["boys", "girls", "any"],
      listed_by_kind: ["owner", "broker"],
      listing_status: ["pending", "verified", "rejected"],
      property_kind: ["pg", "owners-house", "flat", "room"],
    },
  },
} as const
