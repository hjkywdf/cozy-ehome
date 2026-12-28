import { lazy, Suspense, useEffect, useState } from 'react'
import {
  FURNITURE_BY_ID,
  normalizeAngle,
  type PlacedFurniture,
} from '../furnitureData'
import { canLeaveMessage, type Letter } from '../letterData'
import { VIEW_OPTIONS, type ViewId } from '../scene/houseData'

const HouseScene = lazy(async () => {
  const module = await import('../scene/HouseScene')
  return { default: module.HouseScene }
})

type HouseViewerProps = {
  placedFurniture: PlacedFurniture[]
  letters: Letter[]
  selectedInstanceId: string | null
  onSelectFurniture: (instanceId: string | null) => void
  onMoveFurniture: (instanceId: string, position: [number, number]) => void
  onRotateFurniture: (instanceId: string, rotation: number) => void
  onRemoveFurniture: (instanceId: string) => void
  onRequestMessage: (instanceId: string) => void
  onOpenLetter: (letterId: string) => void
}

function ResetIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.6 8.5A8.2 8.2 0 1 1 4 15" />
      <path d="M4.2 4.6v4.2H8.4" />
    </svg>
  )
}

function MouseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6.5" y="3.5" width="11" height="17" rx="5.5" />
      <path d="M12 7v3" />
    </svg>
  )
}

function RotateLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 8.4V4.5m0 0h3.9" />
      <path d="M5.1 4.8A8.2 8.2 0 1 1 4 15" />
    </svg>
  )
}

function RotateRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 8.4V4.5m0 0h-3.9" />
      <path d="M18.9 4.8A8.2 8.2 0 1 0 20 15" />
    </svg>
  )
}

function DeleteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 7h15M9.5 7V4.8h5V7M7 7l.8 12.2h8.4L17 7M10 10.5v5M14 10.5v5" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.2" />
      <path d="m5 7.2 7 5.1 7-5.1" />
    </svg>
  )
}

export function HouseViewer({
  placedFurniture,
  letters,
  selectedInstanceId,
  onSelectFurniture,
  onMoveFurniture,
  onRotateFurniture,
  onRemoveFurniture,
  onRequestMessage,
  onOpenLetter,
}: HouseViewerProps) {
  const [view, setView] = useState<ViewId>('overview')
  const [requestId, setRequestId] = useState(0)

  const changeView = (nextView: ViewId) => {
    setView(nextView)
    setRequestId((current) => current + 1)
  }

  const resetView = () => {
    setView('overview')
    setRequestId((current) => current + 1)
  }

  const selectedInstance = placedFurniture.find(
    (instance) => instance.instanceId === selectedInstanceId,
  )
  const selectedItem = selectedInstance
    ? FURNITURE_BY_ID[selectedInstance.furnitureId]
    : null
  const selectedAngle = selectedInstance
    ? Math.round((selectedInstance.rotation * 180) / Math.PI)
    : 0
  const pendingLetter = selectedInstance
    ? letters.find((letter) => {
        return (
          letter.furnitureInstanceId === selectedInstance.instanceId &&
          letter.collectedAt === null
        )
      })
    : undefined
  const canMessage = selectedItem ? canLeaveMessage(selectedItem.category) : false

  const rotateSelected = (delta: number) => {
    if (!selectedInstance) return
    onRotateFurniture(
      selectedInstance.instanceId,
      normalizeAngle(selectedInstance.rotation + delta),
    )
  }

  useEffect(() => {
    if (!selectedInstanceId) return

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const isEditing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable

      if (!isEditing && (event.key === 'Delete' || event.key === 'Backspace')) {
        event.preventDefault()
        onRemoveFurniture(selectedInstanceId)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onRemoveFurniture, selectedInstanceId])

  return (
    <section id="house-area" className="house-area house-area--viewer" aria-label="三维空间展示区">
      <div className="house-viewport">
        <Suspense
          fallback={
            <div className="house-loading" role="status">
              <span className="house-loading__spinner" aria-hidden="true" />
              正在加载三维空间...
            </div>
          }
        >
          <HouseScene
            placedFurniture={placedFurniture}
            letters={letters}
            selectedInstanceId={selectedInstanceId}
            onSelectFurniture={onSelectFurniture}
            onMoveFurniture={onMoveFurniture}
            onRotateFurniture={onRotateFurniture}
            onOpenLetter={onOpenLetter}
            view={view}
            requestId={requestId}
          />
        </Suspense>
      </div>

      <div className="house-toolbar" role="toolbar" aria-label="三维视角切换">
        <span className="house-toolbar__label">视角</span>
        <div className="house-toolbar__views">
          {VIEW_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`house-toolbar__button${view === option.id ? ' house-toolbar__button--active' : ''}`}
              aria-pressed={view === option.id}
              onClick={() => changeView(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <span className="house-toolbar__divider" aria-hidden="true" />
        <button type="button" className="house-toolbar__reset" aria-label="重置视角" title="重置视角" onClick={resetView}>
          <ResetIcon />
        </button>
      </div>

      <div className="house-hint" aria-hidden="true">
        <MouseIcon />
        <span className="house-hint__desktop">空白处旋转视角 · 拖动家具移动 · 拖动圆点旋转</span>
        <span className="house-hint__touch">单指旋转 · 双指缩放 · 拖动家具与圆点</span>
      </div>

      <aside
        className={`space-card${selectedItem ? ' space-card--selected' : ''}`}
        aria-live="polite"
        aria-label={selectedItem ? `${selectedItem.name}信息` : '当前空间信息'}
      >
        {selectedItem && selectedInstance ? (
          <>
            <div className="space-card__meta">
              <span className="space-card__eyebrow">已选家具</span>
              <span className="space-card__size">
                {selectedItem.dimensions} · {selectedAngle}°
              </span>
            </div>
            <div className="space-card__title-row">
              <div className="space-card__title">
                <span className="space-card__swatch" aria-hidden="true" />
                <h2>{selectedItem.name}</h2>
              </div>
            </div>
            <p>拖动家具或圆点，调整位置和角度。</p>
            <div className="space-card__actions" role="group" aria-label="家具操作">
              <button
                type="button"
                className="space-card__tool"
                aria-label="逆时针旋转15度"
                title="逆时针旋转 15°"
                onClick={() => rotateSelected(-Math.PI / 12)}
              >
                <RotateLeftIcon />
                <span>15°</span>
              </button>
              <button
                type="button"
                className="space-card__tool"
                aria-label="顺时针旋转15度"
                title="顺时针旋转 15°"
                onClick={() => rotateSelected(Math.PI / 12)}
              >
                <RotateRightIcon />
                <span>15°</span>
              </button>
              <button
                type="button"
                className="space-card__tool space-card__tool--danger"
                aria-label={`删除${selectedItem.name}`}
                title="删除这件家具"
                onClick={() => onRemoveFurniture(selectedInstance.instanceId)}
              >
                <DeleteIcon />
                <span>删除</span>
              </button>
            </div>
            {canMessage ? (
              <button
                type="button"
                className={`space-card__message${pendingLetter ? ' space-card__message--sent' : ''}`}
                disabled={Boolean(pendingLetter)}
                onClick={() => onRequestMessage(selectedInstance.instanceId)}
              >
                <MailIcon />
                <span>{pendingLetter ? '信封已放置' : '留言'}</span>
              </button>
            ) : null}
          </>
        ) : (
          <>
            <div className="space-card__meta">
              <span className="space-card__eyebrow">当前空间</span>
              <span className="space-card__size">7.2 × 7.2 m</span>
            </div>
            <div className="space-card__title-row">
              <div className="space-card__title">
                <span className="space-card__swatch" aria-hidden="true" />
                <h2>开放空间</h2>
              </div>
            </div>
            <p>
              {placedFurniture.length > 0
                ? `已放入 ${placedFurniture.length} 件家具，点击任意一件可选中`
                : '点击左侧家具，可重复添加多件'}
            </p>
          </>
        )}
      </aside>
    </section>
  )
}
