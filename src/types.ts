export type WardrobeCategory = 'Top' | 'Bottom' | 'Shoes' | 'Layer' | 'Accessory' | 'Ethnicwear'

export type WardrobeItem = {
  id: string
  name: string
  category: WardrobeCategory
  color: string
  style: string
  occasion: string[]
  image?: string
  demo?: boolean
}

export type StyleProfile = {
  name: string
  height: string
  weight: string
  skinType: string
  hairType: string
  stylePreferences: string[]
  lastReviewedMonth: string
}

export type SavedOutfit = {
  id: string
  title?: string
  occasion: string
  style: string
  preference: string
  items: WardrobeItem[]
  ideas: string[]
  explanation: string
  createdAt: number
}

