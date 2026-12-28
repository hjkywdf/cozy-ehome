export type ViewId = 'overview' | 'top' | 'close'

export type CameraPreset = {
  position: [number, number, number]
  target: [number, number, number]
  requiredWidth: number
}

export const SPACE = {
  size: 7.2,
  halfSize: 3.6,
  height: 3,
  frontWallHeight: 0.42,
  wallThickness: 0.18,
} as const

export const VIEW_OPTIONS: { id: ViewId; label: string }[] = [
  { id: 'overview', label: '整体' },
  { id: 'top', label: '俯视' },
  { id: 'close', label: '近景' },
]

export const CAMERA_PRESETS: Record<ViewId, CameraPreset> = {
  overview: {
    position: [9.8, 8.6, 11.2],
    target: [0, 0.65, 0],
    requiredWidth: 12.8,
  },
  top: {
    position: [0, 17, 0.55],
    target: [0, 0, 0],
    requiredWidth: 9.6,
  },
  close: {
    position: [7.2, 5.8, 8.4],
    target: [0, 0.75, 0],
    requiredWidth: 10.4,
  },
}
