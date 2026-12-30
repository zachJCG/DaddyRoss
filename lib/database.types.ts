// Generated from the database. After a schema change: npx supabase gen types typescript --project-id <ref> --schema public

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      board_columns: {
        Row: {
          created_at: string;
          id: string;
          is_done: boolean;
          name: string;
          position: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          is_done?: boolean;
          name: string;
          position: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_done?: boolean;
          name?: string;
          position?: number;
        };
        Relationships: [];
      };
      contact_notes: {
        Row: {
          author: string;
          body: string;
          contact_id: string;
          created_at: string;
          id: string;
          kind: string;
        };
        ComputedFields: never;
        Insert: {
          author?: string;
          body: string;
          contact_id: string;
          created_at?: string;
          id?: string;
          kind?: string;
        };
        Update: {
          author?: string;
          body?: string;
          contact_id?: string;
          created_at?: string;
          id?: string;
          kind?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contact_notes_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contact_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contact_notes_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
        ];
      };
      contacts: {
        Row: {
          address: string | null;
          city: string | null;
          created_at: string;
          do_not_contact: boolean;
          email: string | null;
          employer: string | null;
          first_name: string;
          id: string;
          last_name: string;
          occupation: string | null;
          phone: string | null;
          search: string | null;
          source: string;
          state: string | null;
          support: string | null;
          tags: string[];
          updated_at: string;
          zip: string | null;
        };
        ComputedFields: never;
        Insert: {
          address?: string | null;
          city?: string | null;
          created_at?: string;
          do_not_contact?: boolean;
          email?: string | null;
          employer?: string | null;
          first_name?: string;
          id?: string;
          last_name?: string;
          occupation?: string | null;
          phone?: string | null;
          search?: never;
          source?: string;
          state?: string | null;
          support?: string | null;
          tags?: string[];
          updated_at?: string;
          zip?: string | null;
        };
        Update: {
          address?: string | null;
          city?: string | null;
          created_at?: string;
          do_not_contact?: boolean;
          email?: string | null;
          employer?: string | null;
          first_name?: string;
          id?: string;
          last_name?: string;
          occupation?: string | null;
          phone?: string | null;
          search?: never;
          source?: string;
          state?: string | null;
          support?: string | null;
          tags?: string[];
          updated_at?: string;
          zip?: string | null;
        };
        Relationships: [];
      };
      donations: {
        Row: {
          amount_cents: number;
          contact_id: string;
          created_at: string;
          donated_on: string;
          id: string;
          method: string;
          note: string | null;
          refunded: boolean;
          thanked_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          amount_cents: number;
          contact_id: string;
          created_at?: string;
          donated_on: string;
          id?: string;
          method?: string;
          note?: string | null;
          refunded?: boolean;
          thanked_at?: string | null;
        };
        Update: {
          amount_cents?: number;
          contact_id?: string;
          created_at?: string;
          donated_on?: string;
          id?: string;
          method?: string;
          note?: string | null;
          refunded?: boolean;
          thanked_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "donations_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contact_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "donations_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
        ];
      };
      signups: {
        Row: {
          added_by: string | null;
          address: string | null;
          contact_id: string | null;
          created_at: string;
          email: string | null;
          first_name: string;
          handled_at: string | null;
          id: string;
          last_name: string;
          message: string | null;
          phone: string | null;
          picked_up_at: string | null;
          signs: number;
          type: string;
          zip: string | null;
        };
        ComputedFields: never;
        Insert: {
          added_by?: string | null;
          address?: string | null;
          contact_id?: string | null;
          created_at?: string;
          email?: string | null;
          first_name: string;
          handled_at?: string | null;
          id?: string;
          last_name: string;
          message?: string | null;
          phone?: string | null;
          picked_up_at?: string | null;
          signs?: number;
          type: string;
          zip?: string | null;
        };
        Update: {
          added_by?: string | null;
          address?: string | null;
          contact_id?: string | null;
          created_at?: string;
          email?: string | null;
          first_name?: string;
          handled_at?: string | null;
          id?: string;
          last_name?: string;
          message?: string | null;
          phone?: string | null;
          picked_up_at?: string | null;
          signs?: number;
          type?: string;
          zip?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "signups_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contact_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "signups_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
        ];
      };
      tasks: {
        Row: {
          assignee: string | null;
          column_id: string;
          contact_id: string | null;
          created_at: string;
          details: string | null;
          due_on: string | null;
          id: string;
          position: number;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          assignee?: string | null;
          column_id: string;
          contact_id?: string | null;
          created_at?: string;
          details?: string | null;
          due_on?: string | null;
          id?: string;
          position?: number;
          title: string;
          updated_at?: string;
        };
        Update: {
          assignee?: string | null;
          column_id?: string;
          contact_id?: string | null;
          created_at?: string;
          details?: string | null;
          due_on?: string | null;
          id?: string;
          position?: number;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tasks_column_id_fkey";
            columns: ["column_id"];
            isOneToOne: false;
            referencedRelation: "board_columns";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contact_list";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      contact_list: {
        Row: {
          address: string | null;
          city: string | null;
          created_at: string;
          do_not_contact: boolean;
          email: string | null;
          employer: string | null;
          first_name: string;
          gifts: number;
          id: string;
          last_gift_on: string | null;
          last_name: string;
          occupation: string | null;
          phone: string | null;
          search: string | null;
          source: string;
          state: string | null;
          support: string | null;
          tags: string[];
          total_cents: number;
          unthanked: number;
          updated_at: string;
          zip: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
    };
    Functions: {
      add_donation: { Args: { gift: Json }; Returns: Json };
      admin_totals: { Args: Record<PropertyKey, never>; Returns: Json };
      admins: {
        Args: Record<PropertyKey, never>;
        Returns: {
          email: string;
          is_me: boolean;
          name: string;
        }[];
      };
      contact_tags: {
        Args: Record<PropertyKey, never>;
        Returns: {
          tag: string;
          uses: number;
        }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    keyof (DefaultSchema["Tables"] & DefaultSchema["Views"]) | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
