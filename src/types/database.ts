import type {
  AttendanceInput,
  AttendanceStatus,
  ChildInput,
  LessonInput,
  ProgressInput
} from './index'

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      children: {
        Row: ChildInput & {
          id: string
          user_id: string
          created_at: string
          updated_at: string
        }
        Insert: Partial<Pick<Database['public']['Tables']['children']['Row'], 'id' | 'user_id' | 'created_at' | 'updated_at'>> & ChildInput
        Update: Partial<ChildInput & { user_id: string }>
        Relationships: []
      }
      progress_entries: {
        Row: ProgressInput & {
          id: string
          user_id: string
          created_at: string
          updated_at: string
        }
        Insert: Partial<Pick<Database['public']['Tables']['progress_entries']['Row'], 'id' | 'user_id' | 'created_at' | 'updated_at'>> & ProgressInput
        Update: Partial<ProgressInput & { user_id: string }>
        Relationships: []
      }
      lessons: {
        Row: LessonInput & {
          id: string
          user_id: string
          created_at: string
        }
        Insert: Partial<Pick<Database['public']['Tables']['lessons']['Row'], 'id' | 'user_id' | 'created_at'>> & LessonInput
        Update: Partial<LessonInput & { user_id: string }>
        Relationships: []
      }
      attendance: {
        Row: AttendanceInput & {
          id: string
          user_id: string
          created_at: string
        }
        Insert: Partial<Pick<Database['public']['Tables']['attendance']['Row'], 'id' | 'user_id' | 'created_at'>> & AttendanceInput
        Update: Partial<AttendanceInput & { user_id: string }>
        Relationships: []
      }
    }
    Views: Record<never, never>
    Functions: {
      replace_lesson_attendance: {
        Args: {
          p_lesson_id: string
          p_entries: Array<{
            child_id: string
            status: AttendanceStatus
            napomena: string
          }>
        }
        Returns: undefined
      }
    }
    Enums: Record<never, never>
    CompositeTypes: Record<never, never>
  }
}
