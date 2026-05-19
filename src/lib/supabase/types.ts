// Placeholder types — regenerate after running migrations:
// npx supabase gen types typescript --project-id iziyqhjafxetgljktbhk > src/lib/supabase/types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      goals: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          timeframe: 'short' | 'medium' | 'long'
          status: 'active' | 'completed' | 'paused'
          target_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          timeframe: 'short' | 'medium' | 'long'
          status?: 'active' | 'completed' | 'paused'
          target_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          timeframe?: 'short' | 'medium' | 'long'
          status?: 'active' | 'completed' | 'paused'
          target_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      milestones: {
        Row: {
          id: string
          goal_id: string
          user_id: string
          title: string
          completed: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          goal_id: string
          user_id: string
          title: string
          completed?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          goal_id?: string
          user_id?: string
          title?: string
          completed?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'milestones_goal_id_fkey'
            columns: ['goal_id']
            isOneToOne: false
            referencedRelation: 'goals'
            referencedColumns: ['id']
          }
        ]
      }
      goal_resources: {
        Row: {
          id: string
          goal_id: string
          user_id: string
          title: string
          url: string | null
          type: 'course' | 'paper' | 'contact' | 'tool' | 'other'
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          goal_id: string
          user_id: string
          title: string
          url?: string | null
          type: 'course' | 'paper' | 'contact' | 'tool' | 'other'
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          goal_id?: string
          user_id?: string
          title?: string
          url?: string | null
          type?: 'course' | 'paper' | 'contact' | 'tool' | 'other'
          notes?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'goal_resources_goal_id_fkey'
            columns: ['goal_id']
            isOneToOne: false
            referencedRelation: 'goals'
            referencedColumns: ['id']
          }
        ]
      }
      deadlines: {
        Row: {
          id: string
          user_id: string
          title: string
          date: string
          category: 'exam' | 'hospital_application' | 'research' | 'course' | 'other'
          status: 'upcoming' | 'submitted' | 'completed' | 'missed'
          notes: string | null
          linked_goal_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          date: string
          category: 'exam' | 'hospital_application' | 'research' | 'course' | 'other'
          status?: 'upcoming' | 'submitted' | 'completed' | 'missed'
          notes?: string | null
          linked_goal_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          date?: string
          category?: 'exam' | 'hospital_application' | 'research' | 'course' | 'other'
          status?: 'upcoming' | 'submitted' | 'completed' | 'missed'
          notes?: string | null
          linked_goal_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'deadlines_linked_goal_id_fkey'
            columns: ['linked_goal_id']
            isOneToOne: false
            referencedRelation: 'goals'
            referencedColumns: ['id']
          }
        ]
      }
      diary_entries: {
        Row: {
          id: string
          user_id: string
          date: string
          content: Json
          mood: number | null
          tags: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          content?: Json
          mood?: number | null
          tags?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          content?: Json
          mood?: number | null
          tags?: string[]
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      recommendations: {
        Row: {
          id: string
          user_id: string
          content: string
          feedback: 'positive' | 'negative' | 'dismissed' | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          content: string
          feedback?: 'positive' | 'negative' | 'dismissed' | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          content?: string
          feedback?: 'positive' | 'negative' | 'dismissed' | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      calendar_events: {
        Row: {
          id: string
          user_id: string
          google_event_id: string
          title: string
          start_time: string
          end_time: string
          location: string | null
          description: string | null
          calendar_id: string | null
          color: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          google_event_id: string
          title: string
          start_time: string
          end_time: string
          location?: string | null
          description?: string | null
          calendar_id?: string | null
          color?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          google_event_id?: string
          title?: string
          start_time?: string
          end_time?: string
          location?: string | null
          description?: string | null
          calendar_id?: string | null
          color?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
