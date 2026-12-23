import type { OrnamentType } from './index'

export interface Database {
  public: {
    Tables: {
      ornaments: {
        Row: {
          id: string
          author_name: string
          x_handle: string | null
          message: string
          ornament_type: OrnamentType
          created_at: string
        }
        Insert: {
          id?: string
          author_name?: string
          x_handle?: string | null
          message: string
          ornament_type: OrnamentType
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['ornaments']['Insert']>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type OrnamentRow = Database['public']['Tables']['ornaments']['Row']
