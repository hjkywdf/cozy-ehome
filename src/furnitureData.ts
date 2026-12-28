import { SPACE } from './scene/houseData'

export type FurnitureCategory =
  | 'seating'
  | 'tables'
  | 'storage'
  | 'lighting'
  | 'decor'

export type FurnitureId =
  | 'sofa'
  | 'armchair'
  | 'coffee-table'
  | 'dining-table'
  | 'bookshelf'
  | 'sideboard'
  | 'floor-lamp'
  | 'rug'

export type FurnitureIconType =
  | 'sofa'
  | 'chair'
  | 'table'
  | 'shelf'
  | 'cabinet'
  | 'lamp'
  | 'rug'

export type FurnitureItem = {
  id: FurnitureId
  name: string
  category: FurnitureCategory
  categoryLabel: string
  dimensions: string
  description: string
  icon: FurnitureIconType
  position: [number, number]
  footprint: [number, number]
  surfaceHeight?: number
  rotation?: number
}

export type PlacedFurniture = {
  instanceId: string
  furnitureId: FurnitureId
  position: [number, number]
  rotation: number
}

export type FurnitureFilter = 'all' | FurnitureCategory

export const FURNITURE_CATEGORIES: {
  id: FurnitureFilter
  label: string
}[] = [
  { id: 'all', label: '全部' },
  { id: 'seating', label: '座椅' },
  { id: 'tables', label: '桌几' },
  { id: 'storage', label: '收纳' },
  { id: 'lighting', label: '灯具' },
  { id: 'decor', label: '软装' },
]

export const FURNITURE_ITEMS: FurnitureItem[] = [
  {
    id: 'sofa',
    name: '三人沙发',
    category: 'seating',
    categoryLabel: '座椅',
    dimensions: '2.2 × 0.9 m',
    description: '低靠背布艺沙发，适合放在空间一侧。',
    icon: 'sofa',
    position: [-1.25, -2.45],
    footprint: [2.2, 0.9],
    surfaceHeight: 0.62,
  },
  {
    id: 'armchair',
    name: '休闲单椅',
    category: 'seating',
    categoryLabel: '座椅',
    dimensions: '0.9 × 0.9 m',
    description: '轻巧的单人座椅，可搭配茶几围合休息区。',
    icon: 'chair',
    position: [1.55, 0.45],
    footprint: [0.9, 0.9],
    surfaceHeight: 0.58,
    rotation: -0.55,
  },
  {
    id: 'coffee-table',
    name: '矮茶几',
    category: 'tables',
    categoryLabel: '桌几',
    dimensions: '1.2 × 0.7 m',
    description: '低矮茶几，为沙发区留出通行空间。',
    icon: 'table',
    position: [-1.25, -0.55],
    footprint: [1.2, 0.7],
    surfaceHeight: 0.46,
  },
  {
    id: 'dining-table',
    name: '四人餐桌',
    category: 'tables',
    categoryLabel: '桌几',
    dimensions: '1.6 × 0.9 m',
    description: '简洁的木质餐桌，也可兼作临时工作台。',
    icon: 'table',
    position: [1.85, -2.05],
    footprint: [1.6, 0.9],
    surfaceHeight: 0.8,
  },
  {
    id: 'bookshelf',
    name: '开放书架',
    category: 'storage',
    categoryLabel: '收纳',
    dimensions: '1.5 × 0.35 m',
    description: '靠墙摆放的四层书架，可收纳书籍与摆件。',
    icon: 'shelf',
    position: [2.72, -3.28],
    footprint: [1.5, 0.36],
    surfaceHeight: 1.84,
  },
  {
    id: 'sideboard',
    name: '双门边柜',
    category: 'storage',
    categoryLabel: '收纳',
    dimensions: '1.3 × 0.45 m',
    description: '窄身储物边柜，适合放在侧墙位置。',
    icon: 'cabinet',
    position: [-3.24, 1.35],
    footprint: [1.3, 0.45],
    surfaceHeight: 0.93,
    rotation: Math.PI / 2,
  },
  {
    id: 'floor-lamp',
    name: '落地灯',
    category: 'lighting',
    categoryLabel: '灯具',
    dimensions: '0.45 × 0.45 m',
    description: '柔和灯罩的落地灯，为角落增加暖意。',
    icon: 'lamp',
    position: [0.55, -2.65],
    footprint: [0.45, 0.45],
  },
  {
    id: 'rug',
    name: '休息区地毯',
    category: 'decor',
    categoryLabel: '软装',
    dimensions: '2.8 × 2.2 m',
    description: '低饱和暖色地毯，用来界定沙发与茶几区域。',
    icon: 'rug',
    position: [-1.25, -0.75],
    footprint: [2.8, 2.2],
  },
]

export const FURNITURE_BY_ID = Object.fromEntries(
  FURNITURE_ITEMS.map((item) => [item.id, item]),
) as Record<FurnitureId, FurnitureItem>

const SPAWN_OFFSETS: [number, number][] = [
  [0, 0],
  [0.65, 0.65],
  [-0.65, 0.65],
  [0.65, -0.65],
  [-0.65, -0.65],
  [1.3, 0],
  [-1.3, 0],
  [0, 1.3],
  [0, -1.3],
]

export function clampFurniturePosition(
  item: FurnitureItem,
  position: [number, number],
  rotation = item.rotation ?? 0,
): [number, number] {
  const innerLimit = SPACE.halfSize - SPACE.wallThickness / 2 - 0.05
  const cos = Math.abs(Math.cos(rotation))
  const sin = Math.abs(Math.sin(rotation))
  const halfX = (item.footprint[0] * cos + item.footprint[1] * sin) / 2
  const halfZ = (item.footprint[0] * sin + item.footprint[1] * cos) / 2
  const minX = -innerLimit + halfX
  const maxX = innerLimit - halfX
  const minZ = -innerLimit + halfZ
  const maxZ = innerLimit - halfZ

  return [
    Math.min(Math.max(position[0], minX), maxX),
    Math.min(Math.max(position[1], minZ), maxZ),
  ]
}

export function normalizeAngle(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle))
}

export function getSpawnPosition(
  item: FurnitureItem,
  sameTypeCount: number,
): [number, number] {
  const offset = SPAWN_OFFSETS[sameTypeCount % SPAWN_OFFSETS.length]
  return clampFurniturePosition(item, [
    item.position[0] + offset[0],
    item.position[1] + offset[1],
  ])
}
