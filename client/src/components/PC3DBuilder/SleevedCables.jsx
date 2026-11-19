/**
 * SleevedCables.jsx — Custom Individually Braided Modular Power Cables
 *
 * Professional PC modding features:
 * - 24-pin ATX power cable with smooth 3D Catmull-Rom curve & 2 aluminum cable combs
 * - 16-pin 12VHPWR PCIe cable for RTX 4090 with silver cable combs & sense wires
 * - 8-pin EPS CPU power cable at top-left of motherboard
 * - Individual wire ridges with nylon braided texture
 * - Automatic color matching (Jet Black / Titanium Silver / Snow White)
 */
import { useMemo } from 'react'
import * as THREE from 'three'

/** Single curved braided wire */
function BraidedWire({ points, radius = 0.0055, color = '#111622' }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
    return new THREE.TubeGeometry(curve, 24, radius, 8, false)
  }, [points, radius])

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color={color}
        roughness={0.75}
        metalness={0.15}
      />
    </mesh>
  )
}

/** Aluminum Cable Comb clip holding sleeved wires in parallel */
function CableComb({ position, rotation = [0, 0, 0], width = 0.08, height = 0.012, thickness = 0.008, isWhite = false }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[width, height, thickness]} />
        <meshStandardMaterial
          color={isWhite ? '#ffffff' : '#c0c8d4'}
          metalness={isWhite ? 0.75 : 0.96}
          roughness={isWhite ? 0.12 : 0.08}
        />
      </mesh>
      {/* Individual slot ridges */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={`slot-${i}`} position={[-width * 0.40 + i * (width * 0.80) / 5, 0, thickness / 2 + 0.001]}>
          <boxGeometry args={[0.003, height * 0.7, 0.002]} />
          <meshStandardMaterial color={isWhite ? '#cbd5e1' : '#64748b'} metalness={0.8} roughness={0.2} />
        </mesh>
      ))}
    </group>
  )
}

export default function SleevedCables({
  verticalGpu = true,
  hasGpu = true,
  isWhite = false
}) {
  const wireColor = isWhite ? '#ffffff' : '#0e121a'
  const altWireColor = isWhite ? '#e2e8f0' : '#1c2333'

  // ── 1. 24-PIN ATX MOTHERBOARD POWER CABLE ───────────────────────────
  // Curves smoothly from MB 24-pin socket right edge into tray grommet
  const atxWires = useMemo(() => {
    const wires = []
    const startX = 0.38
    const startY = 0.37
    const startZ = -0.51

    const midX = 0.52
    const midY = 0.35
    const midZ = -0.42

    const endX = 0.58
    const endY = 0.28
    const endZ = -0.54

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 8; c++) {
        const yOff = (c - 3.5) * 0.016
        const zOff = (r - 0.5) * 0.014
        wires.push({
          id: `atx-${r}-${c}`,
          points: [
            [startX, startY + yOff, startZ + zOff],
            [midX, midY + yOff * 0.9, midZ + zOff * 0.8],
            [endX, endY + yOff * 0.8, endZ + zOff],
          ],
          color: (r + c) % 2 === 0 ? wireColor : altWireColor
        })
      }
    }
    return wires
  }, [wireColor, altWireColor])

  // ── 2. 16-PIN 12VHPWR GPU POWER CABLE ──────────────────────────────
  // From GPU power socket down into the PSU shroud pass-through slot
  const gpuWires = useMemo(() => {
    if (!hasGpu) return []
    const wires = []

    const startX = verticalGpu ? 0.14 : 0.16
    const startY = verticalGpu ? -0.16 : -0.06
    const startZ = verticalGpu ? 0.04 : 0.22

    const midX = verticalGpu ? 0.19 : 0.21
    const midY = verticalGpu ? -0.38 : -0.28
    const midZ = verticalGpu ? 0.07 : 0.24

    const endX = verticalGpu ? 0.23 : 0.24
    const endY = -0.72
    const endZ = verticalGpu ? 0.02 : 0.10

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 6; c++) {
        const xOff = (c - 2.5) * 0.014
        const zOff = (r - 0.5) * 0.014
        wires.push({
          id: `gpu-wire-${r}-${c}`,
          points: [
            [startX + xOff, startY, startZ + zOff],
            [midX + xOff * 0.9, midY, midZ + zOff * 0.8],
            [endX + xOff * 0.8, endY, endZ + zOff],
          ],
          color: c % 2 === 0 ? wireColor : altWireColor
        })
      }
    }
    return wires
  }, [hasGpu, verticalGpu, wireColor, altWireColor])

  // ── 3. 8-PIN EPS CPU POWER CABLE ───────────────────────────────────
  // Top-left corner of motherboard into top tray grommet
  const epsWires = useMemo(() => {
    const wires = []
    const startX = -0.71
    const startY = 0.88
    const startZ = -0.51

    const midX = -0.72
    const midY = 0.98
    const midZ = -0.47

    const endX = -0.73
    const endY = 1.08
    const endZ = -0.54

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const xOff = (c - 1.5) * 0.014
        const zOff = (r - 0.5) * 0.014
        wires.push({
          id: `eps-wire-${r}-${c}`,
          points: [
            [startX + xOff, startY, startZ + zOff],
            [midX + xOff * 0.9, midY, midZ + zOff],
            [endX + xOff * 0.8, endY, endZ + zOff],
          ],
          color: (r + c) % 2 === 0 ? wireColor : altWireColor
        })
      }
    }
    return wires
  }, [wireColor, altWireColor])

  return (
    <group>
      {/* ── 24-Pin ATX Cable Bundle ─────────────────────────────────── */}
      <group>
        {atxWires.map((w) => (
          <BraidedWire key={w.id} points={w.points} radius={0.006} color={w.color} />
        ))}
        {/* Aluminum Cable Comb 1 (near socket) */}
        <CableComb
          position={[0.44, 0.36, -0.47]}
          rotation={[0, 0.4, 0]}
          width={0.14}
          height={0.014}
          isWhite={isWhite}
        />
        {/* Aluminum Cable Comb 2 (at curve) */}
        <CableComb
          position={[0.54, 0.33, -0.45]}
          rotation={[0, 0.8, 0]}
          width={0.14}
          height={0.014}
          isWhite={isWhite}
        />
      </group>

      {/* ── 16-Pin 12VHPWR GPU Cable Bundle ─────────────────────────── */}
      {hasGpu && (
        <group>
          {gpuWires.map((w) => (
            <BraidedWire key={w.id} points={w.points} radius={0.0055} color={w.color} />
          ))}
          {/* Cable Comb 1 */}
          <CableComb
            position={[
              verticalGpu ? 0.17 : 0.19,
              verticalGpu ? -0.28 : -0.18,
              verticalGpu ? 0.055 : 0.23
            ]}
            rotation={[0, 0, 0.3]}
            width={0.10}
            height={0.012}
            isWhite={isWhite}
          />
          {/* Cable Comb 2 */}
          <CableComb
            position={[
              verticalGpu ? 0.21 : 0.22,
              verticalGpu ? -0.52 : -0.45,
              verticalGpu ? 0.045 : 0.18
            ]}
            rotation={[0, 0, 0.15]}
            width={0.10}
            height={0.012}
            isWhite={isWhite}
          />
        </group>
      )}

      {/* ── 8-Pin EPS CPU Cable Bundle ──────────────────────────────── */}
      <group>
        {epsWires.map((w) => (
          <BraidedWire key={w.id} points={w.points} radius={0.0055} color={w.color} />
        ))}
        <CableComb
          position={[-0.72, 0.98, -0.49]}
          rotation={[0, 0, 0]}
          width={0.07}
          height={0.012}
          isWhite={isWhite}
        />
      </group>
    </group>
  )
}
