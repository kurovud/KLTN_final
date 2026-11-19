/**
 * MainboardModel.jsx — Ultra-Detailed Motherboard with Full Connectors
 *
 * Anatomically accurate features:
 * - High-res procedural PCB texture with copper traces
 * - I/O Shield armor with actual port shapes (USB, HDMI, DP, LAN, Audio stack)
 * - 24-pin ATX power connector with pin detail
 * - 8-pin EPS CPU power connector
 * - SATA ports (6x) along right edge
 * - Front panel header pins
 * - Debug LED display (2-digit)
 * - CMOS battery (CR2032 silver disc)
 * - VRM heatsinks with CNC fin ridges
 * - Chipset heatsink with ROG emblem
 * - CPU socket with retention bracket
 * - 4x DIMM slots with latch clips
 * - Steel-armored PCIe x16 slot
 * - M.2 heatsink armor shield
 * - Isolated audio section with gold capacitors
 */
import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { MB_DIMS } from '../../data/pc3dConfig'
import { getMotherboardTexture, getMotherboardBumpMap } from '../../utils/pcTextures'
import PartLabel from './PartLabel.jsx'
import RealPart from './RealPart.jsx'
import { pickRealSpec } from '../../data/realModels.js'

export default function MainboardModel({
  data,
  rgbThemeKey = 'cyberpunk',
  onClick,
  children
}) {
  const [hovered, setHovered] = useState(false)
  const realSpec = pickRealSpec('motherboard', data)

  const formFactor = data?.specs?.formFactor || 'ATX'
  const dims = MB_DIMS[formFactor] || MB_DIMS.default
  const ramSlots = data?.specs?.ramSlots || 4

  const W = dims.w
  const H = dims.h
  const boardT = 0.018

  const name = (data?.name || '').toLowerCase()
  const isWhite = (name.includes('white') || name.includes('trắng') || name.includes('formula') || name.includes('b850-a') || name.includes('ice') || name.includes('snow')) &&
                  !(name.includes('black') || name.includes('đen'))

  const pcbMap = useMemo(() => getMotherboardTexture(), [])
  const pcbBumpMap = useMemo(() => getMotherboardBumpMap(), [])

  return (
    <group
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => { e.stopPropagation(); onClick?.() }}
    >
      {realSpec ? (
        <RealPart
          spec={realSpec}
          data={data}
          rgbThemeKey={rgbThemeKey}
          onClick={onClick}
          labelPos={[0, 0.2, 0.4]}
        />
      ) : (
        <group>
          {/* ── 1. Main PCB Board with Raised 3D Traces (Bump Map) ─────── */}
          <mesh position={[0, 0, boardT / 2]}>
            <boxGeometry args={[W, H, boardT]} />
            <meshStandardMaterial
              map={pcbMap}
              bumpMap={pcbBumpMap}

          bumpScale={0.06}
          color={isWhite ? '#ffffff' : '#ffffff'}
          metalness={0.28}
          roughness={0.55}
        />
      </mesh>

      {/* ── All-White Armor Shield Plate (ROG Formula / B850-A White Edition) ── */}
      {isWhite && (
        <group position={[0, -0.15, boardT + 0.005]}>
          <mesh>
            <boxGeometry args={[W * 0.92, H * 0.65, 0.004]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.88} roughness={0.15} />
          </mesh>
          {/* Beveled silver diagonal accent stripe */}
          <mesh position={[0.10, -0.05, 0.003]} rotation={[0, 0, -0.45]}>
            <boxGeometry args={[0.015, 0.85, 0.002]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.98} roughness={0.05} />
          </mesh>
        </group>
      )}

      {/* ── Audio Isolation RGB Line (PCB Trace Cutout) ───────────── */}
      <mesh position={[-W / 2 + 0.16, -H / 2 + 0.32, boardT + 0.001]}>
        <boxGeometry args={[0.008, 0.48, 0.002]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.8} toneMapped={false} />
      </mesh>

      {/* ── 2. I/O Shield Armor with Port Details ────────────────── */}
      <group position={[-W / 2 + 0.11, H / 2 - 0.34, boardT + 0.11]}>
        {/* Armor cover */}
        <mesh>
          <boxGeometry args={[0.20, 0.62, 0.20]} />
          <meshStandardMaterial color={isWhite ? '#f8fafc' : '#141923'} metalness={isWhite ? 0.92 : 0.88} roughness={isWhite ? 0.12 : 0.16} />
        </mesh>
        {/* Mirror Acrylic Logo Plate */}
        <mesh position={[0.101, 0, 0]}>
          <boxGeometry args={[0.004, 0.48, 0.14]} />
          <meshStandardMaterial color={isWhite ? '#ffffff' : '#080b12'} metalness={0.98} roughness={0.03} />
        </mesh>
        {/* RGB accent stripe */}
        <mesh position={[0.103, 0, 0]}>
          <boxGeometry args={[0.004, 0.52, 0.018]} />
          <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>

        {/* I/O Ports on rear face (-X) */}
        <group position={[-0.102, 0, 0]}>
          {/* USB 2.0 ports (2x stacked) */}
          <mesh position={[0, 0.22, -0.04]}>
            <boxGeometry args={[0.008, 0.06, 0.038]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.22, 0.02]}>
            <boxGeometry args={[0.008, 0.06, 0.038]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
          </mesh>
          {/* USB 3.2 ports (2x blue) */}
          <mesh position={[0, 0.12, -0.04]}>
            <boxGeometry args={[0.008, 0.06, 0.038]} />
            <meshStandardMaterial color="#1565c0" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.12, 0.02]}>
            <boxGeometry args={[0.008, 0.06, 0.038]} />
            <meshStandardMaterial color="#1565c0" roughness={0.5} />
          </mesh>
          {/* HDMI port */}
          <mesh position={[0, 0.02, -0.04]}>
            <boxGeometry args={[0.008, 0.035, 0.055]} />
            <meshStandardMaterial color="#0f172a" roughness={0.7} />
          </mesh>
          {/* DisplayPort */}
          <mesh position={[0, 0.02, 0.03]}>
            <boxGeometry args={[0.008, 0.035, 0.048]} />
            <meshStandardMaterial color="#0f172a" roughness={0.7} />
          </mesh>
          {/* RJ45 LAN port (taller) */}
          <mesh position={[0, -0.08, -0.02]}>
            <boxGeometry args={[0.008, 0.065, 0.06]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* LAN LED indicators */}
          <mesh position={[0, -0.055, -0.04]}>
            <boxGeometry args={[0.005, 0.008, 0.008]} />
            <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={2.0} toneMapped={false} />
          </mesh>
          <mesh position={[0, -0.055, 0.0]}>
            <boxGeometry args={[0.005, 0.008, 0.008]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={2.0} toneMapped={false} />
          </mesh>
          {/* Audio stack (3x 3.5mm jacks) */}
          {[-0.18, -0.22, -0.26].map((y, i) => (
            <mesh key={`audio-${i}`} position={[0, y, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.008, 12]} rotation={[0, 0, Math.PI / 2]} />
              <meshStandardMaterial color={['#15803d', '#1565c0', '#dc2626'][i]} metalness={0.4} roughness={0.5} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ── 3. VRM Heatsinks with Interconnecting Heatpipe ───────── */}
      {/* Top VRM heatsink */}
      <group position={[-0.06, H / 2 - 0.09, boardT + 0.07]}>
        <mesh>
          <boxGeometry args={[0.62, 0.14, 0.13]} />
          <meshStandardMaterial color={isWhite ? '#f1f5f9' : '#18202c'} metalness={isWhite ? 0.92 : 0.88} roughness={isWhite ? 0.12 : 0.16} />
        </mesh>
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={`tfin-${i}`} position={[-0.26 + i * 0.065, 0, 0.07]}>
            <boxGeometry args={[0.018, 0.12, 0.02]} />
            <meshStandardMaterial color={isWhite ? '#cbd5e1' : '#384458'} metalness={0.94} roughness={0.10} />
          </mesh>
        ))}
      </group>

      {/* Left VRM heatsink */}
      <group position={[-0.36, 0.22, boardT + 0.07]}>
        <mesh>
          <boxGeometry args={[0.14, 0.42, 0.13]} />
          <meshStandardMaterial color={isWhite ? '#f1f5f9' : '#18202c'} metalness={isWhite ? 0.92 : 0.88} roughness={isWhite ? 0.12 : 0.16} />
        </mesh>
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh key={`lfin-${i}`} position={[0.072, -0.16 + i * 0.08, 0]}>
            <boxGeometry args={[0.02, 0.018, 0.12]} />
            <meshStandardMaterial color={isWhite ? '#cbd5e1' : '#384458'} metalness={0.94} roughness={0.10} />
          </mesh>
        ))}
      </group>

      {/* ── VRM 8mm Nickel-Plated Copper Heatpipe (L-Shape Connection) */}
      <group position={[-0.28, 0.48, boardT + 0.11]}>
        {/* Horizontal segment */}
        <mesh position={[0.10, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.012, 0.012, 0.24, 12]} />
          <meshStandardMaterial color="#d4860a" metalness={0.96} roughness={0.08} />
        </mesh>
        {/* Elbow corner */}
        <mesh position={[-0.02, -0.02, 0]}>
          <sphereGeometry args={[0.014, 10, 10]} />
          <meshStandardMaterial color="#d4860a" metalness={0.96} roughness={0.08} />
        </mesh>
        {/* Vertical segment */}
        <mesh position={[-0.02, -0.12, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.20, 12]} />
          <meshStandardMaterial color="#d4860a" metalness={0.96} roughness={0.08} />
        </mesh>
      </group>

      {/* ── 4. Solid Polymer Capacitors with Two-Tone Markings ───── */}
      {Array.from({ length: 8 }).map((_, i) => (
        <group key={`ct-${i}`} position={[-0.26 + i * 0.058, 0.43, boardT + 0.022]}>
          {/* Black/Gunmetal Can */}
          <mesh position={[0, 0.038, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.035, 14]} />
            <meshStandardMaterial color="#1a202c" metalness={0.90} roughness={0.15} />
          </mesh>
          {/* Metallic Top Cap with Colored Rating Stripe */}
          <mesh position={[0, 0.038, 0.018]}>
            <circleGeometry args={[0.015, 14]} />
            <meshStandardMaterial color="#3b82f6" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Choke */}
          <mesh>
            <boxGeometry args={[0.042, 0.042, 0.032]} />
            <meshStandardMaterial color="#0c121a" metalness={0.6} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <group key={`cl-${i}`} position={[-0.24, 0.04 + i * 0.06, boardT + 0.022]}>
          <mesh position={[-0.038, 0, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.035, 14]} />
            <meshStandardMaterial color="#1a202c" metalness={0.90} roughness={0.15} />
          </mesh>
          <mesh position={[-0.038, 0, 0.018]}>
            <circleGeometry args={[0.015, 14]} />
            <meshStandardMaterial color="#3b82f6" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.042, 0.042, 0.032]} />
            <meshStandardMaterial color="#0c121a" metalness={0.6} roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* ── 5. CPU Socket Assembly ───────────────────────────────── */}
      <group position={[-0.15, 0.22, boardT + 0.008]}>
        <mesh position={[0, 0, 0.006]}>
          <boxGeometry args={[0.32, 0.32, 0.012]} />
          <meshStandardMaterial color="#8a95a8" metalness={0.90} roughness={0.15} />
        </mesh>
        {/* Socket pin grid (dark center) */}
        <mesh position={[0, 0, 0.013]}>
          <boxGeometry args={[0.26, 0.26, 0.003]} />
          <meshStandardMaterial color="#0a0e14" roughness={0.8} />
        </mesh>
        {/* Load lever */}
        <mesh position={[0.17, 0, 0.012]}>
          <cylinderGeometry args={[0.008, 0.008, 0.34, 8]} />
          <meshStandardMaterial color="#dde4ed" metalness={0.98} roughness={0.06} />
        </mesh>
        {/* Retention frame */}
        <mesh position={[0, 0, 0.016]}>
          <boxGeometry args={[0.34, 0.02, 0.005]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0, 0.016]}>
          <boxGeometry args={[0.02, 0.34, 0.005]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.15} />
        </mesh>
      </group>

      {/* ── 6. DIMM RAM Slots ────────────────────────────────────── */}
      {Array.from({ length: ramSlots }).map((_, i) => {
        const x = 0.16 + i * 0.075
        return (
          <group key={`dimm-${i}`} position={[x, 0.22, boardT + 0.012]}>
            <mesh>
              <boxGeometry args={[0.032, 0.62, 0.022]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#161a22' : '#1e2430'} metalness={0.4} roughness={0.5} />
            </mesh>
            {/* Latch clips */}
            {[0.32, -0.32].map((y, k) => (
              <mesh key={k} position={[0, y, 0.008]}>
                <boxGeometry args={[0.038, 0.028, 0.018]} />
                <meshStandardMaterial color="#8a95a8" metalness={0.82} roughness={0.18} />
              </mesh>
            ))}
          </group>
        )
      })}

      {/* ── 7. 24-Pin ATX Power Connector ────────────────────────── */}
      <group position={[W / 2 - 0.10, 0.15, boardT + 0.03]}>
        <mesh>
          <boxGeometry args={[0.14, 0.27, 0.05]} />
          <meshStandardMaterial color="#f0f4f8" metalness={0.35} roughness={0.55} />
        </mesh>
        {/* Pin rows (2x12) */}
        {Array.from({ length: 12 }).map((_, i) => (
          <group key={`atx-pin-${i}`}>
            <mesh position={[-0.025, -0.11 + i * 0.02, 0.018]}>
              <boxGeometry args={[0.008, 0.012, 0.008]} />
              <meshStandardMaterial color="#d4a00a" metalness={0.98} roughness={0.05} />
            </mesh>
            <mesh position={[0.025, -0.11 + i * 0.02, 0.018]}>
              <boxGeometry args={[0.008, 0.012, 0.008]} />
              <meshStandardMaterial color="#d4a00a" metalness={0.98} roughness={0.05} />
            </mesh>
          </group>
        ))}
        {/* Latch */}
        <mesh position={[-0.072, 0, 0.01]}>
          <boxGeometry args={[0.008, 0.18, 0.03]} />
          <meshStandardMaterial color="#e8edf5" metalness={0.3} roughness={0.6} />
        </mesh>
      </group>

      {/* ── 8. 8-Pin EPS CPU Power Connector ─────────────────────── */}
      <group position={[-W / 2 + 0.12, H / 2 - 0.06, boardT + 0.025]}>
        <mesh>
          <boxGeometry args={[0.08, 0.10, 0.04]} />
          <meshStandardMaterial color="#f0f4f8" metalness={0.35} roughness={0.55} />
        </mesh>
        {Array.from({ length: 4 }).map((_, i) => (
          <group key={`eps-${i}`}>
            <mesh position={[-0.018 + i * 0.012, -0.02, 0.015]}>
              <boxGeometry args={[0.006, 0.008, 0.006]} />
              <meshStandardMaterial color="#d4a00a" metalness={0.98} roughness={0.05} />
            </mesh>
            <mesh position={[-0.018 + i * 0.012, 0.02, 0.015]}>
              <boxGeometry args={[0.006, 0.008, 0.006]} />
              <meshStandardMaterial color="#d4a00a" metalness={0.98} roughness={0.05} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ── 9. 6x SATA Ports (Right Edge) ────────────────────────── */}
      <group position={[W / 2 - 0.08, -0.15, boardT + 0.02]}>
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={`sata-${i}`} position={[0, -i * 0.035, 0]}>
            <boxGeometry args={[0.04, 0.025, 0.018]} />
            <meshStandardMaterial color={i < 4 ? '#1e293b' : '#94a3b8'} metalness={0.5} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* ── 10. Steel Armor PCIe x16 Slot & Q-Release Button ──────── */}
      <group position={[-0.08, -0.28, boardT + 0.018]}>
        <mesh>
          <boxGeometry args={[0.82, 0.042, 0.032]} />
          <meshStandardMaterial color="#bcc6d2" metalness={0.96} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0, 0.016]}>
          <boxGeometry args={[0.78, 0.012, 0.008]} />
          <meshStandardMaterial color="#020617" roughness={0.92} />
        </mesh>
        {/* PCIe SafeSlot Steel Reinforcement Collar */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.84, 0.045, 0.026]} />
          <meshStandardMaterial color="#c0c8d4" metalness={0.98} roughness={0.06} />
        </mesh>
        {/* PCIe Latch Clip */}
        <mesh position={[0.42, 0, 0.008]}>
          <boxGeometry args={[0.035, 0.045, 0.028]} />
          <meshStandardMaterial color="#5a6878" metalness={0.82} roughness={0.18} />
        </mesh>
        {/* ASUS PCIe Slot Q-Release Mechanical Button */}
        <group position={[0.48, 0.06, 0.005]}>
          <mesh>
            <boxGeometry args={[0.032, 0.040, 0.022]} />
            <meshStandardMaterial color="#d4dadf" metalness={0.98} roughness={0.05} />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <cylinderGeometry args={[0.010, 0.010, 0.004, 12]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#dc2626" roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* ── Onboard START & FLEXKEY Buttons ────────────────────────── */}
      <group position={[W / 2 - 0.09, H / 2 - 0.16, boardT + 0.015]}>
        {/* START Button */}
        <mesh position={[0, 0.035, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.014, 16]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.035, 0.008]}>
          <cylinderGeometry args={[0.015, 0.015, 0.003, 16]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.0} toneMapped={false} />
        </mesh>
        {/* FLEXKEY Button */}
        <mesh position={[0, -0.035, 0]}>
          <boxGeometry args={[0.028, 0.028, 0.012]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.035, 0.007]}>
          <boxGeometry args={[0.018, 0.018, 0.002]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>

      {/* ── 11. M.2 Slot 1 Socket & Standoff ─────────────────────── */}
      <group position={[-0.08, -0.04, boardT + 0.008]}>
        {/* M.2 Key-M Socket connector on right edge */}
        <mesh position={[0.22, 0, 0]}>
          <boxGeometry args={[0.032, 0.11, 0.016]} />
          <meshStandardMaterial color="#0a0e14" roughness={0.8} />
        </mesh>
        {/* M.2 Standoff nut on left edge */}
        <mesh position={[-0.22, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.012, 12]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#d4a00a" metalness={0.96} roughness={0.1} />
        </mesh>
      </group>

      {/* ── 11b. M.2 Slot 2/3 Armor Heatsink Shield (Lower Board) ─── */}
      <group position={[-0.08, -0.48, boardT + 0.018]}>
        <mesh>
          <boxGeometry args={[0.54, 0.14, 0.022]} />
          <meshStandardMaterial color={isWhite ? '#f8fafc' : '#1e2636'} metalness={isWhite ? 0.94 : 0.88} roughness={isWhite ? 0.10 : 0.18} />
        </mesh>
        {/* Heatsink accent line */}
        <mesh position={[0, 0, 0.012]}>
          <boxGeometry args={[0.42, 0.006, 0.002]} />
          <meshStandardMaterial color={isWhite ? '#e11d48' : '#00f0ff'} emissive={isWhite ? '#e11d48' : '#00f0ff'} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        {/* "M.2 PCIE 5.0 HIGH SPEED" text indicator */}
        <mesh position={[0.05, 0.025, 0.012]}>
          <boxGeometry args={[0.18, 0.012, 0.001]} />
          <meshStandardMaterial color={isWhite ? '#475569' : '#64748b'} metalness={0.7} roughness={0.3} />
        </mesh>
      </group>

      {/* ── 12. Chipset Heatsink with Logo ────────────────────────── */}
      <group position={[W / 2 - 0.24, -H / 2 + 0.24, boardT + 0.028]}>
        <mesh>
          <boxGeometry args={[0.40, 0.36, 0.048]} />
          <meshStandardMaterial color={isWhite ? '#f1f5f9' : '#1a2030'} metalness={isWhite ? 0.92 : 0.86} roughness={isWhite ? 0.12 : 0.18} />
        </mesh>
        {/* Logo emblem */}
        <mesh position={[0, 0, 0.025]}>
          <boxGeometry args={[0.15, 0.08, 0.005]} />
          <meshStandardMaterial color={isWhite ? '#cbd5e1' : '#5a6878'} metalness={0.95} roughness={0.08} />
        </mesh>
        {/* Geometric cut lines */}
        <mesh position={[0.12, -0.08, 0.025]}>
          <boxGeometry args={[0.08, 0.003, 0.005]} />
          <meshStandardMaterial color={isWhite ? '#e11d48' : '#00f0ff'} emissive={isWhite ? '#e11d48' : '#00f0ff'} emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      </group>

      {/* ── 13. CMOS Battery (CR2032) ─────────────────────────────── */}
      <mesh position={[W / 2 - 0.14, -0.08, boardT + 0.015]}>
        <cylinderGeometry args={[0.05, 0.05, 0.012, 20]} />
        <meshStandardMaterial color="#c0c8d4" metalness={0.92} roughness={0.1} />
      </mesh>
      <mesh position={[W / 2 - 0.14, -0.08, boardT + 0.022]}>
        <cylinderGeometry args={[0.042, 0.042, 0.003, 20]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.15} />
      </mesh>

      {/* ── 14. Debug LED (2-Digit Display) ──────────────────────── */}
      <group position={[W / 2 - 0.06, 0.35, boardT + 0.015]}>
        <mesh>
          <boxGeometry args={[0.05, 0.035, 0.012]} />
          <meshStandardMaterial color="#0a0e14" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.007]}>
          <boxGeometry args={[0.04, 0.025, 0.002]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.5} toneMapped={false} />
        </mesh>
      </group>

      {/* ── 15. Front Panel Header Pins ──────────────────────────── */}
      <group position={[W / 2 - 0.10, -H / 2 + 0.06, boardT + 0.012]}>
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={`fph-${i}`} position={[-0.04 + i * 0.01, 0, 0.006]}>
            <cylinderGeometry args={[0.003, 0.003, 0.018, 6]} />
            <meshStandardMaterial color="#d4a00a" metalness={0.98} roughness={0.05} />
          </mesh>
        ))}
      </group>

      {/* ── 16. Audio Section Gold Capacitors ────────────────────── */}
      {Array.from({ length: 4 }).map((_, i) => (
        <mesh key={`acap-${i}`} position={[-W / 2 + 0.07, -H / 2 + 0.10 + i * 0.055, boardT + 0.018]}>
          <cylinderGeometry args={[0.014, 0.014, 0.032, 12]} />
          <meshStandardMaterial color="#daa520" metalness={0.92} roughness={0.12} />
        </mesh>
      ))}
        </group>
      )}

      {/* Children (CPU, Cooler, RAM, GPU, SSD) */}
      {children}


      {hovered && data && (
        <PartLabel
          name={data.name || 'Bo mạch chủ'}
          price={data.price}
          position={[0, H / 2 + 0.2, 0.2]}
        />
      )}
    </group>
  )
}
