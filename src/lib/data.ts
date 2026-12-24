
import type { Ornament, OrnamentType, WishCategory } from '../types'

export { type WishCategory } from '../types'

export const ornamentLabels: Record<OrnamentType, string> = {
  red: 'Ruby red',
  blue: 'Winter blue',
  gold: 'Warm gold',
  gift: 'Tiny gift',
  star: 'Bright star',
  snowflake: 'Snowflake',
  bell: 'Jingle bell',
}

export const wishCategories: readonly WishCategory[] = [
  'Build',
  'Learn',
  'Career',
  'Open Source',
  'Personal',
]

// Fallback category for older wishes that don't have a categories array.
export const categoryForOrnamentType: Record<OrnamentType, WishCategory> = {
  red: 'Build',
  blue: 'Learn',
  gold: 'Career',
  gift: 'Open Source',
  star: 'Personal',
  snowflake: 'Personal',
  bell: 'Personal',
}

export const starterOrnaments: Ornament[] = [
  {
    id: 'lina',
    x: 50,
    y: 24,
    type: 'gold',
    categories: ['Career'],
    wish: 'May every pull request find its way home.',
    author: 'Lina Park',
    handle: '@linapark',
    createdAt: '2 min ago',
  },
  {
    id: 'omar',
    x: 35,
    y: 40,
    type: 'red',
    categories: ['Build'],
    wish: 'A little more curiosity, a little less crunch time.',
    author: 'Omar S.',
    handle: '@omarscripts',
    createdAt: '8 min ago',
  },
  {
    id: 'maya',
    x: 66,
    y: 39,
    type: 'blue',
    categories: ['Learn'],
    wish: 'Ship the thing that makes somebody smile.',
    author: 'Maya Chen',
    handle: '@mayacodes',
    createdAt: '14 min ago',
  },
  {
    id: 'noah',
    x: 27,
    y: 59,
    type: 'gift',
    categories: ['Open Source'],
    wish: 'Open source kindness for everyone.',
    author: 'Noah Williams',
    handle: '@nwbuilds',
    createdAt: '18 min ago',
  },
  {
    id: 'sana',
    x: 52,
    y: 56,
    type: 'star',
    categories: ['Personal'],
    wish: 'More small wins worth celebrating.',
    author: 'Sana Kapoor',
    handle: '@sana_k',
    createdAt: '25 min ago',
  },
  {
    id: 'jules',
    x: 75,
    y: 60,
    type: 'snowflake',
    categories: ['Personal'],
    wish: 'A calm inbox and a bright terminal.',
    author: 'Jules Martin',
    handle: '@julesthedev',
    createdAt: '31 min ago',
  },
  {
    id: 'alex',
    x: 40,
    y: 73,
    type: 'bell',
    categories: ['Personal'],
    wish: 'May your side projects stay joyful.',
    author: 'Alex Rivera',
    handle: '@arivera',
    createdAt: '42 min ago',
  },
  {
    id: 'tess',
    x: 61,
    y: 76,
    type: 'red',
    categories: ['Build'],
    wish: 'Good docs, good friends, good coffee.',
    author: 'Tess Morgan',
    handle: '@tesscodes',
    createdAt: '48 min ago',
  },
]

export const statData = [
  { value: '2,418', label: 'ornaments hung', note: 'demo count' },
  { value: '1,903', label: 'wishes shared', note: 'demo count' },
  { value: '847', label: 'developers joined', note: 'demo count' },
]
