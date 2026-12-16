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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      admission_applications: {
        Row: {
          aadhaar_number: string
          address: string
          blood_group: string | null
          community: string | null
          created_at: string
          date_of_birth: string
          gender: string
          id: string
          nationality: string | null
          parent_email: string | null
          parent_name: string
          parent_phone: string
          previous_school: string | null
          religion: string | null
          standard_applying: string
          student_name: string
        }
        ComputedFields: never
        Insert: {
          aadhaar_number: string
          address: string
          blood_group?: string | null
          community?: string | null
          created_at?: string
          date_of_birth: string
          gender: string
          id?: string
          nationality?: string | null
          parent_email?: string | null
          parent_name: string
          parent_phone: string
          previous_school?: string | null
          religion?: string | null
          standard_applying: string
          student_name: string
        }
        Update: {
          aadhaar_number?: string
          address?: string
          blood_group?: string | null
          community?: string | null
          created_at?: string
          date_of_birth?: string
          gender?: string
          id?: string
          nationality?: string | null
          parent_email?: string | null
          parent_name?: string
          parent_phone?: string
          previous_school?: string | null
          religion?: string | null
          standard_applying?: string
          student_name?: string
        }
        Relationships: []
      }
      cash_register: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string | null
          id: string
          payment_method: string | null
          recorded_by: string | null
          reference_id: string | null
          transaction_date: string
          transaction_type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          description?: string | null
          id?: string
          payment_method?: string | null
          recorded_by?: string | null
          reference_id?: string | null
          transaction_date?: string
          transaction_type: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          payment_method?: string | null
          recorded_by?: string | null
          reference_id?: string | null
          transaction_date?: string
          transaction_type?: string
        }
        Relationships: []
      }
      celebration_artwork_preferences: {
        Row: {
          artwork_mode: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          artwork_mode?: string
          user_id: string
        }
        Update: {
          artwork_mode?: string
          user_id?: string
        }
        Relationships: []
      }
      celebration_automation_settings: {
        Row: {
          broadcast_hour: number
          categories: string[]
          enabled: boolean
          id: boolean
          language: string
          lease_until: string | null
          owner_id: string | null
          pause_reason: string
          platforms: string[]
          updated_at: string
          website: boolean
        }
        ComputedFields: never
        Insert: {
          broadcast_hour?: number
          categories?: string[]
          enabled?: boolean
          id?: boolean
          language?: string
          lease_until?: string | null
          owner_id?: string | null
          pause_reason?: string
          platforms?: string[]
          updated_at?: string
          website?: boolean
        }
        Update: {
          broadcast_hour?: number
          categories?: string[]
          enabled?: boolean
          id?: boolean
          language?: string
          lease_until?: string | null
          owner_id?: string | null
          pause_reason?: string
          platforms?: string[]
          updated_at?: string
          website?: boolean
        }
        Relationships: []
      }
      celebration_calendar_entries: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          occasion_date: string
          source_url: string
          title: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string
          id?: string
          occasion_date: string
          source_url?: string
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          occasion_date?: string
          source_url?: string
          title?: string
        }
        Relationships: []
      }
      celebration_campus_photos: {
        Row: {
          created_at: string
          file_name: string
          id: string
          storage_path: string
          uploaded_by: string
          used_at: string | null
          used_on: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name?: string
          id?: string
          storage_path: string
          uploaded_by: string
          used_at?: string | null
          used_on?: string | null
        }
        Update: {
          created_at?: string
          file_name?: string
          id?: string
          storage_path?: string
          uploaded_by?: string
          used_at?: string | null
          used_on?: string | null
        }
        Relationships: []
      }
      celebration_daily_runs: {
        Row: {
          created_at: string
          id: string
          message: string
          post_id: string | null
          school_date: string
          status: string
          titles: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string
          post_id?: string | null
          school_date: string
          status?: string
          titles?: string[]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          post_id?: string | null
          school_date?: string
          status?: string
          titles?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "celebration_daily_runs_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "celebration_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      celebration_posts: {
        Row: {
          banner_path: string | null
          caption_en: string
          caption_ta: string
          created_at: string
          created_by: string | null
          event_date: string
          event_time: string
          greeting: string
          id: string
          is_published: boolean
          location: string
          media_type: string
          preset_id: string
          show_on_events: boolean
          show_on_home: boolean
          subtitle: string
          theme_id: string
          title: string
          updated_at: string
          video_branding: boolean
          video_duration: number | null
          video_path: string | null
        }
        ComputedFields: never
        Insert: {
          banner_path?: string | null
          caption_en?: string
          caption_ta?: string
          created_at?: string
          created_by?: string | null
          event_date?: string
          event_time?: string
          greeting?: string
          id?: string
          is_published?: boolean
          location?: string
          media_type?: string
          preset_id?: string
          show_on_events?: boolean
          show_on_home?: boolean
          subtitle?: string
          theme_id?: string
          title: string
          updated_at?: string
          video_branding?: boolean
          video_duration?: number | null
          video_path?: string | null
        }
        Update: {
          banner_path?: string | null
          caption_en?: string
          caption_ta?: string
          created_at?: string
          created_by?: string | null
          event_date?: string
          event_time?: string
          greeting?: string
          id?: string
          is_published?: boolean
          location?: string
          media_type?: string
          preset_id?: string
          show_on_events?: boolean
          show_on_home?: boolean
          subtitle?: string
          theme_id?: string
          title?: string
          updated_at?: string
          video_branding?: boolean
          video_duration?: number | null
          video_path?: string | null
        }
        Relationships: []
      }
      celebration_social_deliveries: {
        Row: {
          created_at: string
          id: string
          image_path: string
          language: string
          message: string
          platforms: string[]
          post_id: string
          requested_by: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_path: string
          language: string
          message?: string
          platforms: string[]
          post_id: string
          requested_by: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_path?: string
          language?: string
          message?: string
          platforms?: string[]
          post_id?: string
          requested_by?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "celebration_social_deliveries_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "celebration_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      celebration_video_deliveries: {
        Row: {
          created_at: string
          id: string
          message: string
          platform: string
          post_id: string
          provider_id: string | null
          requested_by: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string
          platform: string
          post_id: string
          provider_id?: string | null
          requested_by: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          platform?: string
          post_id?: string
          provider_id?: string | null
          requested_by?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "celebration_video_deliveries_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "celebration_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      celebration_youtube_uploads: {
        Row: {
          created_at: string
          id: string
          made_for_kids: boolean
          message: string
          post_id: string
          privacy: string
          requested_by: string
          status: string
          updated_at: string
          video_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          made_for_kids: boolean
          message?: string
          post_id: string
          privacy: string
          requested_by: string
          status?: string
          updated_at?: string
          video_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          made_for_kids?: boolean
          message?: string
          post_id?: string
          privacy?: string
          requested_by?: string
          status?: string
          updated_at?: string
          video_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "celebration_youtube_uploads_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "celebration_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_payments: {
        Row: {
          academic_year: string | null
          amount: number
          created_at: string
          fee_structure_id: string | null
          id: string
          notes: string | null
          payment_date: string
          payment_method: string
          receipt_number: string | null
          recorded_by: string | null
          reference_id: string | null
          student_id: string
          term: string | null
        }
        ComputedFields: never
        Insert: {
          academic_year?: string | null
          amount: number
          created_at?: string
          fee_structure_id?: string | null
          id?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string
          receipt_number?: string | null
          recorded_by?: string | null
          reference_id?: string | null
          student_id: string
          term?: string | null
        }
        Update: {
          academic_year?: string | null
          amount?: number
          created_at?: string
          fee_structure_id?: string | null
          id?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string
          receipt_number?: string | null
          recorded_by?: string | null
          reference_id?: string | null
          student_id?: string
          term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fee_payments_fee_structure_id_fkey"
            columns: ["fee_structure_id"]
            isOneToOne: false
            referencedRelation: "fee_structure"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fee_payments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_structure: {
        Row: {
          academic_year: string
          amount: number
          created_at: string
          fee_type: string
          id: string
          standard: string
          term: string
        }
        ComputedFields: never
        Insert: {
          academic_year?: string
          amount?: number
          created_at?: string
          fee_type: string
          id?: string
          standard: string
          term: string
        }
        Update: {
          academic_year?: string
          amount?: number
          created_at?: string
          fee_type?: string
          id?: string
          standard?: string
          term?: string
        }
        Relationships: []
      }
      kindle_library_items: {
        Row: {
          category: string
          created_at: string
          file_format: string
          file_name: string
          file_path: string
          file_size: number
          id: string
          page_count: number
          standard: string
          title: string
          uploaded_by: string | null
          uploaded_by_email: string | null
          word_count: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          file_format: string
          file_name: string
          file_path: string
          file_size?: number
          id?: string
          page_count?: number
          standard?: string
          title: string
          uploaded_by?: string | null
          uploaded_by_email?: string | null
          word_count?: number
        }
        Update: {
          category?: string
          created_at?: string
          file_format?: string
          file_name?: string
          file_path?: string
          file_size?: number
          id?: string
          page_count?: number
          standard?: string
          title?: string
          uploaded_by?: string | null
          uploaded_by_email?: string | null
          word_count?: number
        }
        Relationships: []
      }
      parents_album_secrets: {
        Row: {
          album_id: string
          passcode_hash: string
        }
        ComputedFields: never
        Insert: {
          album_id: string
          passcode_hash: string
        }
        Update: {
          album_id?: string
          passcode_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "parents_album_secrets_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: true
            referencedRelation: "parents_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      parents_album_sessions: {
        Row: {
          album_id: string
          expires_at: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          album_id: string
          expires_at: string
          token_hash: string
        }
        Update: {
          album_id?: string
          expires_at?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "parents_album_sessions_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "parents_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      parents_albums: {
        Row: {
          created_at: string
          created_by: string
          description: string
          event_date: string
          external_label: string
          external_url: string
          id: string
          is_published: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description?: string
          event_date: string
          external_label?: string
          external_url?: string
          id?: string
          is_published?: boolean
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string
          event_date?: string
          external_label?: string
          external_url?: string
          id?: string
          is_published?: boolean
          title?: string
        }
        Relationships: []
      }
      parents_photos: {
        Row: {
          album_id: string
          created_at: string
          file_name: string
          file_size: number
          id: string
          original_path: string
          thumbnail_path: string
        }
        ComputedFields: never
        Insert: {
          album_id: string
          created_at?: string
          file_name: string
          file_size: number
          id?: string
          original_path: string
          thumbnail_path: string
        }
        Update: {
          album_id?: string
          created_at?: string
          file_name?: string
          file_size?: number
          id?: string
          original_path?: string
          thumbnail_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "parents_photos_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "parents_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      parents_unlock_attempts: {
        Row: {
          attempt_key: string
          attempts: number
          window_start: string
        }
        ComputedFields: never
        Insert: {
          attempt_key: string
          attempts?: number
          window_start?: string
        }
        Update: {
          attempt_key?: string
          attempts?: number
          window_start?: string
        }
        Relationships: []
      }
      pending_fee_payments: {
        Row: {
          amount: string | null
          created_at: string
          id: string
          parent_email: string | null
          payment_method: string
          reference_id: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          section: string
          standard: string
          status: string
          student_name: string
        }
        ComputedFields: never
        Insert: {
          amount?: string | null
          created_at?: string
          id?: string
          parent_email?: string | null
          payment_method?: string
          reference_id: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          section?: string
          standard: string
          status?: string
          student_name: string
        }
        Update: {
          amount?: string | null
          created_at?: string
          id?: string
          parent_email?: string | null
          payment_method?: string
          reference_id?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          section?: string
          standard?: string
          status?: string
          student_name?: string
        }
        Relationships: []
      }
      school_expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string
          expense_date: string
          id: string
          payment_method: string | null
          recorded_by: string | null
          reference_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          description: string
          expense_date?: string
          id?: string
          payment_method?: string | null
          recorded_by?: string | null
          reference_id?: string | null
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string
          expense_date?: string
          id?: string
          payment_method?: string | null
          recorded_by?: string | null
          reference_id?: string | null
        }
        Relationships: []
      }
      school_gallery_photos: {
        Row: {
          category: string
          created_at: string
          description: string
          external_url: string | null
          id: string
          storage_path: string
          thumbnail_path: string
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string
          external_url?: string | null
          id?: string
          storage_path?: string
          thumbnail_path?: string
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          external_url?: string | null
          id?: string
          storage_path?: string
          thumbnail_path?: string
          title?: string
        }
        Relationships: []
      }
      school_gallery_videos: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          storage_path: string
          thumbnail_path: string
          title: string
          youtube_url: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          storage_path?: string
          thumbnail_path?: string
          title: string
          youtube_url?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          storage_path?: string
          thumbnail_path?: string
          title?: string
          youtube_url?: string
        }
        Relationships: []
      }
      staff_profiles: {
        Row: {
          created_at: string
          designation: string | null
          full_name: string
          id: string
          phone: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          designation?: string | null
          full_name: string
          id?: string
          phone?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          designation?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          user_id?: string
        }
        Relationships: []
      }
      students: {
        Row: {
          aadhaar_number: string | null
          address: string | null
          admission_number: string
          blood_group: string | null
          created_at: string
          date_of_birth: string | null
          gender: string | null
          id: string
          parent_email: string | null
          parent_name: string | null
          parent_phone: string | null
          section: string | null
          standard: string
          status: string | null
          student_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aadhaar_number?: string | null
          address?: string | null
          admission_number: string
          blood_group?: string | null
          created_at?: string
          date_of_birth?: string | null
          gender?: string | null
          id?: string
          parent_email?: string | null
          parent_name?: string | null
          parent_phone?: string | null
          section?: string | null
          standard: string
          status?: string | null
          student_name: string
          updated_at?: string
        }
        Update: {
          aadhaar_number?: string | null
          address?: string | null
          admission_number?: string
          blood_group?: string | null
          created_at?: string
          date_of_birth?: string | null
          gender?: string | null
          id?: string
          parent_email?: string | null
          parent_name?: string | null
          parent_phone?: string | null
          section?: string | null
          standard?: string
          status?: string | null
          student_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      translator_history: {
        Row: {
          created_at: string
          from_language: string
          id: string
          is_saved: boolean
          media_name: string | null
          media_path: string | null
          mode: string
          source_text: string
          target_text: string
          to_language: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_language: string
          id?: string
          is_saved?: boolean
          media_name?: string | null
          media_path?: string | null
          mode: string
          source_text: string
          target_text?: string
          to_language: string
          user_id?: string
        }
        Update: {
          created_at?: string
          from_language?: string
          id?: string
          is_saved?: boolean
          media_name?: string | null
          media_path?: string | null
          mode?: string
          source_text?: string
          target_text?: string
          to_language?: string
          user_id?: string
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
        ComputedFields: never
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      acquire_celebration_daily_lease: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      get_public_kindle_catalog: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          created_at: string
          file_format: string
          file_name: string
          file_size: number
          id: string
          page_count: number
          standard: string
          title: string
          word_count: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      school_gallery_storage_usage: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      set_parents_album_passcode: {
        Args: { p_album_id: string; p_passcode: string }
        Returns: undefined
      }
      verify_parents_album_passcode: {
        Args: { p_album_id: string; p_attempt_key: string; p_passcode: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "staff"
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
      app_role: ["admin", "staff"],
    },
  },
} as const
