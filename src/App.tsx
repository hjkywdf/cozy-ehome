import { useRef, useState } from 'react'
import { HouseViewer } from './components/HouseViewer'
import { ComposeLetterDialog, ReadLetterDialog } from './components/MessageDialog'
import { Sidebar } from './components/Sidebar'
import {
  FURNITURE_BY_ID,
  clampFurniturePosition,
  getSpawnPosition,
  normalizeAngle,
  type FurnitureId,
  type PlacedFurniture,
} from './furnitureData'
import { canLeaveMessage, type Letter } from './letterData'

type ActiveDialog =
  | { type: 'compose'; instanceId: string }
  | { type: 'read'; letterId: string }
  | null

function App() {
  const [placedFurniture, setPlacedFurniture] = useState<PlacedFurniture[]>([])
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null)
  const [letters, setLetters] = useState<Letter[]>([])
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null)
  const instanceCounter = useRef(0)
  const letterCounter = useRef(0)

  const addFurniture = (furnitureId: FurnitureId) => {
    const instanceId = `${furnitureId}-${instanceCounter.current}`
    instanceCounter.current += 1

    setPlacedFurniture((current) => {
      const item = FURNITURE_BY_ID[furnitureId]
      const sameTypeCount = current.filter((instance) => instance.furnitureId === furnitureId).length
      return [
        ...current,
        {
          instanceId,
          furnitureId,
          position: getSpawnPosition(item, sameTypeCount),
          rotation: item.rotation ?? 0,
        },
      ]
    })
    setSelectedInstanceId(instanceId)
  }

  const moveFurniture = (instanceId: string, position: [number, number]) => {
    setPlacedFurniture((current) => current.map((instance) => {
      return instance.instanceId === instanceId ? { ...instance, position } : instance
    }))
  }

  const rotateFurniture = (instanceId: string, rotation: number) => {
    const normalizedRotation = normalizeAngle(rotation)
    setPlacedFurniture((current) => current.map((instance) => {
      if (instance.instanceId !== instanceId) return instance
      const item = FURNITURE_BY_ID[instance.furnitureId]
      return {
        ...instance,
        rotation: normalizedRotation,
        position: clampFurniturePosition(item, instance.position, normalizedRotation),
      }
    }))
  }

  const removeFurniture = (instanceId: string) => {
    setPlacedFurniture((current) => current.filter((instance) => instance.instanceId !== instanceId))
    setSelectedInstanceId((current) => current === instanceId ? null : current)
    setLetters((current) => current.filter((letter) => {
      return letter.collectedAt !== null || letter.furnitureInstanceId !== instanceId
    }))
    setActiveDialog((current) => {
      return current?.type === 'compose' && current.instanceId === instanceId ? null : current
    })
  }

  const clearFurniture = () => {
    setPlacedFurniture([])
    setSelectedInstanceId(null)
    setLetters((current) => current.filter((letter) => letter.collectedAt !== null))
    setActiveDialog((current) => current?.type === 'compose' ? null : current)
  }

  const requestMessage = (instanceId: string) => {
    const instance = placedFurniture.find((item) => item.instanceId === instanceId)
    if (!instance) return
    const furniture = FURNITURE_BY_ID[instance.furnitureId]
    const hasPendingLetter = letters.some((letter) => {
      return letter.furnitureInstanceId === instanceId && letter.collectedAt === null
    })
    if (!canLeaveMessage(furniture.category) || hasPendingLetter) return
    setActiveDialog({ type: 'compose', instanceId })
  }

  const createLetter = (instanceId: string, content: string) => {
    const instance = placedFurniture.find((item) => item.instanceId === instanceId)
    const trimmedContent = content.trim()
    if (!instance || !trimmedContent) return
    const furniture = FURNITURE_BY_ID[instance.furnitureId]
    if (!canLeaveMessage(furniture.category)) return
    const letterId = `letter-${letterCounter.current}`
    letterCounter.current += 1

    setLetters((current) => {
      const alreadyHasEnvelope = current.some((letter) => {
        return letter.furnitureInstanceId === instanceId && letter.collectedAt === null
      })
      if (alreadyHasEnvelope) return current
      return [
        ...current,
        {
          id: letterId,
          furnitureInstanceId: instanceId,
          furnitureName: furniture.name,
          content: trimmedContent,
          createdAt: Date.now(),
          collectedAt: null,
        },
      ]
    })
    setActiveDialog(null)
  }

  const openLetter = (letterId: string) => {
    if (letters.some((letter) => letter.id === letterId)) {
      setActiveDialog({ type: 'read', letterId })
    }
  }

  const collectLetter = (letterId: string) => {
    setLetters((current) => current.map((letter) => {
      return letter.id === letterId && letter.collectedAt === null
        ? { ...letter, collectedAt: Date.now() }
        : letter
    }))
    setActiveDialog(null)
  }

  const collectedLetters = letters
    .filter((letter) => letter.collectedAt !== null)
    .sort((a, b) => (b.collectedAt ?? 0) - (a.collectedAt ?? 0))

  const composeInstance = activeDialog?.type === 'compose'
    ? placedFurniture.find((instance) => instance.instanceId === activeDialog.instanceId)
    : undefined
  const composeItem = composeInstance ? FURNITURE_BY_ID[composeInstance.furnitureId] : undefined
  const activeLetter = activeDialog?.type === 'read'
    ? letters.find((letter) => letter.id === activeDialog.letterId)
    : undefined

  return (
    <>
      <div className="app-shell">
        <Sidebar
          placedFurniture={placedFurniture}
          collectedLetters={collectedLetters}
          onAddFurniture={addFurniture}
          onClearFurniture={clearFurniture}
          onOpenLetter={openLetter}
        />

        <main className="workspace">
          <header className="workspace__header">
            <div>
              <p className="workspace__eyebrow">轻量三维空间</p>
              <h1 className="workspace__title">我们的房屋</h1>
            </div>
            <span className="stage-badge">
              <span className="stage-badge__dot" aria-hidden="true" />
              轻量 3D
            </span>
          </header>

          <HouseViewer
            placedFurniture={placedFurniture}
            letters={letters}
            selectedInstanceId={selectedInstanceId}
            onSelectFurniture={setSelectedInstanceId}
            onMoveFurniture={moveFurniture}
            onRotateFurniture={rotateFurniture}
            onRemoveFurniture={removeFurniture}
            onRequestMessage={requestMessage}
            onOpenLetter={openLetter}
          />
        </main>
      </div>

      {activeDialog?.type === 'compose' && composeInstance && composeItem ? (
        <ComposeLetterDialog
          furnitureName={composeItem.name}
          onClose={() => setActiveDialog(null)}
          onConfirm={(content) => createLetter(composeInstance.instanceId, content)}
        />
      ) : null}

      {activeDialog?.type === 'read' && activeLetter ? (
        <ReadLetterDialog
          key={`${activeLetter.id}-${activeLetter.collectedAt ?? 'pending'}`}
          letter={activeLetter}
          onClose={() => setActiveDialog(null)}
          onCollect={() => collectLetter(activeLetter.id)}
        />
      ) : null}
    </>
  )
}

export default App
