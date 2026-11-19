/**
 * CaseModel.jsx — High-Performance Realistic NZXT PC Gaming Case
 *
 * Anatomically accurate features:
 * - Real NZXT Flow mid-tower GLB chassis with tempered glass & PSU basement
 * - Dynamic tempered glass removal / install (showGlass toggle)
 * - Multi-colorway adaptation: White, Black, Titanium, Cyber Blue, Fire Red
 * - Dual front 140mm intake ARGB fans & rear 120mm exhaust fan aligned with honeycomb vent
 * - Zero-lag, highly optimized PBR materials
 */
import { Suspense, useMemo, useState, Component } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { RGB_THEMES } from '../../data/pc3dConfig'
import CaseFan from './CaseFan.jsx'
import PartLabel from './PartLabel.jsx'
import FitGLB from './FitGLB.jsx'
import { pickRealSpec } from '../../data/realModels.js'

const COLOR_MAP = {
  white: '#f8fafc',
  black: '#141820',
  titanium: '#334155',
  blue: '#0284c7',
  red: '#dc2626',
}

class CaseBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(err) { console.warn('[CaseModel] Failed to load GLB case:', err) }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function RealNZXTCase({
  caseColor = 'white',
  isWhite = false,
  showGlass = true,
  rgbThemeKey = 'cyberpunk',
  explode = 0,
  hovered = false
}) {
  const { scene } = useGLTF('/models/real/nzxt_type_pc_case_fully_functional_and__free.glb')
  const effectiveHex = COLOR_MAP[caseColor] || (isWhite ? '#f8fafc' : '#141820')
  const isWhiteEffective = caseColor === 'white'

  // Prepare cloned scene with customized materials
  const { inner, glassMesh, outerMesh } = useMemo(() => {
    const clone = scene.clone(true)
    let glass = null
    let outer = null

    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true
        const mat = child.material
        const matName = (mat?.name || '').toLowerCase()
        const meshName = (child.name || '').toLowerCase()
        const c = child.material.clone()

        if (matName.includes('windows') || meshName === 'object_2') {
          glass = child
          c.color = new THREE.Color('#0b1220')
          c.opacity = 0.14
          c.transparent = true
          c.roughness = 0.04
          c.metalness = 0.6
          c.envMapIntensity = 1.6
          c.depthWrite = false
        } else if (matName.includes('caseout') || meshName === 'object_5') {
          outer = child
          // Preserve baked textures, tint base color according to theme
          c.color = new THREE.Color(effectiveHex)
          c.metalness = Math.max(c.metalness ?? 0.8, 0.75)
          c.roughness = Math.min(c.roughness ?? 0.28, 0.35)
        } else {
          // Inside chassis & brackets: preserve 100% of the baked PBR textures and ambient occlusion
          c.color = new THREE.Color('#ffffff')
          c.roughness = Math.min(c.roughness ?? 0.5, 0.45)
          c.metalness = Math.max(c.metalness ?? 0.3, 0.35)
        }
        child.material = c
      }
    })

    const group = new THREE.Group()
    // Center offset from bounding box: [0.8934, -12.1355, 9.0857]
    clone.position.set(0.8934, -12.1355, 9.0857)
    group.add(clone)
    group.rotation.set(0, Math.PI, 0)
    const scale = 2.45 / 47.78
    group.scale.set(scale, scale, scale)

    return { inner: group, glassMesh: glass, outerMesh: outer }
  }, [scene, effectiveHex])

  // Glass visibility & smooth exploded view slide out (+Z)
  if (glassMesh) {
    glassMesh.visible = showGlass
    glassMesh.position.z = explode * 0.70
  }

  // Paint color update
  if (outerMesh && outerMesh.material) {
    outerMesh.material.color.set(effectiveHex)
  }

  return (
    <group position={[0, -0.05, 0]}>
      <primitive object={inner} />

      {/* Case Intake Fans (Front Mounted inside chassis bracket, smoothly exploding +X) */}
      <group position={[0.88 + explode * 0.45, 0.40, -0.05]} rotation={[0, Math.PI / 2, 0]}>
        <CaseFan rgbThemeKey={rgbThemeKey} size={0.44} isWhite={isWhiteEffective} />
      </group>
      <group position={[0.88 + explode * 0.45, -0.18, -0.05]} rotation={[0, Math.PI / 2, 0]}>
        <CaseFan rgbThemeKey={rgbThemeKey} size={0.44} isWhite={isWhiteEffective} />
      </group>

      {/* Case Exhaust Fan (Rear Honeycomb Grille - Aligned with circular grille at Z=-0.08, exploding -X) */}
      <group position={[-0.98 - explode * 0.40, 0.58, -0.08]} rotation={[0, Math.PI / 2, 0]}>
        <CaseFan rgbThemeKey={rgbThemeKey} size={0.42} isWhite={isWhiteEffective} />
      </group>
    </group>
  )
}

function ProceduralCaseFallback({ isWhite, showGlass, rgbThemeKey }) {
  const W = 2.2, H = 2.45, D = 1.25
  const wallT = 0.04
  const bodyColor = isWhite ? '#f1f5f9' : '#13161c'

  return (
    <group position={[0, 0, 0]}>
      {/* Top Panel */}
      <mesh position={[0, H / 2 - wallT / 2, 0]}>
        <boxGeometry args={[W, wallT, D]} />
        <meshStandardMaterial color={bodyColor} metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Bottom Panel */}
      <mesh position={[0, -H / 2 + wallT / 2, 0]}>
        <boxGeometry args={[W, wallT, D]} />
        <meshStandardMaterial color={bodyColor} metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Rear Panel */}
      <mesh position={[-W / 2 + wallT / 2, 0, 0]}>
        <boxGeometry args={[wallT, H, D]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Front Panel */}
      <mesh position={[W / 2 - wallT / 2, 0, 0]}>
        <boxGeometry args={[wallT, H, D]} />
        <meshStandardMaterial color={bodyColor} metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Tempered Glass Side */}
      {showGlass && (
        <mesh position={[0, 0, D / 2 - 0.01]}>
          <boxGeometry args={[W * 0.98, H * 0.96, 0.015]} />
          <meshPhysicalMaterial
            color="#1e293b"
            opacity={0.16}
            transparent={true}
            roughness={0.05}
            metalness={0.5}
            transmission={0.92}
            ior={1.5}
          />
        </mesh>
      )}
      {/* PSU Shroud Basement */}
      <mesh position={[-0.2, -H / 2 + 0.32, 0]}>
        <boxGeometry args={[W * 0.8, 0.60, D * 0.98]} />
        <meshStandardMaterial color="#090d16" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  )
}

export default function CaseModel({
  data,
  caseColor = 'white',
  showGlass = true,
  rgbThemeKey = 'cyberpunk',
  explode = 0,
  onClick,
  children
}) {
  const [hovered, setHovered] = useState(false)
  const isWhite = caseColor === 'white'
  const spec = pickRealSpec('case', data)
  const isNonNzxtSpec = spec && spec.id !== 'nzxt_h5'

  return (
    <group
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => { e.stopPropagation(); onClick?.() }}
    >
      <CaseBoundary fallback={<ProceduralCaseFallback isWhite={isWhite} showGlass={showGlass} rgbThemeKey={rgbThemeKey} />}>
        <Suspense fallback={<ProceduralCaseFallback isWhite={isWhite} showGlass={showGlass} rgbThemeKey={rgbThemeKey} />}>
          {isNonNzxtSpec ? (
            <group position={[0, -0.05, 0]}>
              <FitGLB spec={spec} hovered={hovered} rgbThemeKey={rgbThemeKey} />
            </group>
          ) : (
            <RealNZXTCase
              caseColor={caseColor}
              isWhite={isWhite}
              showGlass={showGlass}
              rgbThemeKey={rgbThemeKey}
              explode={explode}
              hovered={hovered}
            />
          )}
        </Suspense>
      </CaseBoundary>

      {/* Internal components (Motherboard, PSU, etc.) */}
      {children}

      {/* Hover Info Label */}
      {hovered && (
        <PartLabel
          name={spec?.label || data?.name || 'Vỏ Case Gaming'}
          price={data?.price}
          position={[0, 1.35, 0]}
        />
      )}
    </group>
  )
}

try {
  useGLTF.preload('/models/real/nzxt_type_pc_case_fully_functional_and__free.glb')
  useGLTF.preload('/models/real/dream_computer_setup.glb')
  useGLTF.preload('/models/real/lain_li_pc_case.glb')
  useGLTF.preload('/models/real/fractal_design._meshify_c__-__pc_case.glb')
} catch {
  // ignore in non-browser env
}
