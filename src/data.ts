import type { WardrobeItem } from './types'

export const styleOptions = [
  'Casual',
  'Smart casual',
  'Formal',
  'Streetwear',
  'Traditional Indian',
  'Indo-western',
  'Minimalist',
] as const

export const occasionOptions = [
  'Everyday',
  'Office',
  'Date night',
  'Wedding',
  'Weekend',
  'Festival',
  'College',
  'Family event',
] as const

export const demoWardrobe: WardrobeItem[] = [
  { id: 'demo-top-1', name: 'Navy linen shirt', category: 'Top', color: 'Navy', style: 'Smart casual', occasion: ['Office', 'Date night', 'Everyday'], demo: true },
  { id: 'demo-bottom-1', name: 'Sand chinos', category: 'Bottom', color: 'Sand', style: 'Smart casual', occasion: ['Office', 'Date night', 'Everyday'], demo: true },
  { id: 'demo-shoes-1', name: 'White leather sneakers', category: 'Shoes', color: 'White', style: 'Casual', occasion: ['Weekend', 'Everyday', 'Date night'], demo: true },
  { id: 'demo-layer-1', name: 'Olive overshirt', category: 'Layer', color: 'Olive', style: 'Minimalist', occasion: ['Weekend', 'Everyday'], demo: true },
  { id: 'demo-top-2', name: 'White cotton tee', category: 'Top', color: 'White', style: 'Casual', occasion: ['Everyday', 'Weekend', 'College'], demo: true },
  { id: 'demo-bottom-2', name: 'Charcoal trousers', category: 'Bottom', color: 'Charcoal', style: 'Formal', occasion: ['Office', 'Wedding', 'Family event'], demo: true },
  { id: 'demo-shoes-2', name: 'Brown leather loafers', category: 'Shoes', color: 'Brown', style: 'Formal', occasion: ['Office', 'Wedding', 'Date night'], demo: true },
  { id: 'demo-accessory-1', name: 'Silver watch', category: 'Accessory', color: 'Silver', style: 'Minimalist', occasion: ['Office', 'Date night', 'Everyday'], demo: true },
]

export function currentMonthKey(date = new Date()) {
  return String(date.getFullYear()) + '-' + String(date.getMonth() + 1).padStart(2, '0')
}

export function makeOutfit(
  wardrobe: WardrobeItem[],
  occasion: string,
  style: string,
  preference: string,
) {
  const available = wardrobe.filter((item) => item.category !== 'Accessory')
  const fits = (item: WardrobeItem) =>
    item.occasion.length === 0 || item.occasion.some((tag) => tag.toLowerCase() === occasion.toLowerCase())

  const score = (item: WardrobeItem) => {
    let value = 0
    if (fits(item)) value += 4
    if (item.style.toLowerCase() === style.toLowerCase()) value += 3
    if (item.category === 'Top' || item.category === 'Bottom' || item.category === 'Shoes') value += 2
    return value
  }

  const pick = (category: WardrobeItem['category']) =>
    available
      .filter((item) => item.category === category)
      .sort((a, b) => score(b) - score(a))[0]

  const top = pick('Top')
  const bottom = pick('Bottom')
  const shoes = pick('Shoes')
  const layer = pick('Layer')
  const items = [top, bottom, shoes, layer].filter((item): item is WardrobeItem => Boolean(item))
  const gaps: string[] = []
  if (!top) gaps.push('a top that suits the occasion')
  if (!bottom) gaps.push('a versatile bottom to balance the look')
  if (!shoes) gaps.push('shoes to complete the outfit')

  const colors = items.map((item) => item.color.toLowerCase())
  const colorNote = colors.length > 1
    ? 'The ' + colors.slice(0, -1).join(', ') + ' and ' + colors.at(-1) + ' palette keeps the combination balanced.'
    : 'Add another wardrobe piece to build a complete colour combination.'

  const ideas = [
    'A slim belt in a tone close to your shoes',
    'A simple watch to add a quiet finishing detail',
    ...gaps.map((gap) => 'Consider adding ' + gap),
  ].slice(0, 3)

  const note = preference.trim() ? ' Your note — “' + preference.trim() + '” — is part of this brief.' : ''
  const explanation = colorNote + ' Selected for ' + occasion.toLowerCase() + ' in your ' + style.toLowerCase() + ' direction.' + note

  return {
    items,
    ideas,
    explanation,
    gaps,
  }
}

