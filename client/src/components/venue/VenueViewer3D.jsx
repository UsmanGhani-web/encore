import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Grid, OrbitControls, Text, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { Camera, CircleStop, Clapperboard, Film, Moon, RotateCcw, Sun, Sunset, Video } from 'lucide-react'
import clsx from 'clsx'

const STATUS_COLORS = {
  available: 0x10b981,
  pending: 0xdf9638,
  sold: 0xef4444,
  assigned: 0xef4444,
  maintenance: 0x68727d,
}

const LOOKS = {
  day: { background: '#8eb2c4', floor: '#34434d', ambient: 1.05, key: 1.5, fog: '#8eb2c4' },
  evening: { background: '#392c45', floor: '#292735', ambient: 0.62, key: 0.72, fog: '#392c45' },
  night: { background: '#080d18', floor: '#1b2938', ambient: 0.78, key: 0.72, fog: '#080d18' },
}

function SeatInstance({ seat, selectedId, onSelect, onHover, onUnhover, look }) {
  const statusColor = STATUS_COLORS[seat.status] ?? STATUS_COLORS.available
  const seatEmissive = look === 'night' ? statusColor : 0x000000
  const booth = seat.type === 'booth'
  const width = Math.max(0.55, Math.min(Number(seat.width) || (booth ? 2.2 : 0.9), booth ? 5 : 2.2))
  const depth = Math.max(0.5, Math.min(Number(seat.depth) || (booth ? 2 : 0.8), booth ? 5 : 1.8))
  const height = Math.max(0.55, Math.min(Number(seat.height) || (booth ? 1.3 : 0.85), booth ? 3 : 1.4))
  const selected = selectedId === seat._id

  return (
    <group
      position={[Number(seat.x) || 0, 0, Number(seat.y ?? seat.z) || 0]}
      rotation={[0, (Number(seat.rotation) || 0) * (Math.PI / 180) + Math.PI, 0]}
      onClick={(event) => {
        event.stopPropagation()
        if (seat.status === 'available') onSelect?.(seat)
      }}
      onPointerOver={(event) => { event.stopPropagation(); onHover?.(seat) }}
      onPointerOut={onUnhover}
    >
      {booth ? (
        <>
          <mesh position={[0, height * 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[width, height, depth]} />
            <meshStandardMaterial color={statusColor} emissive={seatEmissive} emissiveIntensity={look === 'night' ? 0.2 : 0} roughness={0.55} metalness={0.12} />
          </mesh>
          <mesh position={[0, height + 0.06, 0]}>
            <boxGeometry args={[width * 0.76, 0.08, depth * 0.76]} />
            <meshStandardMaterial color={0xd8e1e5} roughness={0.35} metalness={0.2} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[0, 0.48, 0.1]} castShadow>
            <boxGeometry args={[width * 0.9, 0.14, depth * 0.82]} />
            <meshStandardMaterial color={statusColor} emissive={seatEmissive} emissiveIntensity={look === 'night' ? 0.2 : 0} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.9, -depth * 0.28]} castShadow>
            <boxGeometry args={[width * 0.9, 0.72, 0.13]} />
            <meshStandardMaterial color={statusColor} emissive={seatEmissive} emissiveIntensity={look === 'night' ? 0.2 : 0} roughness={0.62} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * width * 0.32, 0.23, 0.08]} castShadow>
              <boxGeometry args={[0.06, 0.46, 0.06]} />
              <meshStandardMaterial color={0x5d6873} metalness={0.55} roughness={0.38} />
            </mesh>
          ))}
          <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[Math.max(width, depth) * 0.56, Math.max(width, depth) * 0.7, 28]} />
            <meshBasicMaterial color={selected ? 0xe5dac8 : statusColor} transparent opacity={selected ? 0.85 : 0.25} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}
      <Text position={[0, height + 0.18, 0]} anchor="center" fontSize={Math.min(0.36, width * 0.25)} color={0xf2eee6} outlineColor={0x101820} outlineWidth={0.025} billboard>
        {seat.code}
      </Text>
    </group>
  )
}

function SectionInstance({ section, selected, showSampleSeats = false, look, onSelect }) {
  if (section.type === 'stage') return null
  const width = Math.max(1, Number(section.width) || 4)
  const depth = Math.max(1, Number(section.height) || 4)
  const color = selected ? 0xd3a4ff : section.color ? new THREE.Color(section.color) : section.type === 'aisle' ? 0xa8b6c3 : section.type === 'entrance' ? 0xe5dac8 : 0x284354
  const sampleColumns = Math.max(2, Math.min(9, Math.floor(width / 1.35)))
  const sampleRows = Math.max(2, Math.min(8, Math.floor(depth / 1.8)))
  const sampleSpacingX = Math.min(1.35, (width - 0.8) / Math.max(1, sampleColumns - 1))
  const sampleSpacingZ = Math.min(1.65, (depth - 0.8) / Math.max(1, sampleRows - 1))
  const outlineColor = selected ? 0xd8b4fe : (look === 'night' ? 0x65b9db : 0x9cbbc8)
  return (
    <group position={[Number(section.x) || 0, 0.025, Number(section.y ?? section.z) || 0]}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(event) => { event.stopPropagation(); onSelect?.(section) }}
      >
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color={color} emissive={look === 'night' ? color : 0x000000} emissiveIntensity={look === 'night' ? 0.12 : 0} transparent opacity={selected ? 0.56 : (look === 'night' ? 0.38 : 0.3)} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.07, -depth / 2]}>
        <boxGeometry args={[width, 0.055, 0.07]} />
        <meshBasicMaterial color={outlineColor} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.07, depth / 2]}>
        <boxGeometry args={[width, 0.055, 0.07]} />
        <meshBasicMaterial color={outlineColor} toneMapped={false} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={`outline-${side}`} position={[side * width / 2, 0.07, 0]}>
          <boxGeometry args={[0.07, 0.055, depth]} />
          <meshBasicMaterial color={outlineColor} toneMapped={false} />
        </mesh>
      ))}
      {look === 'night' && <pointLight position={[0, 7, 0]} color={outlineColor} intensity={Math.min(30, 16 + width * 0.4)} distance={Math.max(width, depth) * 1.8} decay={1.6} />}
      {showSampleSeats && Array.from({ length: sampleRows }, (_, row) => Array.from({ length: sampleColumns }, (_, col) => (
        <group key={`sample-${row}-${col}`} position={[(col - (sampleColumns - 1) / 2) * sampleSpacingX, 0, (row - (sampleRows - 1) / 2) * sampleSpacingZ]} rotation={[0, Math.PI, 0]}>
          <mesh position={[0, 0.43, 0.06]} castShadow receiveShadow>
            <boxGeometry args={[0.78, 0.13, 0.58]} />
          <meshStandardMaterial color={color} emissive={look === 'night' ? color : 0x000000} emissiveIntensity={look === 'night' ? 0.16 : 0} roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.72, -0.17]} castShadow>
            <boxGeometry args={[0.78, 0.5, 0.12]} />
          <meshStandardMaterial color={color} emissive={look === 'night' ? color : 0x000000} emissiveIntensity={look === 'night' ? 0.16 : 0} roughness={0.5} />
          </mesh>
        </group>
      ))) }
      <Text position={[0, 1.55, -depth / 2 - 0.5]} anchor="center" fontSize={Math.min(1.25, width * 0.08)} color={look === 'night' ? 0xf2f8ff : 0xc9d4dc} outlineColor={0x101820} outlineWidth={0.035}>
        {section.name || section.code}
      </Text>
    </group>
  )
}

function WomenZone({ x, z, width, depth, look, showSampleSeats = true, section, onSelect }) {
  const accent = look === 'night' ? 0xf03ca9 : 0xa858dc
  const columns = 5
  const rows = 4
  const gapX = Math.min(1.45, (width - 1.2) / (columns - 1))
  const gapZ = Math.min(1.55, (depth - 1.2) / (rows - 1))
  return (
    <group position={[x, 0, z]} onClick={(event) => { event.stopPropagation(); onSelect?.(section) }}>
      <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={look === 'night' ? 0.16 : 0.07} transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>
      {showSampleSeats && Array.from({ length: rows }, (_, row) => Array.from({ length: columns }, (_, col) => (
        <group key={`${row}-${col}`} position={[(col - (columns - 1) / 2) * gapX, 0, (row - (rows - 1) / 2) * gapZ]} rotation={[0, Math.PI, 0]}>
          <mesh position={[0, 0.45, 0.1]} castShadow>
            <boxGeometry args={[0.85, 0.14, 0.7]} />
            <meshStandardMaterial color={accent} emissive={look === 'night' ? accent : 0x000000} emissiveIntensity={look === 'night' ? 0.22 : 0} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.77, -0.16]} castShadow>
            <boxGeometry args={[0.85, 0.54, 0.12]} />
            <meshStandardMaterial color={accent} emissive={look === 'night' ? accent : 0x000000} emissiveIntensity={look === 'night' ? 0.22 : 0} roughness={0.6} />
          </mesh>
        </group>
      ))) }
      <mesh position={[0, 0.06, depth / 2]}>
        <boxGeometry args={[width, 0.5, 0.12]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.45} metalness={0.3} />
      </mesh>
      {look === 'night' && <pointLight position={[0, 7, 0]} color={accent} intensity={28} distance={width * 2.2} decay={1.6} />}
      <Text position={[0, 1.55, depth / 2 + 0.3]} anchor="center" fontSize={Math.min(1.1, width * 0.08)} color={0xffd8f4} outlineColor={0x190f20} outlineWidth={0.05}>
        WOMEN&apos;S SEATING · PRISM HER
      </Text>
      <Text position={[0, 1.05, depth / 2 + 0.3]} anchor="center" fontSize={0.48} color={0xf3c5e4} outlineColor={0x190f20} outlineWidth={0.035}>
        EXCLUSIVE SECTION
      </Text>
    </group>
  )
}

function AudienceBank({ seatBounds, stageZ, look }) {
  const columns = 14
  const rows = 5
  const usableWidth = Math.max(18, seatBounds.maxX - seatBounds.minX)
  const spacingX = Math.min(2.15, usableWidth / (columns + 1))
  const firstRowZ = seatBounds.minZ - 1.8
  return (
    <group>
      {Array.from({ length: rows }, (_, row) => {
        const z = firstRowZ - row * 1.7
        if (z < stageZ + 10) return null
        return Array.from({ length: columns }, (_, col) => {
          const aisleGap = col >= columns / 2 ? spacingX * 0.75 : 0
          const x = (col - (columns - 1) / 2) * spacingX + (col >= columns / 2 ? aisleGap : 0)
          return (
            <group key={`${row}-${col}`} position={[x, 0, z]} rotation={[0, Math.PI, 0]}>
              <mesh position={[0, 0.48, 0.1]}>
                <boxGeometry args={[0.78, 0.14, 0.68]} />
                <meshStandardMaterial color={look === 'night' ? 0x3d6982 : 0x24394a} emissive={look === 'night' ? 0x183a50 : 0x000000} emissiveIntensity={look === 'night' ? 0.24 : 0} roughness={0.68} />
              </mesh>
              <mesh position={[0, 0.78, -0.16]}>
                <boxGeometry args={[0.78, 0.5, 0.12]} />
                <meshStandardMaterial color={look === 'night' ? 0x527f98 : 0x314d61} emissive={look === 'night' ? 0x1d465e : 0x000000} emissiveIntensity={look === 'night' ? 0.2 : 0} roughness={0.62} />
              </mesh>
            </group>
          )
        })
      })}
    </group>
  )
}

function StageSpotlight({ position, target, color, intensity = 950 }) {
  const aimPoint = useMemo(() => new THREE.Object3D(), [])
  aimPoint.position.set(...target)

  return (
    <>
      <primitive object={aimPoint} />
      <spotLight
        position={position}
        target={aimPoint}
        color={color}
        intensity={intensity}
        angle={0.34}
        penumbra={0.62}
        distance={100}
        decay={1.7}
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <mesh position={position}>
        <sphereGeometry args={[0.22, 16, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.4} toneMapped={false} />
      </mesh>
    </>
  )
}

function PrisonSeatingSection({ name, centerX, centerZ, columns, rows, color, look, spacingX = 1.15, spacingZ = 1.25 }) {
  const width = columns * spacingX + 1
  const depth = rows * spacingZ + 1
  return (
    <group position={[centerX, 0, centerZ]}>
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color={color} emissive={look === 'night' ? color : 0x000000} emissiveIntensity={look === 'night' ? 0.14 : 0} roughness={0.72} metalness={0.08} transparent opacity={look === 'night' ? 0.42 : 0.3} side={THREE.DoubleSide} />
      </mesh>
      {look === 'night' && <pointLight position={[0, 7, 0]} color={color} intensity={24} distance={Math.max(width, depth) * 1.8} decay={1.6} />}
      {Array.from({ length: rows }, (_, row) => Array.from({ length: columns }, (_, col) => (
        <group key={`${row}-${col}`} position={[(col - (columns - 1) / 2) * spacingX, 0, (row - (rows - 1) / 2) * spacingZ]} rotation={[0, Math.PI, 0]}>
          <mesh position={[0, 0.43, 0.06]} castShadow receiveShadow>
            <boxGeometry args={[0.76, 0.13, 0.58]} />
            <meshStandardMaterial color={color} emissive={look === 'night' ? color : 0x000000} emissiveIntensity={look === 'night' ? 0.2 : 0} roughness={0.48} metalness={0.08} />
          </mesh>
          <mesh position={[0, 0.72, -0.17]} castShadow>
            <boxGeometry args={[0.76, 0.5, 0.12]} />
            <meshStandardMaterial color={color} emissive={look === 'night' ? color : 0x000000} emissiveIntensity={look === 'night' ? 0.2 : 0} roughness={0.5} metalness={0.08} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.27, 0.23, 0.03]}>
              <boxGeometry args={[0.045, 0.42, 0.045]} />
              <meshStandardMaterial color={0x7b8790} metalness={0.66} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))) }
      <Text position={[0, 1.55, -depth / 2 - 0.35]} anchor="center" fontSize={Math.min(1.1, width * 0.085)} color={0xffffff} outlineColor={0x101820} outlineWidth={0.045}>
        {name}
      </Text>
    </group>
  )
}

function ConcertArchitecture({ centerX, stageZ, span, floorBounds, womenZone, womenSection, onSelectSection, seatBounds, showAudienceBank, look, activeZone, prisonSideX, prisonSideZ, prisonIZ, prisonFrontZ, showPrisonPreview }) {
  const screenColor = look === 'night' ? 0xe843ab : 0x7651aa
  const hallWidth = floorBounds.maxX - floorBounds.minX + span * 0.45
  const hallDepth = floorBounds.maxZ - floorBounds.minZ + span * 0.75
  const floorCenterZ = (floorBounds.maxZ + floorBounds.minZ) / 2
  const stageWidth = span * 0.58
  const stageDepth = span * 0.15
  const trussHeight = Math.max(8, span * 0.2)
  return (
    <group>
      <mesh position={[centerX, -0.3, floorCenterZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[hallWidth, hallDepth]} />
        <meshStandardMaterial color={LOOKS[look].floor} roughness={0.82} metalness={0.12} />
      </mesh>
      <Grid
        args={[hallWidth, hallDepth]}
        cellSize={Math.max(2, span / 18)}
        cellColor={look === 'day' ? 0x94adba : (look === 'night' ? 0x536575 : 0x394351)}
        cellThickness={0.45}
        sectionSize={Math.max(8, span / 4)}
        sectionColor={look === 'day' ? 0xc1d0d6 : (look === 'night' ? 0x8597a8 : 0x657284)}
        sectionThickness={0.8}
        fadeDistance={span * 3}
        position={[centerX, -0.27, floorCenterZ]}
      />
      {showAudienceBank && <AudienceBank seatBounds={seatBounds} stageZ={stageZ} look={look} />}

      {/* Stage deck, catwalk, LED wall, side screens and structural truss */}
      <group position={[centerX, 0, stageZ]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[stageWidth, 1.1, stageDepth]} />
          <meshStandardMaterial color={0x172432} metalness={0.45} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.14, 0.03]}>
          <boxGeometry args={[stageWidth * 0.98, 0.1, stageDepth * 0.96]} />
          <meshStandardMaterial color={0x273745} metalness={0.35} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.65, stageDepth * 0.51]}>
          <boxGeometry args={[stageWidth * 0.94, 0.22, 0.08]} />
          <meshStandardMaterial color={0xe5dac8} emissive={0xe5dac8} emissiveIntensity={look === 'night' ? 0.75 : 0.12} />
        </mesh>
        <mesh position={[0, 0.18, stageDepth * 0.77]}>
          <boxGeometry args={[stageWidth * 0.17, 0.36, stageDepth * 0.55]} />
          <meshStandardMaterial color={0x303b4a} metalness={0.38} roughness={0.48} />
        </mesh>
        <mesh position={[0, trussHeight * 0.58, -stageDepth * 0.42]}>
          <planeGeometry args={[stageWidth * 0.66, trussHeight * 0.66]} />
          <meshStandardMaterial color={screenColor} emissive={screenColor} emissiveIntensity={look === 'night' ? 0.75 : 0.2} roughness={0.28} side={THREE.DoubleSide} />
        </mesh>
        <Text position={[0, trussHeight * 0.58, -stageDepth * 0.42 + 0.08]} anchor="center" fontSize={Math.min(2.1, span * 0.04)} color={0xffe8fa} outlineColor={0x221226} outlineWidth={0.04}>
          ENCORE LIVE
        </Text>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * stageWidth * 0.42, 0, 0]}>
            <mesh position={[0, trussHeight * 0.48, -stageDepth * 0.28]}>
              <planeGeometry args={[stageWidth * 0.12, trussHeight * 0.5]} />
              <meshStandardMaterial color={screenColor} emissive={screenColor} emissiveIntensity={look === 'night' ? 0.65 : 0.16} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, trussHeight * 0.38, 0]} castShadow>
              <boxGeometry args={[0.38, trussHeight * 0.76, 0.42]} />
              <meshStandardMaterial color={0x89949b} metalness={0.8} roughness={0.3} wireframe />
            </mesh>
            {[-1, 1].map((beam) => (
              <mesh key={beam} position={[beam * 0.16, trussHeight * 0.32, 0.23]} rotation={[0, 0, beam * 0.14]}>
                <boxGeometry args={[0.045, trussHeight * 0.65, 0.045]} />
                <meshStandardMaterial color={0xb1bdc3} metalness={0.8} roughness={0.3} />
              </mesh>
            ))}
          </group>
        ))}
        <mesh position={[0, trussHeight * 0.97, -stageDepth * 0.42]}>
          <boxGeometry args={[stageWidth * 1.02, 0.28, 0.36]} />
          <meshStandardMaterial color={0x9aa5ad} metalness={0.8} roughness={0.25} />
        </mesh>
        {[-0.42, -0.25, 0, 0.25, 0.42].map((offset, index) => (
          <group key={`fixture-${offset}`} position={[offset * stageWidth, trussHeight * 0.9, -stageDepth * 0.12]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.16, 0.22, 0.34, 12]} />
              <meshStandardMaterial color={0x29323b} metalness={0.82} roughness={0.26} />
            </mesh>
            <mesh position={[0, -0.2, 0.015]} rotation={[0.35, 0, 0]}>
              <circleGeometry args={[0.12, 16]} />
              <meshBasicMaterial color={index % 2 ? 0x75d9ff : 0xffd7a1} />
            </mesh>
          </group>
        ))}
        <StageSpotlight
          position={[-stageWidth * 0.3, trussHeight * 0.83, stageDepth * 1.4]}
          target={[-stageWidth * 0.18, 0.1, 0]}
          color={look === 'night' ? 0x80dcff : 0xffe1b0}
          intensity={look === 'night' ? 1250 : 720}
        />
        <StageSpotlight
          position={[stageWidth * 0.3, trussHeight * 0.83, stageDepth * 1.4]}
          target={[stageWidth * 0.18, 0.1, 0]}
          color={look === 'night' ? 0xff72c8 : 0xffe1b0}
          intensity={look === 'night' ? 1250 : 720}
        />
        {[-0.38, -0.13, 0.13, 0.38].map((offset) => (
          <group key={offset} position={[offset * stageWidth, trussHeight * 0.87, -stageDepth * 0.12]}>
            <mesh position={[0, -trussHeight * 0.27, stageDepth * 0.14]} rotation={[0.2, offset * 0.5, 0]}>
              <coneGeometry args={[span * 0.055, trussHeight * 0.55, 18, 1, true]} />
              <meshBasicMaterial color={look === 'day' ? 0xdacbff : (offset < 0 ? 0xf03ca9 : 0x70d8ff)} transparent opacity={look === 'night' ? 0.1 : 0.055} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.2, 10, 8]} />
              <meshBasicMaterial color={look === 'day' ? 0xffe4b8 : 0xff4ab7} />
            </mesh>
          </group>
        ))}
      </group>

      <WomenZone x={womenZone.x} z={womenZone.z} width={womenZone.width} depth={womenZone.depth} look={look} showSampleSeats={womenZone.showSampleSeats} section={womenSection} onSelect={onSelectSection} />
      {showPrisonPreview && (
        <>
          <PrisonSeatingSection
            name="Prison Front Seating"
            centerX={centerX}
            centerZ={prisonFrontZ}
            columns={12}
            rows={3}
            color={look === 'night' ? 0x4a7e98 : 0x466274}
            look={look}
          />
          <PrisonSeatingSection
            name="Prison Side Seating"
            centerX={prisonSideX}
            centerZ={prisonSideZ}
            columns={5}
            rows={6}
            color={look === 'night' ? 0xa27c42 : 0x827154}
            look={look}
          />
          <PrisonSeatingSection
            name="Prison I Seating"
            centerX={centerX}
            centerZ={prisonIZ}
            columns={12}
            rows={8}
            color={look === 'night' ? 0x866c94 : 0x72627b}
            look={look}
          />
        </>
      )}
      {activeZone === 'exclusive' && (
        <mesh position={[centerX + span * 0.32, 0.04, floorCenterZ]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[span * 0.22, span * 0.4]} />
          <meshBasicMaterial color={0xa858dc} transparent opacity={0.22} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Open-sided arena portals and side lighting towers */}
      {[-1, 1].map((side) => (
        <group key={side} position={[centerX + side * (hallWidth * 0.43), 0, floorCenterZ]}>
          <mesh position={[0, trussHeight * 0.36, 0]} castShadow>
            <boxGeometry args={[0.36, trussHeight * 0.72, 0.36]} />
            <meshStandardMaterial color={0x77848e} metalness={0.78} roughness={0.3} wireframe />
          </mesh>
          <mesh position={[0, trussHeight * 0.75, 0]}>
            <boxGeometry args={[0.55, 0.18, 0.55]} />
            <meshStandardMaterial color={0xe5dac8} emissive={0xe5dac8} emissiveIntensity={look === 'night' ? 0.45 : 0.08} />
          </mesh>
        </group>
      ))}
      <mesh position={[centerX, trussHeight * 1.02, floorCenterZ]}>
        <boxGeometry args={[hallWidth * 0.82, 0.18, hallDepth * 0.82]} />
        <meshStandardMaterial color={0x81909a} metalness={0.75} roughness={0.35} wireframe transparent opacity={0.36} />
      </mesh>
    </group>
  )
}

function CameraMotion({ destination, controlsRef, tourId, center, radius, onTourComplete, onDestinationComplete, onLookChange }) {
  const { camera } = useThree()
  const destinationRef = useRef(null)
  const tourStartRef = useRef(null)
  const completedTourRef = useRef(null)
  const lookSegmentRef = useRef(null)

  useEffect(() => {
    destinationRef.current = destination
    if (destination?.up) camera.up.set(...destination.up)
  }, [camera, destination])

  useFrame(({ clock }, delta) => {
    const controls = controlsRef.current
    if (!controls) return
    if (tourId != null) {
      if (tourStartRef.current == null || tourStartRef.current.id !== tourId) tourStartRef.current = { id: tourId, time: clock.elapsedTime }
      const elapsed = clock.elapsedTime - tourStartRef.current.time
      const progress = Math.min(elapsed / 60, 1)
      const segment = progress < 1 / 3 ? 0 : progress < 2 / 3 ? 1 : 2
      if (lookSegmentRef.current !== segment) {
        lookSegmentRef.current = segment
        onLookChange?.(['day', 'evening', 'night'][segment])
      }
      const angle = -Math.PI / 2 + progress * Math.PI * 2.2
      const altitude = radius * (0.35 + 0.48 * (0.5 + 0.5 * Math.sin(progress * Math.PI * 4)))
      const orbit = radius * (1.08 + 0.28 * Math.sin(progress * Math.PI * 2))
      camera.up.set(0, 1, 0)
      camera.position.set(center.x + Math.cos(angle) * orbit, altitude, center.z + Math.sin(angle) * orbit)
      controls.target.set(center.x, 0, center.z)
      controls.update()
      if (progress >= 1 && completedTourRef.current !== tourId) {
        completedTourRef.current = tourId
        onTourComplete?.()
      }
      return
    }
    tourStartRef.current = null
    lookSegmentRef.current = null
    const next = destinationRef.current
    if (!next) return
    const smoothing = 1 - Math.exp(-3.2 * delta)
    camera.position.lerp(new THREE.Vector3(...next.position), smoothing)
    camera.up.lerp(new THREE.Vector3(...(next.up || [0, 1, 0])), smoothing)
    controls.target.lerp(new THREE.Vector3(...next.target), smoothing)
    controls.update()
    if (camera.position.distanceTo(new THREE.Vector3(...next.position)) < 0.06) onDestinationComplete?.()
  })
  return null
}

export default function VenueViewer3D({ sections = [], seats = [], selectedId, selectedSectionId, onSelect, onSelectSection }) {
  const [hoveredSeat, setHoveredSeat] = useState(null)
  const [look, setLook] = useState('night')
  const [activeView, setActiveView] = useState('front')
  const [activeZone, setActiveZone] = useState('all')
  const [destination, setDestination] = useState(null)
  const [tourId, setTourId] = useState(null)
  const [recording, setRecording] = useState(false)
  const [recordError, setRecordError] = useState('')
  const controlsRef = useRef(null)
  const canvasRef = useRef(null)
  const recorderRef = useRef(null)
  const streamRef = useRef(null)
  const chunkRef = useRef([])
  const tourCounterRef = useRef(0)
  const showPrisonPreview = !sections.some((section) => ['PRISON_FRONT', 'PRISON_SIDE', 'PRISON_I'].includes(section.code))

  const bounds = useMemo(() => {
    const points = [
      ...seats.map((p) => ({ x: Number(p.x) || 0, z: Number(p.y ?? p.z) || 0 })),
      ...sections.flatMap((p) => {
        const x = Number(p.x) || 0
        const z = Number(p.y ?? p.z) || 0
        const w = Number(p.width) || 0
        const d = Number(p.height) || 0
        return [{ x: x - w / 2, z: z - d / 2 }, { x: x + w / 2, z: z + d / 2 }]
      }),
    ]
    const xs = points.map((p) => p.x)
    const zs = points.map((p) => p.z)
    const minX = Math.min(-10, ...xs)
    const maxX = Math.max(10, ...xs)
    const minZ = Math.min(-20, ...zs)
    const maxZ = Math.max(20, ...zs)
    const width = Math.max(24, maxX - minX)
    const depth = Math.max(24, maxZ - minZ)
    return { minX, maxX, minZ, maxZ, centerX: (minX + maxX) / 2, centerZ: (minZ + maxZ) / 2, span: Math.max(width, depth, 32) }
  }, [sections, seats])

  const seatBounds = useMemo(() => {
    const audienceSeats = seats.filter((seat) => seat.type === 'seat')
    if (!audienceSeats.length) return { minX: bounds.centerX - bounds.span * 0.2, maxX: bounds.centerX + bounds.span * 0.2, minZ: bounds.centerZ, maxZ: bounds.centerZ + bounds.span * 0.25 }
    const xs = audienceSeats.map((seat) => Number(seat.x) || 0)
    const zs = audienceSeats.map((seat) => Number(seat.y ?? seat.z) || 0)
    return { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) }
  }, [bounds, seats])
  const showAudienceBank = seats.filter((seat) => seat.type === 'seat').length < 40

  const sectionBounds = useMemo(() => {
    const boundsFromSections = sections.map((section) => {
      const x = Number(section.x) || 0
      const z = Number(section.y ?? section.z) || 0
      const width = Math.max(1, Number(section.width) || 4)
      const depth = Math.max(1, Number(section.height) || 4)
      return { minX: x - width / 2, maxX: x + width / 2, minZ: z - depth / 2, maxZ: z + depth / 2 }
    })
    if (!boundsFromSections.length) return { minX: bounds.minX, maxX: bounds.maxX, minZ: bounds.minZ, maxZ: bounds.maxZ }
    return {
      minX: Math.min(...boundsFromSections.map((item) => item.minX)),
      maxX: Math.max(...boundsFromSections.map((item) => item.maxX)),
      minZ: Math.min(...boundsFromSections.map((item) => item.minZ)),
      maxZ: Math.max(...boundsFromSections.map((item) => item.maxZ)),
    }
  }, [bounds, sections])

  const womenZone = useMemo(() => {
    const existingWomenSection = sections.find((section) => /women|\bher\b/i.test(`${section.name || ''} ${section.code || ''}`))
    const width = existingWomenSection ? Math.max(9, Number(existingWomenSection.width) || 12) : Math.max(9, Math.min(15, (seatBounds.maxX - seatBounds.minX) * 0.45))
    const depth = existingWomenSection ? Math.max(9, Number(existingWomenSection.height) || 12) : Math.max(9, Math.min(15, seatBounds.maxZ - seatBounds.minZ + 4))
    const hasLinkedSeats = existingWomenSection && seats.some((seat) => String(seat.section?._id ?? seat.section) === String(existingWomenSection._id ?? existingWomenSection.code))
    return {
      x: existingWomenSection ? Number(existingWomenSection.x) || 0 : sectionBounds.maxX + width / 2 + 3.5,
      z: existingWomenSection ? Number(existingWomenSection.y ?? existingWomenSection.z) || 0 : (sectionBounds.minZ + sectionBounds.maxZ) / 2,
      width,
      depth,
      showSampleSeats: !hasLinkedSeats,
    }
  }, [seatBounds, sectionBounds, sections, seats])

  const sceneCenter = useMemo(() => ({ x: bounds.centerX, z: bounds.centerZ }), [bounds.centerX, bounds.centerZ])
  const stageZ = bounds.minZ - bounds.span * 0.22
  const cameraDistance = bounds.span * 1.25
  const prisonSideWidth = 5 * 1.15 + 1
  const prisonSideDepth = 6 * 1.25 + 1
  const prisonSideX = sectionBounds.minX - prisonSideWidth / 2 - 3.5
  const prisonSideZ = (sectionBounds.minZ + sectionBounds.maxZ) / 2
  const prisonFrontDepth = 3 * 1.25 + 1
  const hasBookableAudienceSeats = seats.some((seat) => seat.type === 'seat')
  const prisonFrontZ = Math.min(
    stageZ + bounds.span * 0.075 + prisonFrontDepth / 2 + 1,
    sectionBounds.minZ - prisonFrontDepth / 2 - 1,
  )
  const prisonIWidth = 12 * 1.15 + 1
  const prisonIRows = 8
  const prisonIDepth = prisonIRows * 1.25 + 1
  const prisonIFrontZ = (hasBookableAudienceSeats ? seatBounds.maxZ : seatBounds.minZ) + 1
  const prisonIZ = prisonIFrontZ + prisonIDepth / 2
  const zoneTargets = useMemo(() => ({
    all: [sceneCenter.x, 0, sceneCenter.z],
    core: [sceneCenter.x, 0, stageZ],
    front: [sceneCenter.x, 0, (seatBounds.minZ + seatBounds.maxZ) / 2],
    family: [sceneCenter.x - bounds.span * 0.23, 0, sceneCenter.z + bounds.span * 0.1],
    exclusive: [sceneCenter.x + bounds.span * 0.23, 0, sceneCenter.z + bounds.span * 0.1],
    women: [womenZone.x, 0, womenZone.z],
  }), [bounds.span, sceneCenter, stageZ, seatBounds, womenZone])

  const stopRecording = useCallback(() => {
    const recorder = recorderRef.current
    if (recorder && recorder.state !== 'inactive') recorder.stop()
    setTourId(null)
  }, [])

  const completeTour = useCallback(() => {
    setTourId(null)
    const recorder = recorderRef.current
    if (recorder && recorder.state !== 'inactive') recorder.stop()
  }, [])

  const startTour = useCallback((capture = false) => {
    setRecordError('')
    if (capture) {
      const canvas = canvasRef.current
      if (!canvas?.captureStream || typeof window.MediaRecorder === 'undefined') {
        setRecordError('Video recording is unavailable in this browser. You can still play the cinematic tour.')
        return
      }
      try {
        const stream = canvas.captureStream(30)
        const preferredType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : 'video/webm'
        const recorder = new MediaRecorder(stream, { mimeType: preferredType })
        streamRef.current = stream
        recorderRef.current = recorder
        chunkRef.current = []
        recorder.ondataavailable = (event) => { if (event.data?.size) chunkRef.current.push(event.data) }
        recorder.onstop = () => {
          const blob = new Blob(chunkRef.current, { type: preferredType })
          if (blob.size) {
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = `encore-venue-flythrough-${new Date().toISOString().slice(0, 10)}.webm`
            link.click()
            URL.revokeObjectURL(url)
          }
          streamRef.current?.getTracks().forEach((track) => track.stop())
          streamRef.current = null
          recorderRef.current = null
          setRecording(false)
        }
        recorder.start(1000)
        setRecording(true)
      } catch {
        setRecordError('Could not start video recording. Try the cinematic tour instead.')
        return
      }
    }
    setDestination(null)
    setActiveView('drone')
    setTourId(++tourCounterRef.current)
  }, [])

  const moveCamera = useCallback((view, target = zoneTargets[activeZone] || zoneTargets.all) => {
    stopRecording()
    setRecordError('')
    setActiveView(view)
    const [x, , z] = target
    const d = cameraDistance
    const poses = {
      front: { position: [x, d * 0.62, z + d * 1.3], up: [0, 1, 0] },
      drone: { position: [x + d * 0.18, d * 1.7, z + d * 0.25], up: [0, 1, 0] },
      plan: { position: [x, d * 2.2, z + 0.01], up: [0, 0, -1] },
      side: { position: [x + d * 1.45, d * 0.52, z], up: [0, 1, 0] },
      audience: { position: [x, 2.1, z + d * 0.9], up: [0, 1, 0] },
    }
    const pose = poses[view] || poses.front
    setDestination({ ...pose, target: [x, 0, z] })
  }, [activeZone, cameraDistance, stopRecording, zoneTargets])

  const selectZone = useCallback((zone) => {
    setActiveZone(zone)
    const target = zoneTargets[zone] || zoneTargets.all
    const view = zone === 'women' ? 'side' : activeView
    moveCamera(view, target)
  }, [activeView, moveCamera, zoneTargets])

  const resetCamera = () => {
    setActiveZone('all')
    moveCamera('front', zoneTargets.all)
  }

  const handleRecordClick = () => {
    if (recording) stopRecording()
    else startTour(true)
  }

  const handleHover = useCallback((seat) => {
    setHoveredSeat(seat)
    document.body.style.cursor = seat ? 'pointer' : 'auto'
  }, [])
  const handleUnhover = useCallback(() => {
    setHoveredSeat(null)
    document.body.style.cursor = 'auto'
  }, [])

  const viewButtons = [
    { id: 'front', label: 'Front' },
    { id: 'drone', label: 'Drone' },
    { id: 'plan', label: 'Plan' },
    { id: 'side', label: 'Side' },
    { id: 'audience', label: 'Audience' },
  ]
  const zoneButtons = [
    { id: 'all', label: 'All', color: '#e5dac8' },
    { id: 'core', label: 'Prism Core', color: '#ffd84d' },
    { id: 'front', label: 'Prism Front', color: '#42d5ff' },
    { id: 'family', label: 'Prism Fam', color: '#ff963d' },
    { id: 'exclusive', label: 'Prism Exclusive', color: '#a858dc' },
    { id: 'women', label: 'Prism Her · Women', color: '#f03ca9' },
  ]

  return (
    <div className="relative h-full min-h-0 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#070b16]">
      <Canvas
        shadows="percentage"
        camera={{ position: [sceneCenter.x, cameraDistance * 0.62, sceneCenter.z + cameraDistance * 1.3], fov: 43 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => { canvasRef.current = gl.domElement }}
      >
        <color attach="background" args={[LOOKS[look].background]} />
        <fog attach="fog" args={[LOOKS[look].fog, bounds.span * (look === 'night' ? 1.9 : 1.15), bounds.span * (look === 'night' ? 6.5 : 4.2)]} />
        <ambientLight intensity={LOOKS[look].ambient} />
        <hemisphereLight position={[0, bounds.span, 0]} intensity={LOOKS[look].ambient * (look === 'night' ? 0.82 : 0.55)} groundColor={look === 'night' ? 0x465363 : 0x293440} skyColor={look === 'day' ? 0xe6f1f5 : 0xb1c2d7} />
        <directionalLight position={[sceneCenter.x - bounds.span, bounds.span * 1.8, sceneCenter.z + bounds.span]} intensity={LOOKS[look].key} castShadow shadow-mapSize-width={1536} shadow-mapSize-height={1536} />
        {(look !== 'day') && <pointLight position={[sceneCenter.x, bounds.span * 0.23, stageZ]} color={look === 'night' ? 0xed3da8 : 0xd585ff} intensity={look === 'night' ? 4.2 : 0.9} distance={bounds.span * 2.1} />}
        {look === 'night' && (
          <>
            <pointLight position={[sceneCenter.x, Math.max(8, bounds.span * 0.2), (seatBounds.minZ + seatBounds.maxZ) / 2]} color={0x82caff} intensity={32} distance={bounds.span * 1.1} decay={1.5} />
            <pointLight position={[prisonSideX, 7, prisonSideZ]} color={0xffc66e} intensity={22} distance={bounds.span * 0.65} decay={1.6} />
            <pointLight position={[sceneCenter.x, 7, prisonIZ]} color={0xbca0ff} intensity={24} distance={bounds.span * 0.75} decay={1.6} />
          </>
        )}
        {look === 'night' && <Stars radius={bounds.span * 3} depth={bounds.span * 2} count={850} factor={3} saturation={0.35} fade speed={0.3} />}

        <ConcertArchitecture
          centerX={sceneCenter.x}
          stageZ={stageZ}
          span={bounds.span}
          floorBounds={{
            minX: Math.min(bounds.minX, womenZone.x - womenZone.width / 2, prisonSideX - prisonSideWidth / 2, sceneCenter.x - prisonIWidth / 2),
            maxX: Math.max(bounds.maxX, womenZone.x + womenZone.width / 2, sceneCenter.x + prisonIWidth / 2),
            minZ: Math.min(bounds.minZ, prisonFrontZ - prisonFrontDepth / 2, prisonSideZ - prisonSideDepth / 2),
            maxZ: Math.max(bounds.maxZ, womenZone.z + womenZone.depth / 2, prisonSideZ + prisonSideDepth / 2, prisonIZ + prisonIDepth / 2),
          }}
          womenZone={womenZone}
          womenSection={sections.find((section) => /women|\bher\b/i.test(`${section.name || ''} ${section.code || ''}`))}
          onSelectSection={onSelectSection}
          seatBounds={seatBounds}
          showAudienceBank={showAudienceBank}
          look={look}
          activeZone={activeZone}
          prisonSideX={prisonSideX}
          prisonSideZ={prisonSideZ}
          prisonIZ={prisonIZ}
          prisonFrontZ={prisonFrontZ}
          showPrisonPreview={showPrisonPreview}
        />
        {sections.map((section) => {
          const sectionKey = String(section._id ?? section.code)
          const linkedSeatCount = seats.filter((seat) => String(seat.section?._id ?? seat.section) === sectionKey).length
          const isWomenSection = /women|\bher\b/i.test(`${section.name || ''} ${section.code || ''}`)
          const canShowSampleSeats = !isWomenSection
            && linkedSeatCount === 0
            && /seat|seating|family|fam|exclusive|vip|core|main/i.test(`${section.type || ''} ${section.name || ''} ${section.code || ''}`)
            && !/core|main/i.test(`${section.name || ''} ${section.code || ''}`)
          return isWomenSection ? null : (
            <SectionInstance
              key={section._id ?? section.code}
              section={section}
              selected={activeZone === 'exclusive' || selectedSectionId === sectionKey}
              showSampleSeats={canShowSampleSeats}
              look={look}
              onSelect={onSelectSection}
            />
          )
        })}
        {seats.map((seat) => (
          <SeatInstance
            key={seat._id}
            seat={seat}
            selectedId={selectedId}
            onSelect={onSelect}
            onHover={handleHover}
            onUnhover={handleUnhover}
            look={look}
          />
        ))}

        <OrbitControls
          ref={controlsRef}
          enableZoom
          minDistance={Math.max(5, cameraDistance * 0.22)}
          maxDistance={cameraDistance * 3.4}
          enablePan
          enableRotate
          target={[sceneCenter.x, 0, sceneCenter.z]}
          makeDefault
        />
        <CameraMotion
          destination={destination}
          controlsRef={controlsRef}
          tourId={tourId}
          center={sceneCenter}
          radius={cameraDistance * 1.25}
          onTourComplete={completeTour}
          onDestinationComplete={() => setDestination(null)}
          onLookChange={setLook}
        />
      </Canvas>

      <div className="absolute left-4 top-4 flex items-center gap-2">
        <button type="button" onClick={resetCamera} aria-label="Reset camera" title="Reset camera" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0b1520]/85 text-white shadow-lg backdrop-blur transition hover:bg-[#172638]">
          <RotateCcw className="h-4 w-4" />
        </button>
        <span className="hidden rounded-full border border-white/10 bg-[#0b1520]/80 px-3 py-2 text-xs text-white/75 backdrop-blur sm:inline-flex"><Camera className="mr-2 h-4 w-4" />Drag to orbit · scroll to zoom</span>
      </div>

      <div className="absolute right-4 top-4 flex flex-wrap justify-end gap-2 rounded-2xl border border-white/10 bg-[#0b1520]/80 px-3 py-2 text-[10px] font-medium text-white/75 shadow-lg backdrop-blur sm:text-xs">
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Available</span>
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-amber-500" />Pending</span>
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-red-500" />Occupied</span>
      </div>

      {hoveredSeat && (
        <div className="absolute left-1/2 top-16 -translate-x-1/2 rounded-xl border border-white/15 bg-[#0b1520]/90 px-4 py-2 text-xs text-white shadow-xl backdrop-blur">
          <span className="font-semibold">{hoveredSeat.code}</span><span className="mx-2 text-white/40">·</span><span className="capitalize text-white/65">{hoveredSeat.status}</span>
        </div>
      )}

      <div className="absolute inset-x-3 bottom-3 max-h-[58%] overflow-y-auto rounded-2xl border border-white/10 bg-[#100d1c]/90 p-3 text-white shadow-2xl backdrop-blur-xl sm:inset-x-5 sm:bottom-5 sm:max-h-none sm:px-5 sm:py-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="mr-1 w-10 text-[10px] font-semibold uppercase tracking-wider text-white/45">View</span>
          {viewButtons.map((button) => (
            <ControlButton key={button.id} active={activeView === button.id} onClick={() => moveCamera(button.id)}>{button.label}</ControlButton>
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
          <span className="mr-1 w-10 text-[10px] font-semibold uppercase tracking-wider text-white/45">Zone</span>
          {zoneButtons.map((button) => (
            <ControlButton key={button.id} active={activeZone === button.id} onClick={() => selectZone(button.id)}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: button.color }} />{button.label}
            </ControlButton>
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
          <span className="mr-1 w-10 text-[10px] font-semibold uppercase tracking-wider text-white/45">Film</span>
          <ControlButton active={tourId != null && !recording} onClick={() => tourId != null ? stopRecording() : startTour(false)}>
            {tourId != null && !recording ? <CircleStop className="h-3.5 w-3.5" /> : <Film className="h-3.5 w-3.5" />}
            {tourId != null && !recording ? 'Stop tour' : 'Play 60s show'}
          </ControlButton>
          <ControlButton active={recording} onClick={handleRecordClick}>
            {recording ? <CircleStop className="h-3.5 w-3.5" /> : <Video className="h-3.5 w-3.5" />}
            {recording ? 'Stop & download video' : 'Record flythrough'}
          </ControlButton>
          {recordError && <span role="status" className="text-[11px] text-amber-200">{recordError}</span>}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
          <span className="mr-1 w-10 text-[10px] font-semibold uppercase tracking-wider text-white/45">Look</span>
          <ControlButton active={look === 'night'} onClick={() => setLook('night')}><Moon className="h-3.5 w-3.5" />Night</ControlButton>
          <ControlButton active={look === 'evening'} onClick={() => setLook('evening')}><Sunset className="h-3.5 w-3.5" />Evening</ControlButton>
          <ControlButton active={look === 'day'} onClick={() => setLook('day')}><Sun className="h-3.5 w-3.5" />Day</ControlButton>
          {tourId != null && <span className="ml-auto inline-flex items-center gap-1.5 text-[10px] text-white/45"><Clapperboard className="h-3.5 w-3.5" />Cinematic tour in progress</span>}
        </div>
        <p className="mt-3 border-t border-white/10 pt-2.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/45 sm:text-[10px]">
          Women&apos;s seating · Prism Her is a dedicated visual zone. Only database-listed seats are bookable.
        </p>
      </div>
    </div>
  )
}

function ControlButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        'inline-flex min-h-9 items-center gap-2 rounded-xl border px-3 py-1.5 text-[11px] font-medium transition sm:text-xs',
        active
          ? 'border-[#f03ca9] bg-[#f03ca9]/10 text-[#ff78cd] shadow-[0_0_18px_rgba(240,60,169,0.12)]'
          : 'border-white/10 bg-white/[0.025] text-white/75 hover:border-white/25 hover:bg-white/[0.07] hover:text-white',
      )}
    >
      {children}
    </button>
  )
}
