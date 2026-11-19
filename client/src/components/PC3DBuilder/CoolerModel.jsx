/**
 * CoolerModel.jsx — Ultra-Detailed AIO Liquid Cooler & Air Tower (BuildCores Standard)
 *
 * Anatomically accurate features:
 * - Radiator with individual fin array & BuildCores official CAD models
 * - End tanks (cylindrical) on both sides of radiator
 * - Smooth Catmull-Rom curved braided coolant hoses
 * - AIO pump block with glass-top LCD display and animated temp
 * - Knurled metal swivel fittings with compression collars
 * - Air tower cooler with heatpipe array and stacked fin tower
 */
import { useMemo, useRef, useState, useEffect, Suspense } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RGB_THEMES } from '../../data/pc3dConfig'
import { getAioLcdTexture, getPanoramicAioTexture } from '../../utils/pcTextures'
import CaseFan from './CaseFan.jsx'
import PartLabel from './PartLabel.jsx'
import RealPart from './RealPart.jsx'
import FitGLB from './FitGLB.jsx'
import { pickRealSpec, BUILDCORES_MODELS } from '../../data/realModels.js'

/** Smooth Curved Braided Coolant Hose */
function BraidedHose({ points, radius = 0.018, color = '#080c12' }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
    return new THREE.TubeGeometry(curve, 36, radius, 10, false)
  }, [points, radius])

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={color} roughness={0.82} metalness={0.18} />
    </mesh>
  )
}

/** Tryx Panorama 6.5" Curved Ultra-Wide Panoramic Screen AIO Pump Block */
function TryxPanoramaPumpBlock({ rgbThemeKey = 'cyberpunk', isWhite = false }) {
  const theme = RGB_THEMES[rgbThemeKey] || RGB_THEMES.cyberpunk
  const screenTexture = useMemo(() => getPanoramicAioTexture(theme, 27), [theme])

  const housingColor = isWhite ? '#f8fafc' : '#0e1218'
  const bezelColor = isWhite ? '#cbd5e1' : '#1e2430'

  return (
    <group position={[0.08, 0, 0.085]}>
      {/* Heavy pump base plate (copper contact with CPU) */}
      <mesh position={[-0.08, 0, -0.075]}>
        <boxGeometry args={[0.24, 0.24, 0.012]} />
        <meshStandardMaterial color="#c47a0a" metalness={0.96} roughness={0.08} />
      </mesh>

      {/* Internal pump motor cylinder housing */}
      <mesh position={[-0.08, 0, -0.035]}>
        <cylinderGeometry args={[0.13, 0.13, 0.065, 24]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color={housingColor} metalness={0.85} roughness={0.2} />
      </mesh>

      {/* ── Ultra-Wide Panoramic Screen Housing (Tryx Panorama / Lian Li LCD) ── */}
      <group position={[0, 0, 0.02]}>
        {/* Main display bracket shell (wide horizontal rectangular block) */}
        <mesh>
          <boxGeometry args={[0.68, 0.28, 0.045]} />
          <meshStandardMaterial color={housingColor} metalness={0.88} roughness={0.16} />
        </mesh>
        {/* Anodized aluminum chamfered edge trim */}
        <mesh position={[0, 0, 0.022]}>
          <boxGeometry args={[0.66, 0.26, 0.004]} />
          <meshStandardMaterial color={bezelColor} metalness={0.95} roughness={0.08} />
        </mesh>

        {/* 6.5" 2K Curved AMOLED Display Surface */}
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[0.63, 0.24]} />
          <meshStandardMaterial
            map={screenTexture}
            emissive="#ffffff"
            emissiveMap={screenTexture}
            emissiveIntensity={1.15}
            toneMapped={false}
            metalness={0.08}
            roughness={0.12}
          />
        </mesh>

        {/* High-Gloss Optical Glass Lens Cover */}
        <mesh position={[0, 0, 0.028]}>
          <planeGeometry args={[0.64, 0.25]} />
          <meshPhysicalMaterial
            color="#e8f4fc"
            transparent
            opacity={0.30}
            roughness={0.02}
            metalness={0.9}
            clearcoat={1.0}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* 90-Degree Swivel Compression Hose Fittings (Top Right) */}
      {[
        [-0.02, 0.085, 0.02],
        [-0.02, -0.085, 0.02],
      ].map(([x, y, z], i) => (
        <group key={`fitting-${i}`} position={[x, y, z]}>
          {/* Swivel collar base */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.026, 0.026, 0.035, 16]} />
            <meshStandardMaterial color="#334155" metalness={0.95} roughness={0.12} />
          </mesh>
          {/* Knurled aluminum compression ring */}
          <mesh position={[0.022, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.029, 0.029, 0.016, 16]} />
            <meshStandardMaterial color="#64748b" metalness={0.98} roughness={0.08} />
          </mesh>
          {/* Barb stem pointing up to radiator */}
          <mesh position={[0.038, 0.02, 0.02]} rotation={[0.4, 0, 0]}>
            <cylinderGeometry args={[0.020, 0.020, 0.030, 14]} />
            <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** AIO Pump Block with Full-Color LCD Dashboard Display */
function AioPumpBlock({ rgbThemeKey = 'cyberpunk', isRog = true, isWhite = false }) {
  const theme = RGB_THEMES[rgbThemeKey] || RGB_THEMES.cyberpunk
  const lcdTexture = useMemo(() => getAioLcdTexture(theme, 48), [theme])

  const housingColor = isWhite ? '#f8fafc' : '#0e1218'
  const accentColor = isWhite ? '#e2e8f0' : '#1e2430'

  return (
    <group position={[0, 0, 0.08]}>
      {/* Heavy copper coldplate base */}
      <mesh position={[0, 0, -0.07]}>
        <boxGeometry args={[0.26, 0.26, 0.015]} />
        <meshStandardMaterial color="#c47a0a" metalness={0.96} roughness={0.08} />
      </mesh>

      {/* Mounting brackets (4 metal ears with thumbscrews) */}
      {[
        [-0.14, -0.14],
        [0.14, -0.14],
        [-0.14, 0.14],
        [0.14, 0.14],
      ].map(([x, y], i) => (
        <group key={`ear-${i}`} position={[x, y, -0.06]}>
          <mesh>
            <boxGeometry args={[0.04, 0.04, 0.008]} />
            <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <cylinderGeometry args={[0.012, 0.012, 0.020, 12]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.1} />
          </mesh>
        </group>
      ))}

      {/* Main pump block outer body (anodized aluminum octagonal housing) */}
      <mesh position={[0, 0, -0.02]}>
        <cylinderGeometry args={[0.155, 0.165, 0.09, 8]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color={housingColor} metalness={0.9} roughness={0.18} />
      </mesh>

      {/* Outer ARGB halo diffuser ring (3D Torus Bezel) */}
      <mesh position={[0, 0, 0.026]}>
        <torusGeometry args={[0.144, 0.007, 16, 48]} />
        <meshStandardMaterial
          color={theme.primary}
          emissive={theme.primary}
          emissiveIntensity={theme.intensity * 0.75}
          toneMapped={false}
          roughness={0.2}
        />
      </mesh>

      {/* Inner chamfered bezel */}
      <mesh position={[0, 0, 0.028]}>
        <cylinderGeometry args={[0.135, 0.140, 0.006, 32]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color={accentColor} metalness={0.95} roughness={0.1} />
      </mesh>

      {/* 2.4" High-Definition LCD Dial Surface */}
      <mesh position={[0, 0, 0.032]}>
        <circleGeometry args={[0.132, 48]} />
        <meshStandardMaterial
          map={lcdTexture}
          emissive="#ffffff"
          emissiveMap={lcdTexture}
          emissiveIntensity={1.2}
          toneMapped={false}
          metalness={0.1}
          roughness={0.15}
        />
      </mesh>

      {/* Premium anti-reflective curved tempered glass cover */}
      <mesh position={[0, 0, 0.035]}>
        <circleGeometry args={[0.134, 48]} />
        <meshPhysicalMaterial
          color="#dbeafe"
          transparent
          opacity={0.25}
          roughness={0.02}
          metalness={0.95}
          clearcoat={1.0}
          clearcoatRoughness={0.02}
          depthWrite={false}
        />
      </mesh>

      {/* Swivel Hose Fittings (90-degree rotary barbs on the right) */}
      {[
        [0.14, 0.045, -0.015],
        [0.14, -0.045, -0.015],
      ].map(([x, y, z], i) => (
        <group key={`fitting-${i}`} position={[x, y, z]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.022, 0.035, 14]} />
            <meshStandardMaterial color="#334155" metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0.022, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.026, 0.026, 0.015, 14]} />
            <meshStandardMaterial color="#64748b" metalness={0.98} roughness={0.08} />
          </mesh>
          <mesh position={[0.036, 0.015, 0.015]} rotation={[0.4, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.028, 12]} />
            <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Instanced Radiator Fins: 60 fins in a SINGLE draw call for ultra-high FPS */
function InstancedRadiatorFins({ count = 60, length = 1.45, color = '#141a24', isWhite = false }) {
  const meshRef = useRef()
  const mat = useMemo(() => new THREE.Matrix4(), [])

  useEffect(() => {
    if (!meshRef.current) return
    const step = length / count
    for (let i = 0; i < count; i++) {
      const x = -length / 2 + i * step + step / 2
      mat.makeTranslation(x, 0.035, 0)
      meshRef.current.setMatrixAt(i, mat)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  }, [count, length, mat])

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <boxGeometry args={[0.003, 0.026, 0.38]} />
      <meshStandardMaterial
        color={color}
        metalness={isWhite ? 0.4 : 0.88}
        roughness={isWhite ? 0.25 : 0.18}
      />
    </instancedMesh>
  )
}

/** Radiator with instanced micro-fin array and end tanks */
function RadiatorUnit({ is360 = true, rgbThemeKey = 'cyberpunk', isWhite = false }) {
  const fanCount = is360 ? 3 : 2
  const radLength = is360 ? 1.45 : 1.05
  const theme = RGB_THEMES[rgbThemeKey] || RGB_THEMES.cyberpunk

  const radBodyColor = isWhite ? '#f8fafc' : '#0c1018'
  const radFinColor = isWhite ? '#cbd5e1' : '#141a24'
  const radTankColor = isWhite ? '#f1f5f9' : '#0a0e16'
  const radFrameColor = isWhite ? '#ffffff' : '#141720'

  return (
    <group>
      {/* ── 60 Radiator Micro-Fins (Instanced Draw Call) ──────────── */}
      <InstancedRadiatorFins
        count={60}
        length={radLength}
        color={radFinColor}
        isWhite={isWhite}
      />

      {/* Radiator side plates */}
      <mesh position={[0, 0.035, 0.20]}>
        <boxGeometry args={[radLength * 0.98, 0.038, 0.004]} />
        <meshStandardMaterial
          color={radBodyColor}
          metalness={isWhite ? 0.35 : 0.92}
          roughness={isWhite ? 0.15 : 0.12}
        />
      </mesh>
      <mesh position={[0, 0.035, -0.20]}>
        <boxGeometry args={[radLength * 0.98, 0.038, 0.004]} />
        <meshStandardMaterial
          color={radBodyColor}
          metalness={isWhite ? 0.35 : 0.92}
          roughness={isWhite ? 0.15 : 0.12}
        />
      </mesh>

      {/* Radiator top/bottom channel rails */}
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[radLength, 0.012, 0.40]} />
        <meshStandardMaterial
          color={radBodyColor}
          metalness={isWhite ? 0.35 : 0.85}
          roughness={isWhite ? 0.15 : 0.2}
        />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[radLength, 0.012, 0.40]} />
        <meshStandardMaterial
          color={radBodyColor}
          metalness={isWhite ? 0.35 : 0.85}
          roughness={isWhite ? 0.15 : 0.2}
        />
      </mesh>

      {/* End Tanks (cylindrical) */}
      {[-radLength / 2 - 0.02, radLength / 2 + 0.02].map((x, i) => (
        <mesh key={`tank-${i}`} position={[x, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.38, 14]} />
          <meshStandardMaterial
            color={radTankColor}
            metalness={isWhite ? 0.35 : 0.88}
            roughness={isWhite ? 0.15 : 0.18}
          />
        </mesh>
      ))}

      {/* Front End Tank Hose Barbs / Rotary Fittings (hoses plug in here, never into fan blades!) */}
      {[-0.04, 0.04].map((zOffset, i) => (
        <group key={`rad-barb-${i}`} position={[radLength / 2 - 0.05, 0.00, zOffset]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.020, 0.022, 0.035, 16]} />
            <meshStandardMaterial color={isWhite ? '#cbd5e1' : '#080c14'} metalness={0.92} roughness={0.12} />
          </mesh>
          <mesh position={[0, -0.012, 0]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.022, 0.005, 8, 16]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Radiator High-Static Pressure Fans */}
      {Array.from({ length: fanCount }).map((_, i) => {
        const spacing = (radLength * 0.92) / fanCount
        const x = -(radLength * 0.92) / 2 + spacing / 2 + i * spacing
        return (
          <CaseFan
            key={`rad-fan-${i}`}
            position={[x, -0.01, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            size={0.38}
            speed={4.2}
            rgb={theme.intensity > 0}
            rgbThemeKey={rgbThemeKey}
            frameColor={radFrameColor}
            isWhite={isWhite}
          />
        )
      })}
    </group>
  )
}

/** Instanced Tower Cooler Fins: 32 aluminum fins in 1 draw call */
function InstancedTowerFins({ count = 32 }) {
  const meshRef = useRef()
  const mat = useMemo(() => new THREE.Matrix4(), [])

  useEffect(() => {
    if (!meshRef.current) return
    for (let i = 0; i < count; i++) {
      mat.makeTranslation(0, 0, -0.17 + i * 0.014)
      meshRef.current.setMatrixAt(i, mat)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  }, [count, mat])

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <boxGeometry args={[0.40, 0.50, 0.002]} />
      <meshStandardMaterial color="#bcc6d2" metalness={0.88} roughness={0.18} />
    </instancedMesh>
  )
}

function AirTowerCooler({ rgbThemeKey = 'cyberpunk' }) {
  const theme = RGB_THEMES[rgbThemeKey] || RGB_THEMES.cyberpunk

  return (
    <group position={[0, 0, 0.28]}>
      {/* Copper baseplate */}
      <mesh position={[0, 0, -0.22]}>
        <boxGeometry args={[0.26, 0.26, 0.028]} />
        <meshStandardMaterial color="#c47a0a" metalness={0.96} roughness={0.1} />
      </mesh>

      {/* 6x Heatpipes */}
      {[-0.08, -0.03, 0.03, 0.08].map((x, i) => (
        <group key={`heatpipe-${i}`} position={[x, 0, 0]}>
          <mesh position={[0, 0, -0.08]}>
            <cylinderGeometry args={[0.012, 0.012, 0.32, 12]} />
            <meshStandardMaterial color="#c47a0a" metalness={0.95} roughness={0.12} />
          </mesh>
          <mesh position={[0, 0, 0.10]}>
            <sphereGeometry args={[0.013, 8, 8]} />
            <meshStandardMaterial color="#c47a0a" metalness={0.95} roughness={0.12} />
          </mesh>
        </group>
      ))}

      {/* 32 Stamped Aluminum Fins (Instanced) */}
      <InstancedTowerFins count={32} />

      {/* Tower top plate with logo */}
      <mesh position={[0, 0, 0.28]}>
        <boxGeometry args={[0.42, 0.52, 0.008]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* 120mm RGB Fan clipped onto the front of the tower */}
      <CaseFan
        position={[0, 0, 0.33]}
        rotation={[0, 0, 0]}
        size={0.46}
        speed={4.0}
        rgb={theme.intensity > 0}
        rgbThemeKey={rgbThemeKey}
      />
    </group>
  )
}

export default function CoolerModel({
  data,
  rgbThemeKey = 'cyberpunk',
  explode = 0,
  onClick
}) {
  const [hovered, setHovered] = useState(false)
  const spec = pickRealSpec('cpu_cooler', data)

  if (spec) {
    return <RealPart spec={spec} data={data} rgbThemeKey={rgbThemeKey} onClick={onClick} labelPos={[0, 0.2, 0.9]} />
  }

  const name = (data?.name || '').toUpperCase()

  const isAio = /aio|liquid|nước|nuoc|ryuo|kraken|ryujin|360|280|240|h150|h100|elite/i.test(name)
  const isWhite = name.includes('WHITE') || name.includes('TRẮNG') || (data?.specs?.color || '').toLowerCase().includes('white')
  const isPanorama = /panorama|tryx/i.test(name)
  const is360 = name.includes('360') || name.includes('420') || (data?.specs?.radiatorMm >= 360)

  // Smooth curved braided hose paths connecting CPU block to roof radiator FRONT END TANK (never into fan blades!)
  const tube1Points = [
    [0.10,  0.03, 0.06 + explode * 0.25],
    [0.30,  0.12 + explode * 0.10, 0.18 + explode * 0.20],
    [0.55,  0.22 + explode * 0.20, 0.30 + explode * 0.15],
    [0.82,  0.35 + explode * 0.35, 0.38 + explode * 0.08],
    [1.00,  0.47 + explode * 0.50, 0.43],
  ]
  const tube2Points = [
    [0.10, -0.03, 0.06 + explode * 0.25],
    [0.32,  0.06 + explode * 0.10, 0.20 + explode * 0.20],
    [0.60,  0.18 + explode * 0.20, 0.34 + explode * 0.15],
    [0.86,  0.33 + explode * 0.35, 0.45 + explode * 0.08],
    [1.00,  0.47 + explode * 0.50, 0.51],
  ]

  const hoseColor = isWhite ? '#e8edf4' : '#080c14'

  return (
    <group
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => { e.stopPropagation(); onClick?.() }}
    >
      {isAio ? (
        <group>
          {/* AIO Pump Block — Tryx Panorama 6.5" Curved AMOLED or Circular Dial */}
          <group position={[0, 0, explode * 0.25]}>
            {isPanorama ? (
              <TryxPanoramaPumpBlock rgbThemeKey={rgbThemeKey} isWhite={isWhite} />
            ) : (
              <AioPumpBlock rgbThemeKey={rgbThemeKey} isRog={true} isWhite={isWhite} />
            )}
          </group>

          {/* Braided Coolant Hoses */}
          <BraidedHose points={tube1Points} radius={0.018} color={hoseColor} />
          <BraidedHose points={tube2Points} radius={0.018} color={hoseColor} />

          {/* Top-Mounted Radiator with Fin Array (Tucked completely under ceiling, lifts UP +Y on explode) */}
          <group position={[0.33, 0.48 + explode * 0.50, 0.47]}>
            <RadiatorUnit is360={is360} rgbThemeKey={rgbThemeKey} isWhite={isWhite} />
          </group>
        </group>
      ) : (
        <group position={[0, 0, explode * 0.40]}>
          <AirTowerCooler rgbThemeKey={rgbThemeKey} />
        </group>
      )}

      {hovered && data && (
        <PartLabel
          name={data.name || 'Tản nhiệt CPU'}
          price={data.price}
          position={[0, 0.45, 0.4]}
        />
      )}
    </group>
  )
}
