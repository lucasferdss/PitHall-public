export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      championship_members: {
        Row: {
          championship_id: string
          created_at: string
          id: string
          member_role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Insert: {
          championship_id: string
          created_at?: string
          id?: string
          member_role?: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          championship_id?: string
          created_at?: string
          id?: string
          member_role?: Database["public"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "championship_members_championship_id_fkey"
            columns: ["championship_id"]
            isOneToOne: false
            referencedRelation: "championships"
            referencedColumns: ["id"]
          },
        ]
      }
      championships: {
        Row: {
          created_at: string
          end_date: string | null
          id: string
          join_code: string | null
          owner_id: string
          real_season_id: string | null
          season_year: number | null
          series: Database["public"]["Enums"]["series_type"]
          start_date: string | null
          status: Database["public"]["Enums"]["championship_status"]
          title: string
        }
        Insert: {
          created_at?: string
          end_date?: string | null
          id?: string
          join_code?: string | null
          owner_id: string
          real_season_id?: string | null
          season_year?: number | null
          series?: Database["public"]["Enums"]["series_type"]
          start_date?: string | null
          status?: Database["public"]["Enums"]["championship_status"]
          title: string
        }
        Update: {
          created_at?: string
          end_date?: string | null
          id?: string
          join_code?: string | null
          owner_id?: string
          real_season_id?: string | null
          season_year?: number | null
          series?: Database["public"]["Enums"]["series_type"]
          start_date?: string | null
          status?: Database["public"]["Enums"]["championship_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "championships_real_season_id_fkey"
            columns: ["real_season_id"]
            isOneToOne: false
            referencedRelation: "real_seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      drivers: {
        Row: {
          championship_id: string
          country: string | null
          created_at: string
          id: string
          name: string
          number: number
          photo_url: string | null
          team_id: string | null
        }
        Insert: {
          championship_id: string
          country?: string | null
          created_at?: string
          id?: string
          name: string
          number: number
          photo_url?: string | null
          team_id?: string | null
        }
        Update: {
          championship_id?: string
          country?: string | null
          created_at?: string
          id?: string
          name?: string
          number?: number
          photo_url?: string | null
          team_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "drivers_championship_id_fkey"
            columns: ["championship_id"]
            isOneToOne: false
            referencedRelation: "championships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "drivers_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          id: string
          name: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          id: string
          name: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      race_results: {
        Row: {
          created_at: string
          dnf: boolean
          driver_id: string
          fastest_lap: boolean
          id: string
          points: number
          position: number | null
          race_id: string
          session_type: Database["public"]["Enums"]["session_type"]
        }
        Insert: {
          created_at?: string
          dnf?: boolean
          driver_id: string
          fastest_lap?: boolean
          id?: string
          points?: number
          position?: number | null
          race_id: string
          session_type: Database["public"]["Enums"]["session_type"]
        }
        Update: {
          created_at?: string
          dnf?: boolean
          driver_id?: string
          fastest_lap?: boolean
          id?: string
          points?: number
          position?: number | null
          race_id?: string
          session_type?: Database["public"]["Enums"]["session_type"]
        }
        Relationships: [
          {
            foreignKeyName: "race_results_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "race_results_race_id_fkey"
            columns: ["race_id"]
            isOneToOne: false
            referencedRelation: "races"
            referencedColumns: ["id"]
          },
        ]
      }
      races: {
        Row: {
          championship_id: string
          circuit: string | null
          created_at: string
          fastest_lap_driver_id: string | null
          has_sprint: boolean
          id: string
          name: string
          quali_date: string | null
          race_date: string
          round: number
          sprint_date: string | null
          status: Database["public"]["Enums"]["race_status"]
        }
        Insert: {
          championship_id: string
          circuit?: string | null
          created_at?: string
          fastest_lap_driver_id?: string | null
          has_sprint?: boolean
          id?: string
          name: string
          quali_date?: string | null
          race_date: string
          round: number
          sprint_date?: string | null
          status?: Database["public"]["Enums"]["race_status"]
        }
        Update: {
          championship_id?: string
          circuit?: string | null
          created_at?: string
          fastest_lap_driver_id?: string | null
          has_sprint?: boolean
          id?: string
          name?: string
          quali_date?: string | null
          race_date?: string
          round?: number
          sprint_date?: string | null
          status?: Database["public"]["Enums"]["race_status"]
        }
        Relationships: [
          {
            foreignKeyName: "races_championship_id_fkey"
            columns: ["championship_id"]
            isOneToOne: false
            referencedRelation: "championships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "races_fastest_lap_driver_id_fkey"
            columns: ["fastest_lap_driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      real_seasons: {
        Row: {
          created_at: string
          id: string
          name: string
          series: Database["public"]["Enums"]["series_type"]
          year: number
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          series: Database["public"]["Enums"]["series_type"]
          year: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          series?: Database["public"]["Enums"]["series_type"]
          year?: number
        }
        Relationships: []
      }
      real_teams: {
        Row: {
          color: string | null
          created_at: string
          id: string
          logo_url: string | null
          name: string
          real_season_id: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          logo_url?: string | null
          name: string
          real_season_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          logo_url?: string | null
          name?: string
          real_season_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "real_teams_real_season_id_fkey"
            columns: ["real_season_id"]
            isOneToOne: false
            referencedRelation: "real_seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      scoring_presets: {
        Row: {
          championship_id: string
          created_at: string
          id: string
          points: number
          position: number
          session_type: string
        }
        Insert: {
          championship_id: string
          created_at?: string
          id?: string
          points: number
          position: number
          session_type: string
        }
        Update: {
          championship_id?: string
          created_at?: string
          id?: string
          points?: number
          position?: number
          session_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "scoring_presets_championship_id_fkey"
            columns: ["championship_id"]
            isOneToOne: false
            referencedRelation: "championships"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          championship_id: string
          color: string | null
          created_at: string
          id: string
          logo_url: string | null
          name: string
          real_team_id: string | null
        }
        Insert: {
          championship_id: string
          color?: string | null
          created_at?: string
          id?: string
          logo_url?: string | null
          name: string
          real_team_id?: string | null
        }
        Update: {
          championship_id?: string
          color?: string | null
          created_at?: string
          id?: string
          logo_url?: string | null
          name?: string
          real_team_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teams_championship_id_fkey"
            columns: ["championship_id"]
            isOneToOne: false
            referencedRelation: "championships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teams_real_team_id_fkey"
            columns: ["real_team_id"]
            isOneToOne: false
            referencedRelation: "real_teams"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_edit_championship: {
        Args: { championship_uuid: string }
        Returns: boolean
      }
      can_edit_race: { Args: { race_uuid: string }; Returns: boolean }
      copy_real_teams_to_championship: {
        Args: { p_championship_id: string; p_real_season_id: string }
        Returns: undefined
      }
      create_championship: {
        Args: {
          p_end_date: string
          p_real_season_id: string
          p_season_year: number
          p_series: Database["public"]["Enums"]["series_type"]
          p_start_date: string
          p_status: Database["public"]["Enums"]["championship_status"]
          p_title: string
        }
        Returns: {
          created_at: string
          end_date: string | null
          id: string
          join_code: string | null
          owner_id: string
          real_season_id: string | null
          season_year: number | null
          series: Database["public"]["Enums"]["series_type"]
          start_date: string | null
          status: Database["public"]["Enums"]["championship_status"]
          title: string
        }
        SetofOptions: {
          from: "*"
          to: "championships"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      generate_join_code: { Args: never; Returns: string }
      get_user_championship_role: {
        Args: { championship_uuid: string }
        Returns: string
      }
      init_f1_scoring: { Args: { champ_id: string }; Returns: undefined }
      init_f2_scoring: { Args: { champ_id: string }; Returns: undefined }
      is_championship_manager: {
        Args: { championship_uuid: string }
        Returns: boolean
      }
      is_championship_member: {
        Args: { championship_uuid: string }
        Returns: boolean
      }
      is_race_member: { Args: { race_uuid: string }; Returns: boolean }
      join_championship_by_code: { Args: { p_code: string }; Returns: string }
    }
    Enums: {
      championship_status: "active" | "finished"
      member_role: "owner" | "editor" | "spectator"
      race_status: "scheduled" | "finished"
      series_type: "F1" | "F2"
      session_type: "quali" | "sprint" | "race"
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
      championship_status: ["active", "finished"],
      member_role: ["owner", "editor", "spectator"],
      race_status: ["scheduled", "finished"],
      series_type: ["F1", "F2"],
      session_type: ["quali", "sprint", "race"],
    },
  },
} as const
