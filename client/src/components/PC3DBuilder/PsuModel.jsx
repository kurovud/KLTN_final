/**
 * PsuModel.jsx — Ultra-Detailed ATX Power Supply Unit
 *
 * Anatomically accurate features:
 * - Honeycomb ventilation grill with 140mm internal fan visible through it
 * - Modular cable panel with labeled socket ports (24-pin, EPS, PCIe, SATA)
 * - Rear AC inlet socket with IEC C14 connector shape
 * - Red rocker I/O power switch
 * - 80 PLUS efficiency badge (Gold/Platinum/Titanium)
 * - Brand label plate with wattage marking
 * - 4x mounting screws
 * - Bundled sleeved power cables emerging from modular panel
 */
import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import PartLabel from './PartLabel.jsx'
import RealPart from './RealPart.jsx'
import { pickRealSpec } from '../../data/realModels.js'

export default function PsuModel({ data, onClick }) {
  const [hovered, setHovered] = useState(false)
  const fanRef = useRef()

  const wattage = data?.specs?.wattage || 750
  const eff = (data?.specs?.efficiency || '80_PLUS_GOLD').toUpperCase()

  const badgeColor = eff.includes('PLATINUM') ? '#dde4ed'
    : eff.includes('TITANIUM') ? '#8a95a8'
    : eff.includes('GOLD') ? '#f59e0b'
    : eff.includes('SILVER') ? '#bcc6d2'
    : '#d47a06' // Bronze

  const W = 0.72   // Length X
  const H = 0.40   // Height Y
  const D = 0.62   // Depth Z

  useFrame((_, delta) => {
    if (fanRef.current) fanRef.current.rotation.y += delta * 2.8
  })

  const spec = pickRealSpec('psu', data)
  if (spec) {
    return <RealPart spec={spec} data={data} onClick={onClick} labelPos={[0, 0.4, 0.4]} />
  }

  return (
    <group
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => { e.stopPropagation(); onClick?.() }}
    >
      {/* ── 1. Main PSU Steel Chassis ─────────────────────────── */}
      <mesh>
        <boxGeometry args={[W, H, D]} />
        <meshStandardMaterial color="#141820" metalness={0.72} roughness={0.32} />
      </mesh>

      {/* ── 2. Honeycomb Ventilation Grill (Top Face, +Y) ──────── */}
      <group position={[0, H / 2 + 0.003, 0]}>
        {/* Grill plate */}
        <mesh>
          <boxGeometry args={[W * 0.88, 0.004, D * 0.85]} />
          <meshStandardMaterial color="#0e1218" metalness={0.5} roughness={0.6} />
        </mesh>
        {/* Honeycomb holes */}
        {Array.from({ length: 6 }).map((_, row) =>
          Array.from({ length: 5 }).map((_, col) => (
            <mesh key={`hc-${row}-${col}`}
              position={[
                -W * 0.30 + col * 0.08 + (row % 2) * 0.04,
                0.004,
                -D * 0.28 + row * 0.065
              ]}
            >
              <cylinderGeometry args={[0.018, 0.018, 0.006, 6]} />
              <meshStandardMaterial color="#060a10" roughness={0.95} />
            </mesh>
          ))
        )}

        {/* 140mm Internal Fan (visible through honeycomb) */}
        <group ref={fanRef} position={[0, -0.02, 0]}>
          {/* Hub */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.015, 16]} />
            <meshStandardMaterial color="#1a1f2a" metalness={0.85} roughness={0.2} />
          </mesh>
          {/* 7 blades */}
          {Array.from({ length: 7 }).map((_, i) => {
            const a = (i / 7) * Math.PI * 2
            return (
              <mesh key={`pfan-${i}`}
                position={[Math.cos(a) * 0.10, -0.003, Math.sin(a) * 0.10]}
                rotation={[0.1, a + 0.3, 0]}
              >
                <boxGeometry args={[0.12, 0.005, 0.028]} />
                <meshStandardMaterial color="#334155" metalness={0.3} roughness={0.4} transparent opacity={0.8} />
              </mesh>
            )
          })}
        </group>
      </group>

      {/* ── 3. Side Label Panel (+Z, visible through case window) ─ */}
      <group position={[0, 0, D / 2 + 0.004]}>
        <mesh>
          <boxGeometry args={[W * 0.82, H * 0.72, 0.004]} />
          <meshStandardMaterial color="#0c1018" metalness={0.38} roughness={0.58} />
        </mesh>
        {/* 80+ Badge */}
        <mesh position={[-W * 0.20, 0, 0.003]}>
          <boxGeometry args={[0.16, 0.16, 0.002]} />
          <meshStandardMaterial color={badgeColor} metalness={0.92} roughness={0.15} />
        </mesh>
        {/* Badge inner circle */}
        <mesh position={[-W * 0.20, 0, 0.005]}>
          <circleGeometry args={[0.055, 16]} />
          <meshStandardMaterial color={badgeColor} metalness={0.95} roughness={0.1} />
        </mesh>
        {/* Wattage bar */}
        <mesh position={[W * 0.10, 0.03, 0.003]}>
          <boxGeometry args={[0.28, 0.07, 0.002]} />
          <meshStandardMaterial color="#f0f4f8" metalness={0.2} roughness={0.5} />
        </mesh>
        {/* Brand accent stripe */}
        <mesh position={[W * 0.10, -0.04, 0.003]}>
          <boxGeometry args={[0.28, 0.018, 0.002]} />
          <meshStandardMaterial color={badgeColor} emissive={badgeColor} emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* ── 4. Rear AC Inlet & Power Switch (-X) ──────────────── */}
      <group position={[-W / 2 - 0.004, 0, 0]}>
        {/* IEC C14 AC inlet */}
        <mesh position={[0, 0, 0.10]}>
          <boxGeometry args={[0.015, 0.12, 0.16]} />
          <meshStandardMaterial color="#020617" roughness={0.92} />
        </mesh>
        {/* 3 prong holes */}
        {[-0.03, 0, 0.03].map((z, i) => (
          <mesh key={`prong-${i}`} position={[0.005, 0, 0.10 + z]}>
            <boxGeometry args={[0.004, 0.015, 0.025]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
        ))}
        {/* Red Rocker Power Switch */}
        <mesh position={[0, 0, -0.10]}>
          <boxGeometry args={[0.015, 0.065, 0.050]} />
          <meshStandardMaterial color="#dc2626" roughness={0.45} />
        </mesh>
        {/* Switch frame */}
        <mesh position={[0, 0, -0.10]}>
          <boxGeometry args={[0.016, 0.075, 0.06]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>

      {/* ── 5. Modular Cable Panel (+X) ───────────────────────── */}
      <group position={[W / 2 + 0.004, 0, 0]}>
        {/* Panel plate */}
        <mesh>
          <boxGeometry args={[0.008, H * 0.82, D * 0.78]} />
          <meshStandardMaterial color="#0e1218" metalness={0.5} roughness={0.5} />
        </mesh>
        {/* 24-pin ATX socket (large) */}
        <mesh position={[0.005, 0.08, -0.08]}>
          <boxGeometry args={[0.008, 0.12, 0.08]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>
        {/* EPS 8-pin sockets (2x) */}
        {[0.06, 0.14].map((z, i) => (
          <mesh key={`eps-${i}`} position={[0.005, 0.08, z]}>
            <boxGeometry args={[0.008, 0.06, 0.05]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
        ))}
        {/* PCIe 8-pin sockets (3x) */}
        {[-0.06, 0.02, 0.10].map((z, i) => (
          <mesh key={`pcie-${i}`} position={[0.005, -0.06, z]}>
            <boxGeometry args={[0.008, 0.055, 0.045]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
        ))}
        {/* SATA/Peripheral socket */}
        <mesh position={[0.005, -0.06, -0.14]}>
          <boxGeometry args={[0.008, 0.04, 0.04]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>

        {/* Bundled cables emerging */}
        {[-0.10, 0, 0.10].map((z, i) => (
          <mesh key={`cable-${i}`} position={[0.10, 0.04, z]} rotation={[0, 0, -0.65]}>
            <cylinderGeometry args={[0.025, 0.025, 0.24, 8]} />
            <meshStandardMaterial color="#080a0e" roughness={0.92} />
          </mesh>
        ))}
      </group>

      {/* ── 6. Mounting Screws (4x corners on rear face) ──────── */}
      {[
        [-W * 0.42,  H * 0.38],
        [ W * 0.42,  H * 0.38],
        [-W * 0.42, -H * 0.38],
        [ W * 0.42, -H * 0.38],
      ].map(([x, y], i) => (
        <mesh key={`screw-${i}`} position={[x, y, -D / 2 - 0.003]}>
          <cylinderGeometry args={[0.010, 0.010, 0.006, 6]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#8a95a8" metalness={0.96} roughness={0.08} />
        </mesh>
      ))}

      {hovered && data && (
        <PartLabel
          name={data.name || 'Nguồn (PSU)'}
          price={data.price}
          position={[0, H / 2 + 0.2, D / 2 + 0.1]}
        />
      )}
    </group>
  )
}
