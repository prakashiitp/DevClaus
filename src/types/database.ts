
import type { OrnamentType, WishCategory } from './index'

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
          categories: WishCategory[]
          created_at: string
        }
        Insert: {
          id?: string
          author_name?: string
          x_handle?: string | null
          message: string
          ornament_type: OrnamentType
          categories?: WishCategory[]
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['ornaments']['Insert']>
        Relationships: []
      }
      wish_supports: {
        Row: {
          id: string
          wish_id: string
          user_id: string
          created_at: string
        }
        Insert: {
          id?: string
          wish_id: string
          user_id: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['wish_supports']['Insert']>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      get_wish_support_counts: {
        Args: Record<string, never>
        Returns: {
          wish_id: string
          support_count: number
        }[]
      }
      record_community_visit: {
        Args: {
          p_visitor_id: string
        }
        Returns: undefined
      }
      get_community_activity_stats: {
        Args: Record<string, never>
        Returns: {
          visitors: number
          wishes: number
          last_hour: number
        }[]
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type OrnamentRow = Database['public']['Tables']['ornaments']['Row']
