/**
 * RamModel.jsx — Ultra-Detailed Gaming RAM Modules (Corsair Vengeance & G.Skill Style)
 *
 * Anatomically accurate features:
 * - Real RAM length 133mm along Y-axis matching DIMM socket
 * - Gold 288-pin DIMM contacts touching the socket plane at Z = 0
 * - Multi-zone acrylic ARGB lightbar along top ridge (Z = 0.19)
 * - CNC diamond-cut brushed aluminum heatspreader
 * - Synchronized exploded-view separation
 */
import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RGB_THEMES } from '../../data/pc3dConfig'
import { getBrushedMetalTexture } from '../../utils/pcTextures'
import PartLabel from './PartLabel.jsx'
import RealPart from './RealPart.jsx'
import { pickRealSpec } from '../../data/realModels.js'

function SingleRamModule({
  position,
  hasRgb = true,
  isWhite = false,
  rgbThemeKey = 'cyberpunk',
  index = 0
}) {
  const lightbarRef = useRef()
  const W = 0.032    // PCB thickness along X
  const H = 0.65     // Module length along slot Y (133mm)
  const D = 0.19     // Module height out of slot Z (38mm)

  const bodyColor = isWhite ? '#dde4ed' : '#121620'
  const accentColor = isWhite ? '#94a3b8' : '#252c3a'
  const theme = RGB_THEMES[rgbThemeKey] || RGB_THEMES.cyberpunk

  const brushedTexture = useMemo(() => getBrushedMetalTexture(isWhite), [isWhite])

  // Subtle lightbar color cycling
  useFrame(({ clock }) => {
    if (lightbarRef.current && hasRgb && theme.intensity > 0) {
      const t = clock.getElapsedTime() * 0.8 + index * 1.2
      lightbarRef.current.material.emissiveIntensity = theme.intensity * (0.8 + Math.sin(t) * 0.3)
    }
  })

  return (
    <group position={position}>
      {/* ── Green/Black PCB Board (centered along Y, extending in +Z) ── */}
      <mesh position={[0, 0, D / 2]}>
        <boxGeometry args={[W * 0.6, H, D]} />
        <meshStandardMaterial color="#0a1a12" metalness={0.2} roughness={0.7} />
      </mesh>

      {/* ── Aluminum Heatspreader with Brushed Texture (Front +X) ── */}
      <mesh position={[W * 0.35, 0, D / 2 + 0.01]}>
        <boxGeometry args={[W * 0.35, H * 0.96, D * 0.90]} />
        <meshStandardMaterial map={brushedTexture} metalness={0.92} roughness={0.15} />
      </mesh>

      {/* ── Aluminum Heatspreader with Brushed Texture (Back -X) ── */}
      <mesh position={[-W * 0.35, 0, D / 2 + 0.01]}>
        <boxGeometry args={[W * 0.35, H * 0.96, D * 0.90]} />
        <meshStandardMaterial map={brushedTexture} metalness={0.92} roughness={0.15} />
      </mesh>

      {/* ── CNC Diamond-Cut Accent Strips ── */}
      <mesh position={[W * 0.52, 0, D * 0.55]}>
        <boxGeometry args={[W * 0.08, H * 0.75, D * 0.5]} />
        <meshStandardMaterial color={accentColor} metalness={0.94} roughness={0.12} />
      </mesh>
      <mesh position={[-W * 0.52, 0, D * 0.55]}>
        <boxGeometry args={[W * 0.08, H * 0.75, D * 0.5]} />
        <meshStandardMaterial color={accentColor} metalness={0.94} roughness={0.12} />
      </mesh>

      {/* ── Gold 288-Pin DIMM Contact Edge (Bottom touching slot at Z = 0) ── */}
      <mesh position={[0, 0, 0.008]}>
        <boxGeometry args={[W * 0.8, H * 0.92, 0.016]} />
        <meshStandardMaterial color="#d4a00a" metalness={0.98} roughness={0.05} />
      </mesh>

      {/* ── Top ARGB Lightbar (At Z = D along length Y) ── */}
      <group position={[0, 0, D + 0.012]}>
        {/* Acrylic diffuser bar */}
        <mesh ref={lightbarRef}>
          <boxGeometry args={[W * 1.02, H * 0.94, 0.024]} />
          <meshStandardMaterial
            color={theme.primary}
            emissive={theme.primary}
            emissiveIntensity={hasRgb ? theme.intensity * 1.1 : 0}
            toneMapped={false}
            transparent
            opacity={0.88}
          />
        </mesh>
        {/* Top Aluminum Crown Bar */}
        <mesh position={[0, 0, 0.014]}>
          <boxGeometry args={[W * 1.06, H * 0.90, 0.006]} />
          <meshStandardMaterial color={isWhite ? '#cbd5e1' : '#2d3748'} metalness={0.96} roughness={0.08} />
        </mesh>
      </group>

      {/* ── Product Specification Label Sticker ── */}
      <group position={[W * 0.53, 0, D * 0.35]}>
        <mesh>
          <boxGeometry args={[0.002, H * 0.35, 0.045]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        <mesh position={[0.001, 0, 0]}>
          <boxGeometry args={[0.001, H * 0.28, 0.025]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
      </group>
    </group>
  )
}

export default function RamModel({
  data,
  rgbThemeKey = 'cyberpunk',
  slots = null,      // real board DIMM positions [[x,y],...] in board-local units
  onClick
}) {
  const [hovered, setHovered] = useState(false)
  const spec = pickRealSpec('ram', data)

  const hasRgb = data?.specs?.ledRgb ? data.specs.ledRgb !== 'Không LED' : true
  const isWhite = (data?.specs?.color || '').toLowerCase().includes('trắng')

  // Real board → use DIMM A2 + B2 (dual-channel). Procedural board → fixed demo slots.
  const positions = slots && slots.length >= 4
    ? [slots[1], slots[3]].map(([x, y]) => [x, y, 0.02])
    : [[0.24, 0.22, 0.02], [0.40, 0.22, 0.02]]

  return (
    <group
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => { e.stopPropagation(); onClick?.() }}
    >
      {positions.map((pos, index) =>
        spec ? (
          <group key={`ram-${index}`} position={pos}>
            <RealPart spec={spec} data={null} rgbThemeKey={rgbThemeKey} onClick={onClick}
              name={data?.name} labelPos={[0, 0.45, 0.2]} />
          </group>
        ) : (
          <SingleRamModule
            key={`ram-${index}`}
            position={pos}
            hasRgb={hasRgb}
            isWhite={isWhite}
            rgbThemeKey={rgbThemeKey}
            index={index}
          />
        )
      )}

      {hovered && !spec && data && (
        <PartLabel name={data.name || 'RAM DDR5'} price={data.price} position={[0.32, 0.65, 0.25]} />
      )}
    </group>
  )
}
