/**
 * GpuModel.jsx — Ultra-Detailed Graphics Card (ROG Strix / TUF Gaming Standard)
 *
 * Anatomically accurate features:
 * - Triple sickle-blade cooling fans with connected barrier rings
 * - Exposed heatsink fin array visible between fans
 * - Nickel-plated copper heatpipes running through fin stack
 * - Die-cast metal exoskeleton shroud with geometric cutouts
 * - Display output ports on I/O bracket (3x DP + 1x HDMI)
 * - Full-length illuminated side RGB logo bar
 * - 16-pin 12VHPWR connector with individual pin detail
 * - Brushed aluminum backplate with flow-through thermal vent
 * - PCIe riser stanchion for vertical mounting
 */
import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GPU_SPECS, RGB_THEMES } from '../../data/pc3dConfig'
import { getFanBadgeTexture, getBrushedMetalTexture, getGpuShroudTexture } from '../../utils/pcTextures'
import PartLabel from './PartLabel.jsx'
import RealPart from './RealPart.jsx'
import { pickRealSpec } from '../../data/realModels.js'

/** Create sickle-blade shape for GPU Axial-Tech fan */
function createGpuBlade(innerR, outerR) {
  const shape = new THREE.Shape()
  shape.moveTo(innerR, -0.006)
  shape.quadraticCurveTo(
    (innerR + outerR) * 0.5 + 0.12, -0.002,
    outerR * 0.93, 0.3 * outerR * 0.35
  )
  shape.quadraticCurveTo(
    outerR * 0.98, 0.3 * outerR * 0.55,
    outerR * 0.92, 0.3 * outerR * 0.7
  )
  shape.quadraticCurveTo(
    (innerR + outerR) * 0.5 - 0.10, 0.3 * outerR * 0.5,
    innerR, 0.01
  )
  shape.closePath()
  return shape
}

/** Axial-Tech Fan with Connected Outer Barrier Ring & Sickle Blades */
function AxialTechFan({ radius = 0.18, speed = 5.0, theme, isWhite = false, showBarrierRing = true }) {
  const fanRef = useRef()
  const badgeTexture = useMemo(() => getFanBadgeTexture('ROG'), [])
  const bladeGeo = useMemo(() => {
    const shape = createGpuBlade(radius * 0.30, radius * 0.90)
    return new THREE.ExtrudeGeometry(shape, { depth: 0.005, bevelEnabled: false })
  }, [radius])

  useFrame((_, delta) => {
    if (fanRef.current) fanRef.current.rotation.z += delta * speed
  })

  return (
    <group>
      {/* Connected Outer Barrier Ring (ASUS ROG Signature) */}
      {showBarrierRing && (
        <mesh position={[0, 0, 0.003]}>
          <torusGeometry args={[radius * 0.96, 0.012, 8, 36]} />
          <meshStandardMaterial color={isWhite ? '#e2e8f0' : '#2d3344'} metalness={isWhite ? 0.92 : 0.85} roughness={0.15} />
        </mesh>
      )}

      {/* ARGB Ring Frame */}
      <mesh position={[0, 0, 0.006]}>
        <ringGeometry args={[radius * 0.88, radius * 0.95, 36]} />
        <meshStandardMaterial
          color={theme.primary}
          emissive={theme.primary}
          emissiveIntensity={theme.intensity * 0.7}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Spinning Impeller */}
      <group ref={fanRef}>
        {/* Motor Hub */}
        <mesh>
          <cylinderGeometry args={[radius * 0.28, radius * 0.28, 0.018, 20]} />
          <meshStandardMaterial color={isWhite ? '#cbd5e1' : '#0a0e16'} metalness={0.92} roughness={0.1} />
        </mesh>
        {/* Hub Badge */}
        <mesh position={[0, 0, 0.01]}>
          <circleGeometry args={[radius * 0.26, 20]} />
          <meshStandardMaterial map={badgeTexture} metalness={0.95} roughness={0.08} />
        </mesh>

        {/* 11x Sickle Blades */}
        {Array.from({ length: 11 }).map((_, i) => (
          <mesh key={`gblade-${i}`} rotation={[0, 0, (i / 11) * Math.PI * 2]} geometry={bladeGeo}>
            <meshStandardMaterial
              color={isWhite ? '#f8fafc' : '#d4dae6'}
              transparent
              opacity={isWhite ? 0.92 : 0.78}
              metalness={isWhite ? 0.05 : 0.12}
              roughness={isWhite ? 0.15 : 0.2}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function ProceduralGpu({
  data,
  isVertical = true,
  rgbThemeKey = 'cyberpunk',
  onClick,
  hovered,
  setHovered
}) {
  const name = (data?.name || '').toUpperCase()
  const isStrix = name.includes('STRIX') || name.includes('ROG') || name.includes('4090') || name.includes('4080')
  const isWhite = (data?.specs?.color || name).toLowerCase().includes('white') || name.toLowerCase().includes('trắng')

  const specs = GPU_SPECS.tripleFan
  const L = specs.length   // 1.65
  const H = specs.height   // 0.52
  const D = 0.28

  const theme = RGB_THEMES[rgbThemeKey] || RGB_THEMES.cyberpunk
  const bodyColor = isWhite ? '#f1f5f9' : '#10141f'
  const metalColor = isWhite ? '#e2e8f0' : '#1e2530'

  const brushedTexture = useMemo(() => getBrushedMetalTexture(isWhite), [isWhite])
  const shroudTexture = useMemo(() => getGpuShroudTexture(isWhite), [isWhite])

  return (
    <group
      rotation={isVertical ? [0, 0, 0] : [Math.PI / 2, 0, 0]}

      onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => { e.stopPropagation(); onClick?.() }}
    >
      {/* ── Vertical Riser Stanchion (Flush on PSU Shroud) ────────── */}
      {isVertical && (
        <group position={[0, -H / 2 - 0.02, -0.05]}>
          <mesh>
            <boxGeometry args={[L * 0.72, 0.035, 0.18]} />
            <meshStandardMaterial color="#080b12" metalness={0.88} roughness={0.22} />
          </mesh>
          {/* Gold PCIe riser socket */}
          <mesh position={[0, 0.022, 0.04]}>
            <boxGeometry args={[0.72, 0.012, 0.022]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.95} roughness={0.08} />
          </mesh>
          {/* Riser ribbon cable */}
          <mesh position={[0, -0.035, -0.14]} rotation={[0.6, 0, 0]}>
            <boxGeometry args={[0.65, 0.2, 0.012]} />
            <meshStandardMaterial color="#020617" roughness={0.92} />
          </mesh>
        </group>
      )}

      {/* ── 1. I/O Bracket with Display Ports ────────────────────── */}
      <group position={[-L / 2 - 0.015, 0, 0]}>
        {/* Steel bracket plate */}
        <mesh>
          <boxGeometry args={[0.018, H * 1.08, D * 0.88]} />
          <meshStandardMaterial color="#8899aa" metalness={0.95} roughness={0.12} />
        </mesh>
        {/* 3x DisplayPort (small rectangles) */}
        {[-0.06, -0.02, 0.02].map((z, i) => (
          <mesh key={`dp-${i}`} position={[-0.012, -H * 0.15, z]}>
            <boxGeometry args={[0.005, 0.032, 0.038]} />
            <meshStandardMaterial color="#1e293b" roughness={0.8} />
          </mesh>
        ))}
        {/* 1x HDMI (slightly larger) */}
        <mesh position={[-0.012, -H * 0.15, 0.07]}>
          <boxGeometry args={[0.005, 0.028, 0.048]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </mesh>
        {/* Bracket thumbscrew slots */}
        {[-H * 0.35, H * 0.35].map((y, i) => (
          <mesh key={`slot-${i}`} position={[-0.012, y, 0]}>
            <boxGeometry args={[0.005, 0.06, 0.015]} />
            <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.15} />
          </mesh>
        ))}
      </group>

      {/* ── 2. Backplate (Brushed Aluminum + CNC Diamond Pattern) ──── */}
      <group position={[0, 0, -D / 2 - 0.005]}>
        <mesh>
          <boxGeometry args={[L, H, 0.014]} />
          <meshStandardMaterial map={brushedTexture} metalness={0.92} roughness={0.12} />
        </mesh>
        {/* Flow-through hexagonal vent cutout */}
        <mesh position={[L * 0.30, 0, 0.002]}>
          <boxGeometry args={[L * 0.26, H * 0.72, 0.016]} />
          <meshStandardMaterial color="#020617" roughness={0.92} />
        </mesh>
        {/* CNC diamond pattern grid in vent area */}
        {Array.from({ length: 8 }).map((_, row) =>
          Array.from({ length: 5 }).map((_, col) => (
            <mesh key={`cnc-${row}-${col}`}
              position={[
                L * 0.18 + col * 0.055,
                -H * 0.26 + row * 0.068,
                0.011
              ]}
              rotation={[0, 0, Math.PI / 4]}
            >
              <boxGeometry args={[0.028, 0.028, 0.008]} />
              <meshStandardMaterial color="#1a2030" metalness={0.85} roughness={0.15} />
            </mesh>
          ))
        )}
        {/* Backplate logo strip */}
        <mesh position={[-L * 0.15, 0, 0.008]}>
          <boxGeometry args={[0.38, 0.035, 0.003]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
        </mesh>
        {/* ROG Strix diagonal grooves on backplate */}
        {isStrix && [-0.35, -0.20, -0.05].map((x, i) => (
          <mesh key={`bp-groove-${i}`} position={[x, 0, 0.008]} rotation={[0, 0, 0.3]}>
            <boxGeometry args={[0.006, H * 0.6, 0.003]} />
            <meshStandardMaterial color={isWhite ? '#b0bcc8' : '#2a3548'} metalness={0.88} roughness={0.15} />
          </mesh>
        ))}
      </group>

      {/* ── 3. Heatsink Fin Stack (34 High-Density Aluminum Fins) ── */}
      <group>
        {/* Main fin block */}
        <mesh>
          <boxGeometry args={[L * 0.94, H * 0.88, D * 0.78]} />
          <meshStandardMaterial color="#7a8898" metalness={0.90} roughness={0.12} />
        </mesh>
        {/* Individual exposed heatsink fins (visible between fan openings) */}
        {Array.from({ length: 34 }).map((_, i) => (
          <mesh key={`hfin-${i}`} position={[0, -H * 0.42 + i * H * 0.025, 0]}>
            <boxGeometry args={[L * 0.93, 0.0035, D * 0.76]} />
            <meshStandardMaterial color="#c0c8d4" metalness={0.96} roughness={0.08} />
          </mesh>
        ))}
        {/* 6x Nickel-Plated Copper Heatpipes */}
        {[-0.18, -0.10, -0.02, 0.06, 0.14, 0.20].map((y, i) => (
          <mesh key={`hpipe-${i}`} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.014, 0.014, L * 0.96, 14]} />
            <meshStandardMaterial color="#d4860a" metalness={0.96} roughness={0.08} />
          </mesh>
        ))}
      </group>

      {/* ── 4. Die-Cast Metal Shroud (Front Face) ────────────────── */}
      <group position={[0, 0, D / 2 - 0.008]}>
        <mesh>
          <boxGeometry args={[L * 0.97, H * 0.97, 0.025]} />
          <meshStandardMaterial map={shroudTexture} metalness={isWhite ? 0.88 : 0.65} roughness={isWhite ? 0.18 : 0.35} />
        </mesh>

        {/* Fan opening cutouts (3 circles punched into shroud) */}
        {Array.from({ length: 3 }).map((_, i) => {
          const spacing = (L * 0.84) / 3
          const x = -L * 0.42 + spacing / 2 + i * spacing
          return (
            <mesh key={`cutout-${i}`} position={[x, 0, 0.005]}>
              <ringGeometry args={[0, spacing * 0.42, 32]} />
              <meshStandardMaterial color={isWhite ? '#e2e8f0' : '#080c14'} roughness={0.9} />
            </mesh>
          )
        })}

        {/* Shroud geometric accent grooves */}
        {[-0.12, 0.12].map((x, i) => (
          <mesh key={`groove-${i}`} position={[x, 0, 0.014]}>
            <boxGeometry args={[0.008, H * 0.85, 0.004]} />
            <meshStandardMaterial color={metalColor} metalness={0.9} roughness={0.15} />
          </mesh>
        ))}

        {/* ROG Strix diagonal slash stripe */}
        {isStrix && (
          <mesh position={[0.18, 0, 0.014]} rotation={[0, 0, 0.42]}>
            <boxGeometry args={[0.022, H * 1.1, 0.004]} />
            <meshStandardMaterial
              color={theme.secondary}
              emissive={theme.secondary}
              emissiveIntensity={theme.intensity * 1.1}
              toneMapped={false}
            />
          </mesh>
        )}
      </group>

      {/* ── 5. Triple Axial-Tech Sickle-Blade Fans ───────────────── */}
      {Array.from({ length: 3 }).map((_, i) => {
        const spacing = (L * 0.84) / 3
        const x = -L * 0.42 + spacing / 2 + i * spacing
        return (
          <group key={`fan-${i}`} position={[x, 0, D / 2 + 0.002]}>
            <AxialTechFan
              radius={spacing * 0.41}
              speed={4.5 + i * 0.15}
              theme={theme}
              isWhite={isWhite}
              showBarrierRing={true}
            />
          </group>
        )
      })}

      {/* ── 6. Full-Length Illuminated Side RGB Logo Bar ──────────── */}
      <group position={[0, H / 2 + 0.008, 0]}>
        {/* Logo housing strip */}
        <mesh>
          <boxGeometry args={[L * 0.65, 0.018, D * 0.62]} />
          <meshStandardMaterial color="#080b10" metalness={0.88} roughness={0.18} />
        </mesh>
        {/* RGB light strip */}
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[L * 0.58, 0.005, D * 0.48]} />
          <meshStandardMaterial
            color={theme.primary}
            emissive={theme.primary}
            emissiveIntensity={theme.intensity * 1.2}
            toneMapped={false}
          />
        </mesh>
        {/* "GEFORCE RTX" text emblem segments */}
        {[-0.28, -0.14, 0, 0.14, 0.22].map((x, i) => (
          <mesh key={`txt-${i}`} position={[x, 0.011, 0]}>
            <boxGeometry args={[0.08, 0.003, 0.015]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2.0} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* ── 7. 16-Pin 12VHPWR Power Connector ────────────────────── */}
      <group position={[L * 0.22, H / 2 + 0.005, -0.04]}>
        {/* Connector housing */}
        <mesh>
          <boxGeometry args={[0.10, 0.025, 0.055]} />
          <meshStandardMaterial color="#1a1f2a" metalness={0.6} roughness={0.4} />
        </mesh>
        {/* Individual pin contacts (2 rows of 8) */}
        {Array.from({ length: 8 }).map((_, i) => (
          <group key={`pin-row-${i}`}>
            <mesh position={[-0.038 + i * 0.011, 0.008, 0]}>
              <boxGeometry args={[0.005, 0.008, 0.005]} />
              <meshStandardMaterial color="#d4a00a" metalness={0.98} roughness={0.05} />
            </mesh>
            <mesh position={[-0.038 + i * 0.011, -0.004, 0]}>
              <boxGeometry args={[0.005, 0.008, 0.005]} />
              <meshStandardMaterial color="#d4a00a" metalness={0.98} roughness={0.05} />
            </mesh>
          </group>
        ))}
        {/* 4x Micro Sense Pins (ATX 3.1 / 12V-2x6 Safety Sense) */}
        {Array.from({ length: 4 }).map((_, i) => (
          <mesh key={`sense-pin-${i}`} position={[-0.02 + i * 0.013, 0.015, 0]}>
            <boxGeometry args={[0.003, 0.004, 0.003]} />
            <meshStandardMaterial color="#f5b80a" metalness={0.98} roughness={0.05} />
          </mesh>
        ))}
        {/* Braided power cables */}
        {[-0.03, 0, 0.03].map((x, i) => (
          <mesh key={`pcable-${i}`} position={[x, 0.10, -0.12]} rotation={[0.5, 0, 0]}>
            <cylinderGeometry args={[0.013, 0.013, 0.26, 8]} />
            <meshStandardMaterial color="#040608" roughness={0.92} />
          </mesh>
        ))}
        {/* Cable comb clip */}
        <mesh position={[0, 0.08, -0.12]} rotation={[0.5, 0, 0]}>
          <boxGeometry args={[0.10, 0.012, 0.018]} />
          <meshStandardMaterial color="#c0c8d5" metalness={0.95} roughness={0.1} />
        </mesh>
      </group>

      {/* ── 8. GPU Anti-Sag Support Bracket ──────────────────── */}
      {!isVertical && (
        <group position={[L * 0.28, -H / 2 - 0.12, 0.02]}>
          {/* Vertical pole */}
          <mesh>
            <boxGeometry args={[0.015, 0.24, 0.015]} />
            <meshStandardMaterial color="#2a3040" metalness={0.90} roughness={0.15} />
          </mesh>
          {/* Top contact pad */}
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[0.035, 0.008, 0.035]} />
            <meshStandardMaterial color="#475569" metalness={0.88} roughness={0.2} />
          </mesh>
          {/* Base plate */}
          <mesh position={[0, -0.12, 0]}>
            <boxGeometry args={[0.06, 0.008, 0.06]} />
            <meshStandardMaterial color="#2a3040" metalness={0.90} roughness={0.15} />
          </mesh>
        </group>
      )}

      {/* Hover Label */}
      {hovered && data && (
        <PartLabel
          name={data.name || 'Card màn hình (VGA)'}
          price={data.price}
          position={[0, H / 2 + 0.35, D / 2 + 0.1]}
        />
      )}
    </group>
  )
}

/**
 * GpuModel: real GLB card when available (ASUS ROG Strix / Sapphire Nitro),
 * otherwise the ultra-detailed procedural GPU.
 */
export default function GpuModel({
  data,
  isVertical = true,
  rgbThemeKey = 'cyberpunk',
  onClick
}) {
  const [hovered, setHovered] = useState(false)
  const spec = pickRealSpec('gpu', data, { vertical: isVertical })

  if (spec) {
    return (
      <RealPart
        spec={spec}
        data={data}
        vertical={isVertical}
        rgbThemeKey={rgbThemeKey}
        onClick={onClick}
        labelPos={[0, 0.55, 0.5]}
      />
    )
  }

  return (
    <ProceduralGpu
      data={data}
      isVertical={isVertical}
      rgbThemeKey={rgbThemeKey}
      onClick={onClick}
      hovered={hovered}
      setHovered={setHovered}
    />
  )
}