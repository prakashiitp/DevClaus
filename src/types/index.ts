export type OrnamentType = 'red' | 'blue' | 'gold' | 'gift' | 'star' | 'snowflake' | 'bell';

export interface Ornament {
  id: string;
  x: number;
  y: number;
  type: OrnamentType;
  wish: string;
  author: string;
  handle?: string;
  createdAt: string;
  createdAtIso?: string;
}

export interface NewWish { displayName?: string; handle?: string; wish: string; ornamentType: OrnamentType; }
