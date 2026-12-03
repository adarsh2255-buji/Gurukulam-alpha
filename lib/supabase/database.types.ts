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
      admins: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          user_id?: string
        }
        Relationships: []
      }
      exam_mark_history: {
        Row: {
          exam_id: string
          exam_mark_id: string | null
          id: string
          modified_at: string
          modified_by: string
          modified_by_email: string | null
          new_marks: number | null
          previous_marks: number | null
          reason: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          exam_id: string
          exam_mark_id?: string | null
          id?: string
          modified_at?: string
          modified_by?: string
          modified_by_email?: string | null
          new_marks?: number | null
          previous_marks?: number | null
          reason: string
          student_id: string
        }
        Update: {
          exam_id?: string
          exam_mark_id?: string | null
          id?: string
          modified_at?: string
          modified_by?: string
          modified_by_email?: string | null
          new_marks?: number | null
          previous_marks?: number | null
          reason?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_mark_history_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_mark_history_exam_mark_id_fkey"
            columns: ["exam_mark_id"]
            isOneToOne: false
            referencedRelation: "exam_marks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_mark_history_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_marks: {
        Row: {
          created_at: string
          exam_id: string
          graded_by: string
          id: string
          is_draft: boolean
          marks_obtained: number | null
          participant_id: string | null
          remarks: string | null
          student_id: string
          subject_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exam_id: string
          graded_by?: string
          id?: string
          is_draft?: boolean
          marks_obtained?: number | null
          participant_id?: string | null
          remarks?: string | null
          student_id: string
          subject_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          exam_id?: string
          graded_by?: string
          id?: string
          is_draft?: boolean
          marks_obtained?: number | null
          participant_id?: string | null
          remarks?: string | null
          student_id?: string
          subject_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_marks_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_marks_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "exam_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_marks_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_marks_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_participants: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          attendance_marked_at: string | null
          attendance_marked_by: string | null
          exam_id: string
          id: string
          participation_status: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          attendance_marked_at?: string | null
          attendance_marked_by?: string | null
          exam_id: string
          id?: string
          participation_status?: string
          student_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          attendance_marked_at?: string | null
          attendance_marked_by?: string | null
          exam_id?: string
          id?: string
          participation_status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_participants_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_participants_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      exams: {
        Row: {
          academic_year: string | null
          chapter: string | null
          created_at: string
          created_by: string
          duration_minutes: number
          exam_date: string
          has_published_before: boolean
          id: string
          instructions: string | null
          pass_marks: number
          reopen_reason: string | null
          results_published_at: string | null
          results_published_by: string | null
          results_reopened_at: string | null
          results_reopened_by: string | null
          start_time: string
          status: string
          subject: string
          term: string | null
          title: string
          topics: string | null
          total_marks: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year?: string | null
          chapter?: string | null
          created_at?: string
          created_by?: string
          duration_minutes: number
          exam_date: string
          has_published_before?: boolean
          id?: string
          instructions?: string | null
          pass_marks: number
          reopen_reason?: string | null
          results_published_at?: string | null
          results_published_by?: string | null
          results_reopened_at?: string | null
          results_reopened_by?: string | null
          start_time: string
          status?: string
          subject: string
          term?: string | null
          title: string
          topics?: string | null
          total_marks: number
          updated_at?: string
        }
        Update: {
          academic_year?: string | null
          chapter?: string | null
          created_at?: string
          created_by?: string
          duration_minutes?: number
          exam_date?: string
          has_published_before?: boolean
          id?: string
          instructions?: string | null
          pass_marks?: number
          reopen_reason?: string | null
          results_published_at?: string | null
          results_published_by?: string | null
          results_reopened_at?: string | null
          results_reopened_by?: string | null
          start_time?: string
          status?: string
          subject?: string
          term?: string | null
          title?: string
          topics?: string | null
          total_marks?: number
          updated_at?: string
        }
        Relationships: []
      }
      students: {
        Row: {
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          date_of_birth: string
          email: string | null
          full_name: string
          grade_level: string | null
          id: string
          is_active: boolean
          parent_contact: string | null
          parent_name: string | null
          student_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          date_of_birth: string
          email?: string | null
          full_name: string
          grade_level?: string | null
          id?: string
          is_active?: boolean
          parent_contact?: string | null
          parent_name?: string | null
          student_code: string
          updated_at?: string
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          date_of_birth?: string
          email?: string | null
          full_name?: string
          grade_level?: string | null
          id?: string
          is_active?: boolean
          parent_contact?: string | null
          parent_name?: string | null
          student_code?: string
          updated_at?: string
        }
        Relationships: []
      }
      subjects: {
        Row: {
          code: string
          created_at: string
          created_by: string
          id: string
          max_marks: number
          name: string
          pass_marks: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          created_by?: string
          id?: string
          max_marks?: number
          name: string
          pass_marks?: number
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string
          id?: string
          max_marks?: number
          name?: string
          pass_marks?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_exam_with_participants: {
        Args: {
          p_chapter?: string
          p_duration_minutes: number
          p_exam_date: string
          p_instructions?: string
          p_pass_marks: number
          p_start_time: string
          p_status?: string
          p_student_ids?: string[]
          p_subject: string
          p_title: string
          p_topics?: string
          p_total_marks: number
        }
        Returns: string
      }
      get_student_assigned_exams: {
        Args: { p_date_of_birth: string; p_student_code: string }
        Returns: {
          chapter: string
          duration_minutes: number
          exam_date: string
          exam_id: string
          instructions: string
          participation_status: string
          pass_marks: number
          results_published_at: string
          start_time: string
          status: string
          subject: string
          title: string
          topics: string
          total_marks: number
        }[]
      }
      get_student_profile_details: {
        Args: { p_date_of_birth: string; p_student_code: string }
        Returns: {
          approval_status: string
          approved_at: string
          created_at: string
          date_of_birth: string
          email: string
          full_name: string
          grade_level: string
          id: string
          is_active: boolean
          parent_contact: string
          parent_name: string
          student_code: string
        }[]
      }
      get_student_published_result_details: {
        Args: {
          p_date_of_birth: string
          p_exam_id?: string
          p_student_code: string
        }
        Returns: {
          chapter: string
          duration_minutes: number
          exam_date: string
          exam_id: string
          marks_obtained: number
          participation_status: string
          pass_marks: number
          passed: boolean
          remarks: string
          results_published_at: string
          start_time: string
          subject: string
          title: string
          topics: string
          total_marks: number
        }[]
      }
      get_student_published_results: {
        Args: { p_date_of_birth: string; p_student_code: string }
        Returns: {
          exam_date: string
          exam_id: string
          marks_obtained: number
          participation_status: string
          pass_marks: number
          passed: boolean
          results_published_at: string
          subject: string
          title: string
          total_marks: number
        }[]
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      register_student: {
        Args: { p_date_of_birth: string; p_full_name: string }
        Returns: {
          approval_status: string
          created_at: string
          date_of_birth: string
          full_name: string
          id: string
          student_code: string
        }[]
      }
      student_login: {
        Args: { p_date_of_birth: string; p_student_code: string }
        Returns: {
          approval_status: string
          approved_at: string
          date_of_birth: string
          found: boolean
          full_name: string
          id: string
          student_code: string
        }[]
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
