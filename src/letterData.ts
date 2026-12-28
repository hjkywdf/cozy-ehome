import type { FurnitureCategory } from './furnitureData'

export type Letter = {
  id: string
  furnitureInstanceId: string
  furnitureName: string
  content: string
  createdAt: number
  collectedAt: number | null
}

const MESSAGE_CATEGORIES: FurnitureCategory[] = [
  'seating',
  'tables',
  'storage',
]

export function canLeaveMessage(category: FurnitureCategory) {
  return MESSAGE_CATEGORIES.includes(category)
}

export function formatLetterTime(timestamp: number) {
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(timestamp)
}
