/**
 * StorageModel.jsx — Ultra-Detailed M.2 NVMe SSD
 *
 * Anatomically accurate features:
 * - M.2 2280 PCB with visible traces
 * - Gold M-key edge connector with individual contacts
 * - 4x NAND flash packages with text markings
 * - Controller chip with heatspreader
 * - Thermal pad covering chips
 * - Brand label sticker (metallic)
 * - Silver standoff mounting screw
 * - PCB traces on board surface
 */
import { useMemo, useState } from 'react'
import { getSsdTexture } from '../../utils/pcTextures'
import PartLabel from './PartLabel.jsx'
import RealPart from './RealPart.jsx'
import { pickRealSpec } from '../../data/realModels.js'

export default function StorageModel({ data, onClick }) {
  const [hovered, setHovered] = useState(false)

  const L = 0.46  // Length X
  const H = 0.11  // Width Y
  const T = 0.010 // PCB thickness

  const ssdLabelTexture = useMemo(() => getSsdTexture(), [])
  const spec = pickRealSpec('storage', data)

  if (spec) {
    return <RealPart spec={spec} data={data} onClick={onClick} labelPos={[0, 0.3, 0.3]} />
  }

  return (
    <group
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => { e.stopPropagation(); onClick?.() }}
    >
      {/* ── 1. M.2 PCB Board ──────────────────────────────────── */}
      <mesh>
        <boxGeometry args={[L, H, T]} />
        <meshStandardMaterial color="#0a1812" metalness={0.18} roughness={0.72} />
      </mesh>

      {/* ── PCB Traces (subtle gold lines) ────────────────────── */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={`trace-${i}`} position={[-L * 0.15 + i * 0.04, 0, T / 2 + 0.001]}>
          <boxGeometry args={[0.002, H * 0.7, 0.001]} />
          <meshStandardMaterial color="#705a2a" metalness={0.6} roughness={0.4} transparent opacity={0.5} />
        </mesh>
      ))}

      {/* ── 2. Gold M-Key Edge Connector ──────────────────────── */}
      <mesh position={[L / 2 - 0.018, 0, 0]}>
        <boxGeometry args={[0.035, H * 0.88, T + 0.002]} />
        <meshStandardMaterial color="#d4a00a" metalness={0.96} roughness={0.06} />
      </mesh>
      {/* Individual contact fingers */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={`mkey-${i}`} position={[L / 2 - 0.018, -H * 0.35 + i * H * 0.07, T / 2 + 0.002]}>
          <boxGeometry args={[0.032, 0.004, 0.001]} />
          <meshStandardMaterial color="#c49508" metalness={0.98} roughness={0.04} />
        </mesh>
      ))}

      {/* ── 3. NAND Flash Chips (4x black packages) ──────────── */}
      {[-0.14, -0.04, 0.06, 0.16].map((x, i) => (
        <group key={`nand-${i}`} position={[x, 0, T / 2 + 0.007]}>
          <mesh>
            <boxGeometry args={[0.075, H * 0.72, 0.010]} />
            <meshStandardMaterial color="#121620" metalness={0.45} roughness={0.42} />
          </mesh>
          {/* Chip markings (text line) */}
          <mesh position={[0, 0.015, 0.006]}>
            <boxGeometry args={[0.055, 0.005, 0.001]} />
            <meshStandardMaterial color="#3d4860" metalness={0.3} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.010, 0.006]}>
            <boxGeometry args={[0.045, 0.004, 0.001]} />
            <meshStandardMaterial color="#3d4860" metalness={0.3} roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* ── 4. Controller Chip with Mini Heatspreader ─────────── */}
      <group position={[L * 0.28, 0, T / 2 + 0.005]}>
        <mesh>
          <boxGeometry args={[0.065, 0.065, 0.008]} />
          <meshStandardMaterial color="#2a3142" metalness={0.82} roughness={0.18} />
        </mesh>
        {/* Heatspreader thermal interface */}
        <mesh position={[0, 0, 0.005]}>
          <boxGeometry args={[0.058, 0.058, 0.002]} />
          <meshStandardMaterial color="#5a6878" metalness={0.88} roughness={0.15} />
        </mesh>
      </group>

      {/* ── 5. Thermal Pad (translucent copper/blue) ───────────── */}
      <mesh position={[-0.02, 0, T / 2 + 0.014]}>
        <boxGeometry args={[L * 0.62, H * 0.58, 0.002]} />
        <meshStandardMaterial color="#64748b" transparent opacity={0.3} roughness={0.8} />
      </mesh>

      {/* ── 6. Ultra-Crisp High-Speed SSD Label Sticker ─────────── */}
      <mesh position={[-0.04, 0, T / 2 + 0.016]}>
        <boxGeometry args={[L * 0.62, H * 0.72, 0.001]} />
        <meshStandardMaterial map={ssdLabelTexture} metalness={0.82} roughness={0.22} />
      </mesh>

      {/* ── 7. Standoff Mounting Screw ────────────────────────── */}
      <group position={[-L / 2 + 0.014, 0, T / 2 + 0.004]}>
        <mesh>
          <cylinderGeometry args={[0.022, 0.022, 0.008, 12]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#bcc6d2" metalness={0.96} roughness={0.06} />
        </mesh>
        {/* Philips screw head */}
        <mesh position={[0, 0, 0.005]}>
          <cylinderGeometry args={[0.010, 0.010, 0.004, 6]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#8a95a8" metalness={0.98} roughness={0.04} />
        </mesh>
        {/* Cross slot */}
        <mesh position={[0, 0, 0.008]}>
          <boxGeometry args={[0.012, 0.002, 0.001]} />
          <meshStandardMaterial color="#5a6878" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.008]}>
          <boxGeometry args={[0.002, 0.012, 0.001]} />
          <meshStandardMaterial color="#5a6878" roughness={0.5} />
        </mesh>
      </group>

      {hovered && data && (
        <PartLabel
          name={data.name || 'Ổ cứng SSD'}
          price={data.price}
          position={[0, 0.25, 0.15]}
        />
      )}
    </group>
  )
}
