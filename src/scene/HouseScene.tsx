import { useEffect, useMemo, useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import {
  FURNITURE_BY_ID,
  clampFurniturePosition,
  normalizeAngle,
  type FurnitureId,
  type FurnitureItem,
  type PlacedFurniture,
} from '../furnitureData'
import type { Letter } from '../letterData'
import { CAMERA_PRESETS, SPACE, type ViewId } from './houseData'

const CAMERA_FOV = 38
const WALL_COLOR = '#f0eee7'
const FRONT_WALL_COLOR = '#e8e4dc'
const ignoreRaycast = () => undefined

type Vec3 = [number, number, number]

function Box({
  args,
  position,
  color,
  interactive = true,
}: {
  args: Vec3
  position: Vec3
  color: string
  interactive?: boolean
}) {
  return (
    <mesh position={position} raycast={interactive ? undefined : ignoreRaycast}>
      <boxGeometry args={args} />
      <meshLambertMaterial color={color} />
    </mesh>
  )
}

function Cylinder({
  args,
  position,
  color,
  interactive = true,
}: {
  args: [number, number, number, number]
  position: Vec3
  color: string
  interactive?: boolean
}) {
  return (
    <mesh position={position} raycast={interactive ? undefined : ignoreRaycast}>
      <cylinderGeometry args={args} />
      <meshLambertMaterial color={color} />
    </mesh>
  )
}

function SofaModel() {
  return (
    <group>
      <Box args={[2.2, 0.32, 0.86]} position={[0, 0.26, 0]} color="#899982" />
      <Box args={[1.94, 0.16, 0.64]} position={[0, 0.5, 0.05]} color="#a7b6a1" />
      <Box args={[2.2, 0.6, 0.2]} position={[0, 0.72, -0.33]} color="#7c8d76" />
      <Box args={[0.2, 0.54, 0.86]} position={[-1, 0.47, 0]} color="#7c8d76" />
      <Box args={[0.2, 0.54, 0.86]} position={[1, 0.47, 0]} color="#7c8d76" />
    </group>
  )
}

function ArmchairModel() {
  return (
    <group>
      <Box args={[0.9, 0.3, 0.82]} position={[0, 0.25, 0]} color="#c7b8a5" />
      <Box args={[0.68, 0.14, 0.58]} position={[0, 0.47, 0.04]} color="#d8ccbd" />
      <Box args={[0.9, 0.6, 0.18]} position={[0, 0.68, -0.32]} color="#b9a994" />
      <Box args={[0.16, 0.5, 0.82]} position={[-0.37, 0.44, 0]} color="#b9a994" />
      <Box args={[0.16, 0.5, 0.82]} position={[0.37, 0.44, 0]} color="#b9a994" />
    </group>
  )
}

function TableModel({
  width,
  depth,
  height,
  color,
  legColor,
}: {
  width: number
  depth: number
  height: number
  color: string
  legColor: string
}) {
  const legHeight = height - 0.08
  const legX = width / 2 - 0.1
  const legZ = depth / 2 - 0.1

  return (
    <group>
      <Box args={[width, 0.08, depth]} position={[0, height - 0.04, 0]} color={color} />
      <Box args={[0.07, legHeight, 0.07]} position={[-legX, legHeight / 2, -legZ]} color={legColor} />
      <Box args={[0.07, legHeight, 0.07]} position={[legX, legHeight / 2, -legZ]} color={legColor} />
      <Box args={[0.07, legHeight, 0.07]} position={[-legX, legHeight / 2, legZ]} color={legColor} />
      <Box args={[0.07, legHeight, 0.07]} position={[legX, legHeight / 2, legZ]} color={legColor} />
    </group>
  )
}

function BookshelfModel() {
  return (
    <group>
      <Box args={[0.07, 1.8, 0.36]} position={[-0.715, 0.9, 0]} color="#7c6f61" />
      <Box args={[0.07, 1.8, 0.36]} position={[0.715, 0.9, 0]} color="#7c6f61" />
      <Box args={[1.43, 1.8, 0.04]} position={[0, 0.9, -0.16]} color="#6f6357" />
      <Box args={[1.44, 0.06, 0.34]} position={[0, 0.03, 0]} color="#8b7d6e" />
      <Box args={[1.44, 0.06, 0.34]} position={[0, 0.62, 0]} color="#8b7d6e" />
      <Box args={[1.44, 0.06, 0.34]} position={[0, 1.21, 0]} color="#8b7d6e" />
      <Box args={[1.44, 0.06, 0.34]} position={[0, 1.77, 0]} color="#8b7d6e" />
      <Box args={[0.16, 0.36, 0.2]} position={[-0.42, 0.36, 0.02]} color="#b68069" />
      <Box args={[0.13, 0.32, 0.2]} position={[-0.22, 0.34, 0.02]} color="#d0b082" />
      <Box args={[0.18, 0.38, 0.2]} position={[0.37, 0.88, 0.02]} color="#7f9290" />
    </group>
  )
}

function SideboardModel() {
  return (
    <group>
      <Box args={[1.3, 0.72, 0.45]} position={[0, 0.47, 0]} color="#b29a7d" />
      <Box args={[1.36, 0.06, 0.5]} position={[0, 0.86, 0]} color="#8f7b63" />
      <Box args={[0.57, 0.58, 0.03]} position={[-0.31, 0.48, 0.235]} color="#c1aa8e" />
      <Box args={[0.57, 0.58, 0.03]} position={[0.31, 0.48, 0.235]} color="#c1aa8e" />
      <Box args={[0.06, 0.12, 0.06]} position={[-0.54, 0.06, -0.15]} color="#6e6256" />
      <Box args={[0.06, 0.12, 0.06]} position={[0.54, 0.06, -0.15]} color="#6e6256" />
      <Box args={[0.06, 0.12, 0.06]} position={[-0.54, 0.06, 0.15]} color="#6e6256" />
      <Box args={[0.06, 0.12, 0.06]} position={[0.54, 0.06, 0.15]} color="#6e6256" />
    </group>
  )
}

function FloorLampModel() {
  return (
    <group>
      <Cylinder args={[0.22, 0.22, 0.05, 20]} position={[0, 0.025, 0]} color="#5d625b" />
      <Cylinder args={[0.025, 0.025, 1.3, 10]} position={[0, 0.68, 0]} color="#686e66" />
      <Cylinder args={[0.18, 0.34, 0.36, 18]} position={[0, 1.42, 0]} color="#ead7b2" />
    </group>
  )
}

function RugModel() {
  return (
    <group>
      <Box args={[2.8, 0.025, 2.2]} position={[0, 0.0125, 0]} color="#b9826e" />
      <Box args={[2.35, 0.008, 1.75]} position={[0, 0.03, 0]} color="#c79580" />
    </group>
  )
}

function FurnitureModel({ id }: { id: FurnitureId }) {
  switch (id) {
    case 'sofa':
      return <SofaModel />
    case 'armchair':
      return <ArmchairModel />
    case 'coffee-table':
      return (
        <TableModel
          width={1.2}
          depth={0.7}
          height={0.42}
          color="#a98461"
          legColor="#806348"
        />
      )
    case 'dining-table':
      return (
        <TableModel
          width={1.6}
          depth={0.9}
          height={0.76}
          color="#9d7a58"
          legColor="#76583f"
        />
      )
    case 'bookshelf':
      return <BookshelfModel />
    case 'sideboard':
      return <SideboardModel />
    case 'floor-lamp':
      return <FloorLampModel />
    case 'rug':
      return <RugModel />
  }
}

type DragState =
  | {
      mode: 'move'
      pointerId: number
      startPosition: [number, number]
      startPointer: [number, number]
    }
  | {
      mode: 'rotate'
      pointerId: number
      startRotation: number
      startAngle: number
    }

type PointerCaptureTarget = EventTarget & {
  setPointerCapture?: (pointerId: number) => void
  releasePointerCapture?: (pointerId: number) => void
}

function SelectionFootprint({ footprint }: { footprint: [number, number] }) {
  return (
    <mesh
      position={[0, 0.045, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      raycast={ignoreRaycast}
    >
      <planeGeometry args={[footprint[0] + 0.26, footprint[1] + 0.26]} />
      <meshBasicMaterial
        color="#5f735a"
        transparent
        opacity={0.2}
        depthWrite={false}
      />
    </mesh>
  )
}

function RotationHandle({
  footprint,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}: {
  footprint: [number, number]
  onPointerDown: (event: ThreeEvent<PointerEvent>) => void
  onPointerMove: (event: ThreeEvent<PointerEvent>) => void
  onPointerUp: (event: ThreeEvent<PointerEvent>) => void
  onPointerCancel: (event: ThreeEvent<PointerEvent>) => void
}) {
  return (
    <group>
      <mesh
        position={[0, 0.04, footprint[1] / 2 + 0.22]}
        raycast={ignoreRaycast}
      >
        <boxGeometry args={[0.028, 0.016, 0.38]} />
        <meshBasicMaterial
          color="#5f735a"
          transparent
          opacity={0.58}
          depthWrite={false}
        />
      </mesh>

      <group
        position={[0, 0.075, footprint[1] / 2 + 0.46]}
        onPointerEnter={(event) => {
          event.stopPropagation()
          document.body.style.cursor = 'crosshair'
        }}
        onPointerLeave={() => {
          document.body.style.cursor = 'grab'
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <mesh>
          <cylinderGeometry args={[0.145, 0.145, 0.055, 24]} />
          <meshLambertMaterial color="#687762" />
        </mesh>
        <mesh
          position={[0, 0.036, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          raycast={ignoreRaycast}
        >
          <ringGeometry args={[0.052, 0.082, 24]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.95}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  )
}

function EnvelopeMarker({
  surfaceHeight,
  onOpen,
}: {
  surfaceHeight: number
  onOpen: () => void
}) {
  const controls = useThree((state) => state.controls) as OrbitControlsImpl | null
  const pointerIdRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (pointerIdRef.current !== null && controls) {
        controls.enabled = true
      }
      document.body.style.cursor = ''
    }
  }, [controls])

  const finishPointer = (event: ThreeEvent<PointerEvent>) => {
    if (pointerIdRef.current !== event.pointerId) return
    event.stopPropagation()
    if (controls) controls.enabled = true
    pointerIdRef.current = null
  }

  return (
    <group
      position={[0, surfaceHeight + 0.035, 0]}
      onPointerOver={(event) => {
        event.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={(event) => {
        event.stopPropagation()
        document.body.style.cursor = ''
      }}
      onPointerDown={(event) => {
        event.stopPropagation()
        if (event.button !== 0) return
        if (controls) controls.enabled = false
        pointerIdRef.current = event.pointerId
        const captureTarget = event.target as unknown as PointerCaptureTarget
        captureTarget.setPointerCapture?.(event.pointerId)
      }}
      onPointerUp={finishPointer}
      onPointerCancel={finishPointer}
      onClick={(event) => {
        event.stopPropagation()
        onOpen()
      }}
    >
      <mesh>
        <boxGeometry args={[0.52, 0.045, 0.36]} />
        <meshLambertMaterial color="#f3e7cd" />
      </mesh>
      <mesh position={[-0.115, 0.029, -0.05]} rotation={[0, -0.716, 0]} raycast={ignoreRaycast}>
        <boxGeometry args={[0.305, 0.012, 0.026]} />
        <meshLambertMaterial color="#c4b18e" />
      </mesh>
      <mesh position={[0.115, 0.029, -0.05]} rotation={[0, -2.425, 0]} raycast={ignoreRaycast}>
        <boxGeometry args={[0.305, 0.012, 0.026]} />
        <meshLambertMaterial color="#c4b18e" />
      </mesh>
      <mesh position={[0, 0.033, 0.055]} raycast={ignoreRaycast}>
        <cylinderGeometry args={[0.052, 0.052, 0.018, 20]} />
        <meshLambertMaterial color="#b56654" />
      </mesh>
    </group>
  )
}

function FurniturePiece({
  instance,
  item,
  selected,
  letter,
  onSelect,
  onMove,
  onRotate,
  onOpenLetter,
}: {
  instance: PlacedFurniture
  item: FurnitureItem
  selected: boolean
  letter: Letter | null
  onSelect: (instanceId: string) => void
  onMove: (instanceId: string, position: [number, number]) => void
  onRotate: (instanceId: string, rotation: number) => void
  onOpenLetter: (letterId: string) => void
}) {
  const controls = useThree((state) => state.controls) as OrbitControlsImpl | null
  const dragRef = useRef<DragState | null>(null)
  const dragPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
    [],
  )
  const hitPoint = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    return () => {
      if (dragRef.current && controls) {
        controls.enabled = true
      }
      document.body.style.cursor = ''
    }
  }, [controls])

  const finishDrag = (event: ThreeEvent<PointerEvent>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) {
      return
    }

    event.stopPropagation()
    const captureTarget = event.target as unknown as PointerCaptureTarget
    captureTarget.releasePointerCapture?.(event.pointerId)
    dragRef.current = null

    if (controls) {
      controls.enabled = true
    }
    document.body.style.cursor = 'grab'
  }

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) {
      return
    }

    event.stopPropagation()
    const point = event.ray.intersectPlane(dragPlane, hitPoint)
    if (!point) {
      return
    }

    if (drag.mode === 'move') {
      const nextPosition: [number, number] = [
        drag.startPosition[0] + point.x - drag.startPointer[0],
        drag.startPosition[1] + point.z - drag.startPointer[1],
      ]

      onMove(
        instance.instanceId,
        clampFurniturePosition(item, nextPosition, instance.rotation),
      )
      return
    }

    const currentAngle = Math.atan2(
      point.x - instance.position[0],
      point.z - instance.position[1],
    )
    const delta = normalizeAngle(currentAngle - drag.startAngle)
    onRotate(
      instance.instanceId,
      normalizeAngle(drag.startRotation + delta),
    )
  }

  const startRotationDrag = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()

    if (event.button !== 0) {
      return
    }

    const point = event.ray.intersectPlane(dragPlane, hitPoint)
    if (!point) {
      return
    }

    dragRef.current = {
      mode: 'rotate',
      pointerId: event.pointerId,
      startRotation: instance.rotation,
      startAngle: Math.atan2(
        point.x - instance.position[0],
        point.z - instance.position[1],
      ),
    }

    if (controls) {
      controls.enabled = false
    }

    const captureTarget = event.target as unknown as PointerCaptureTarget
    captureTarget.setPointerCapture?.(event.pointerId)
    document.body.style.cursor = 'grabbing'
  }

  return (
    <group
      position={[instance.position[0], 0, instance.position[1]]}
      rotation={[0, instance.rotation, 0]}
      onPointerEnter={(event) => {
        event.stopPropagation()
        if (!dragRef.current) {
          document.body.style.cursor = 'grab'
        }
      }}
      onPointerLeave={() => {
        if (!dragRef.current) {
          document.body.style.cursor = ''
        }
      }}
      onPointerDown={(event) => {
        event.stopPropagation()
        onSelect(instance.instanceId)

        if (event.button !== 0) {
          return
        }

        const point = event.ray.intersectPlane(dragPlane, hitPoint)
        if (!point) {
          return
        }

        dragRef.current = {
          mode: 'move',
          pointerId: event.pointerId,
          startPosition: [...instance.position],
          startPointer: [point.x, point.z],
        }

        if (controls) {
          controls.enabled = false
        }

        const captureTarget = event.target as unknown as PointerCaptureTarget
        captureTarget.setPointerCapture?.(event.pointerId)
        document.body.style.cursor = 'grabbing'
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
    >
      {selected ? (
        <>
          <SelectionFootprint footprint={item.footprint} />
          <RotationHandle
            footprint={item.footprint}
            onPointerDown={startRotationDrag}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          />
        </>
      ) : null}
      {letter ? (
        <EnvelopeMarker
          surfaceHeight={item.surfaceHeight ?? 0.65}
          onOpen={() => onOpenLetter(letter.id)}
        />
      ) : null}
      <FurnitureModel id={item.id} />
    </group>
  )
}

function PlacedFurnitureLayer({
  placedFurniture,
  letters,
  selectedInstanceId,
  onSelectFurniture,
  onMoveFurniture,
  onRotateFurniture,
  onOpenLetter,
}: {
  placedFurniture: PlacedFurniture[]
  letters: Letter[]
  selectedInstanceId: string | null
  onSelectFurniture: (instanceId: string) => void
  onMoveFurniture: (instanceId: string, position: [number, number]) => void
  onRotateFurniture: (instanceId: string, rotation: number) => void
  onOpenLetter: (letterId: string) => void
}) {
  return (
    <>
      {placedFurniture.map((instance) => (
        <FurniturePiece
          key={instance.instanceId}
          instance={instance}
          item={FURNITURE_BY_ID[instance.furnitureId]}
          selected={selectedInstanceId === instance.instanceId}
          letter={
            letters.find((letter) => {
              return (
                letter.furnitureInstanceId === instance.instanceId &&
                letter.collectedAt === null
              )
            }) ?? null
          }
          onSelect={onSelectFurniture}
          onMove={onMoveFurniture}
          onRotate={onRotateFurniture}
          onOpenLetter={onOpenLetter}
        />
      ))}
    </>
  )
}

function RoomShell() {
  const { halfSize, size, height, frontWallHeight, wallThickness } = SPACE
  const outerSize = size + wallThickness

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.19, 0]}
        raycast={ignoreRaycast}
      >
        <circleGeometry args={[17, 48]} />
        <meshLambertMaterial color="#dfe3dc" />
      </mesh>

      <mesh position={[0, -0.08, 0]} raycast={ignoreRaycast}>
        <boxGeometry args={[outerSize, 0.16, outerSize]} />
        <meshLambertMaterial color="#d7c7b1" />
      </mesh>

      <Box
        args={[outerSize, height, wallThickness]}
        position={[0, height / 2, -halfSize]}
        color={WALL_COLOR}
        interactive={false}
      />
      <Box
        args={[wallThickness, height, size]}
        position={[-halfSize, height / 2, 0]}
        color={WALL_COLOR}
        interactive={false}
      />
      <Box
        args={[wallThickness, height, size]}
        position={[halfSize, height / 2, 0]}
        color={WALL_COLOR}
        interactive={false}
      />
      <Box
        args={[size, frontWallHeight, wallThickness]}
        position={[0, frontWallHeight / 2, halfSize]}
        color={FRONT_WALL_COLOR}
        interactive={false}
      />
    </group>
  )
}

function SceneInvalidator({
  placedFurniture,
  letters,
  selectedInstanceId,
  view,
  requestId,
}: {
  placedFurniture: PlacedFurniture[]
  letters: Letter[]
  selectedInstanceId: string | null
  view: ViewId
  requestId: number
}) {
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    invalidate()
  }, [invalidate, letters, placedFurniture, requestId, selectedInstanceId, view])

  return null
}

function CameraRig({ view, requestId }: { view: ViewId; requestId: number }) {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const camera = useThree((state) => state.camera)
  const width = useThree((state) => state.size.width)
  const height = useThree((state) => state.size.height)
  const invalidate = useThree((state) => state.invalidate)
  const goalRef = useRef<{ position: THREE.Vector3; target: THREE.Vector3 } | null>(
    null,
  )
  const isMovingRef = useRef(false)

  useEffect(() => {
    const preset = CAMERA_PRESETS[view]
    const target = new THREE.Vector3(...preset.target)
    const offset = new THREE.Vector3(...preset.position).sub(target)
    const aspect = Math.max(width / Math.max(height, 1), 0.2)
    const visibleWidth =
      2 *
      offset.length() *
      Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2)) *
      aspect
    const fit = Math.max(1, preset.requiredWidth / visibleWidth)
    const fittedPosition = target.clone().add(offset.multiplyScalar(fit))
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (prefersReducedMotion) {
      camera.position.copy(fittedPosition)
      isMovingRef.current = false
      goalRef.current = null

      if (controlsRef.current) {
        controlsRef.current.target.copy(target)
        controlsRef.current.update()
      }
      invalidate()
      return
    }

    goalRef.current = { position: fittedPosition, target }
    isMovingRef.current = true
    invalidate()
  }, [camera, height, invalidate, requestId, width, view])

  useFrame((_, delta) => {
    const controls = controlsRef.current
    const goal = goalRef.current

    if (!controls || !goal || !isMovingRef.current) {
      return
    }

    const damping = 1 - Math.exp(-Math.min(delta, 0.05) * 8)
    camera.position.lerp(goal.position, damping)
    controls.target.lerp(goal.target, damping)

    if (
      camera.position.distanceTo(goal.position) < 0.015 &&
      controls.target.distanceTo(goal.target) < 0.015
    ) {
      camera.position.copy(goal.position)
      controls.target.copy(goal.target)
      isMovingRef.current = false
    }

    controls.update()
    invalidate()
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={CAMERA_PRESETS.overview.target}
      enableDamping={false}
      enablePan
      screenSpacePanning={false}
      minDistance={3.4}
      maxDistance={90}
      minPolarAngle={0.018}
      maxPolarAngle={Math.PI / 2 - 0.035}
      onStart={() => {
        isMovingRef.current = false
      }}
    />
  )
}

export type HouseSceneProps = {
  placedFurniture: PlacedFurniture[]
  letters: Letter[]
  selectedInstanceId: string | null
  onSelectFurniture: (instanceId: string | null) => void
  onMoveFurniture: (instanceId: string, position: [number, number]) => void
  onRotateFurniture: (instanceId: string, rotation: number) => void
  onOpenLetter: (letterId: string) => void
  view: ViewId
  requestId: number
}

export function HouseScene({
  placedFurniture,
  letters,
  selectedInstanceId,
  onSelectFurniture,
  onMoveFurniture,
  onRotateFurniture,
  onOpenLetter,
  view,
  requestId,
}: HouseSceneProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.35]}
      camera={{
        position: CAMERA_PRESETS.overview.position,
        fov: CAMERA_FOV,
        near: 0.1,
        far: 180,
      }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onPointerMissed={() => {
        document.body.style.cursor = ''
        onSelectFurniture(null)
      }}
    >
      <color attach="background" args={['#e7eae3']} />
      <SceneInvalidator
        placedFurniture={placedFurniture}
        letters={letters}
        selectedInstanceId={selectedInstanceId}
        view={view}
        requestId={requestId}
      />

      <ambientLight intensity={1.05} color="#fffdf8" />
      <hemisphereLight args={['#f8fbff', '#a59e90', 0.7]} />
      <directionalLight position={[6, 11, 7]} intensity={1.65} color="#fff1dc" />
      <directionalLight position={[-7, 5, -5]} intensity={0.35} color="#e5edf3" />

      <RoomShell />

      <PlacedFurnitureLayer
        placedFurniture={placedFurniture}
        letters={letters}
        selectedInstanceId={selectedInstanceId}
        onSelectFurniture={onSelectFurniture}
        onMoveFurniture={onMoveFurniture}
        onRotateFurniture={onRotateFurniture}
        onOpenLetter={onOpenLetter}
      />

      <CameraRig view={view} requestId={requestId} />
    </Canvas>
  )
}
