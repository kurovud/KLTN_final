/**
 * CpuModel.jsx — Ultra-Detailed CPU with Full Anatomical Features
 *
 * Features:
 * - Green PCB substrate with SMD capacitors around edges
 * - Nickel-plated copper IHS with laser-engraved texture
 * - Gold Pin-1 triangle alignment marker
 * - Thermal paste residue marks (subtle)
 * - Socket retention bracket outline
 * - Edge capacitor arrays (MLCCs)
 */
import { useMemo, useState } from 'react'
import { getCpuIhsTexture } from '../../utils/pcTextures'
import PartLabel from './PartLabel.jsx'
import RealPart from './RealPart.jsx'
import { pickRealSpec } from '../../data/realModels.js'

export default function CpuModel({ data, onClick }) {
  const [hovered, setHovered] = useState(false)

  const brand = data?.brand || 'AMD'
  const model = data?.model || data?.name || 'Ryzen'

  const size = 0.26
  const thick = 0.018

  const ihsTexture = useMemo(() => getCpuIhsTexture(brand, model), [brand, model])
  const spec = pickRealSpec('cpu', data)

  if (spec) {
    return <RealPart spec={spec} data={data} onClick={onClick} labelPos={[0, 0.3, 0.2]} />
  }

  return (
    <group
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => { e.stopPropagation(); onClick?.() }}
    >
      {/* ── Green Substrate PCB ────────────────────────────────── */}
      <mesh>
        <boxGeometry args={[size * 1.08, size * 1.08, 0.008]} />
        <meshStandardMaterial color="#0d2818" metalness={0.18} roughness={0.72} />
      </mesh>

      {/* ── SMD Capacitors Array (Top Edge) ────────────────────── */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={`smd-t-${i}`} position={[-size * 0.40 + i * 0.022, size * 0.48, 0.005]}>
          <boxGeometry args={[0.010, 0.008, 0.006]} />
          <meshStandardMaterial color="#8a7540" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      {/* ── SMD Capacitors Array (Bottom Edge) ────────────────── */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={`smd-b-${i}`} position={[-size * 0.40 + i * 0.022, -size * 0.48, 0.005]}>
          <boxGeometry args={[0.010, 0.008, 0.006]} />
          <meshStandardMaterial color="#8a7540" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      {/* ── SMD Capacitors Array (Left Edge) ──────────────────── */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={`smd-l-${i}`} position={[-size * 0.48, -size * 0.35 + i * 0.024, 0.005]}>
          <boxGeometry args={[0.008, 0.010, 0.006]} />
          <meshStandardMaterial color="#6a5830" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      {/* ── SMD Capacitors Array (Right Edge) ─────────────────── */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={`smd-r-${i}`} position={[size * 0.48, -size * 0.35 + i * 0.024, 0.005]}>
          <boxGeometry args={[0.008, 0.010, 0.006]} />
          <meshStandardMaterial color="#6a5830" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      {/* ── Nickel-Plated Copper IHS Lid ──────────────────────── */}
      <mesh position={[0, 0, thick / 2 + 0.004]}>
        <boxGeometry args={[size, size, thick]} />
        <meshStandardMaterial
          map={ihsTexture}
          metalness={0.90}
          roughness={0.18}
        />
      </mesh>

      {/* ── IHS Edge Bevel ────────────────────────────────────── */}
      <mesh position={[0, 0, thick + 0.005]}>
        <boxGeometry args={[size * 0.96, size * 0.96, 0.002]} />
        <meshStandardMaterial color="#c0c8d4" metalness={0.92} roughness={0.12} />
      </mesh>

      {/* ── Thermal Paste Residue (subtle center mark) ────────── */}
      <mesh position={[0, 0, thick + 0.006]}>
        <boxGeometry args={[size * 0.35, size * 0.35, 0.001]} />
        <meshStandardMaterial color="#9aa5b8" metalness={0.5} roughness={0.6} transparent opacity={0.3} />
      </mesh>

      {/* ── Gold Pin-1 Triangle Marker ────────────────────────── */}
      <mesh position={[-size * 0.44, -size * 0.44, thick + 0.005]}>
        <boxGeometry args={[0.018, 0.018, 0.001]} />
        <meshStandardMaterial color="#f5b80a" metalness={0.98} roughness={0.06} />
      </mesh>

      {hovered && data && (
        <PartLabel
          name={data.name || 'CPU'}
          price={data.price}
          position={[0, 0.25, 0.2]}
        />
      )}
    </group>
  )
}
