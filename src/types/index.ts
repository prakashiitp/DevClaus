export type OrnamentType =
  | 'red'
  | 'blue'
  | 'gold'
  | 'gift'
  | 'star'
  | 'snowflake'
  | 'bell'

export type WishCategory =
  | 'Build'
  | 'Learn'
  | 'Career'
  | 'Open Source'
  | 'Personal'

export interface Ornament {
  id: string
  x: number
  y: number
  type: OrnamentType
  categories: WishCategory[]
  wish: string
  author: string
  handle?: string
  createdAt: string
  createdAtIso?: string
}

export interface NewWish {
  wish: string
  categories: WishCategory[]
}