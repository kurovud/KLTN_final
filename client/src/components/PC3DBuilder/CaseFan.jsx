/**
 * CaseFan.jsx — Ultra-Photorealistic 3D Gaming PC Fan
 *
 * Upgraded Features:
 * - Direct loading of Real 3D PC Fan GLB model (/models/real/computer_cooler_pc_fan.glb)
 * - Accurate dynamic bounding-box scaling (True 120mm / 140mm size)
 * - Proper X-Y face alignment and Z-thickness orientation
 * - Authentic PBR materials with normal maps, roughness, and subtle ARGB blade lighting
 * - Zero artificial floating rings or pink stickers
 * - Robust Error Boundary with refined procedural fallback
 */
import { Suspense, useMemo, useRef, Component } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RGB_THEMES } from '../../data/pc3dConfig'

class FanErrorBoundary extends Component {
  state = { hasError: false }
  static getDerivedStateFromError() { return { hasError: true } }
  componentDidCatch(err) { console.warn('[CaseFan] Falling back to procedural fan:', err) }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

/** Real Photorealistic 3D PC Fan GLB Model */
function RealFanGLB({
  size = 0.44,
  frameColor = '#141720',
  isWhite = false,
  rgb = true,
  rgbThemeKey = 'solar_flare',
}) {
  const { scene } = useGLTF('/models/real/computer_cooler_pc_fan.glb')
  const theme = RGB_THEMES[rgbThemeKey] || RGB_THEMES.solar_flare
  const whiteMode = isWhite || frameColor?.toLowerCase()?.startsWith('#f') || frameColor === 'white'

  const fanGroup = useMemo(() => {
    const clone = scene.clone(true)
    const effectiveHex = whiteMode ? '#e2e8f0' : '#141722'

    clone.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material = child.material.clone()
        child.castShadow = true
        child.receiveShadow = true
        if (whiteMode) {
          child.material.color = new THREE.Color(effectiveHex)
        } else {
          child.material.color = new THREE.Color('#ffffff')
        }
        child.material.roughness = 0.45
        child.material.metalness = 0.25
        if (rgb && theme?.intensity > 0) {
          // Soft ARGB ambient blade illumination synced with selected theme
          child.material.emissive = new THREE.Color(theme.primary)
          child.material.emissiveIntensity = theme.intensity * 0.28
        }
      }
    })

    // Compute bounding box accurately taking into account all transforms
    clone.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(clone)
    const center = box.getCenter(new THREE.Vector3())
    const sizeVec = box.getSize(new THREE.Vector3())

    // Center clone so its origin is [0, 0, 0]
    clone.position.set(-center.x, -center.y, -center.z)

    const group = new THREE.Group()
    group.add(clone)

    // In computer_cooler_pc_fan.glb, the fan face is in X-Z and thickness is in Y
    // Rotate so thickness is along Z and the fan face is in X-Y
    const isYThickness = sizeVec.y < sizeVec.x && sizeVec.y < sizeVec.z
    if (isYThickness) {
      group.rotation.x = Math.PI / 2
    }

    const faceDim = Math.max(sizeVec.x, isYThickness ? sizeVec.z : sizeVec.y)
    const scaleFactor = faceDim > 0 ? size / faceDim : 1
    group.scale.set(scaleFactor, scaleFactor, scaleFactor)

    return group
  }, [scene, whiteMode, size, rgb, theme])

  return (
    <group>
      <primitive object={fanGroup} />
    </group>
  )
}

/** Procedural Fallback Fan (High-Fidelity, Hollow Duct, Aerodynamic Blades) */
function ProceduralFanFallback({
  size = 0.44,
  speed = 4.2,
  rgb = true,
  rgbThemeKey = 'solar_flare',
  frameColor = '#141720',
  isWhite = false,
}) {
  const rotorRef = useRef()
  const theme = RGB_THEMES[rgbThemeKey] || RGB_THEMES.solar_flare
  const whiteMode = isWhite || frameColor.toLowerCase().startsWith('#f') || frameColor === 'white'
  const R = size * 0.46
  const hubR = size * 0.165
  const depth = size * 0.18

  useFrame((_, delta) => {
    if (rotorRef.current && speed > 0) {
      rotorRef.current.rotation.z += delta * speed
    }
  })

  const bodyColor = whiteMode ? '#e2e8f0' : '#141824'
  const rubberColor = '#0b0f19'
  const badgeColor = whiteMode ? '#cbd5e1' : '#222938'

  return (
    <group>
      {/* Outer Housing Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[R * 0.98, R * 0.96, depth, 36, 1, true]} />
        <meshStandardMaterial
          color={bodyColor}
          roughness={0.35}
          metalness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 4 Corner Rubber Anti-Vibration Pads */}
      {[
        [-size / 2 + 0.038,  size / 2 - 0.038],
        [ size / 2 - 0.038,  size / 2 - 0.038],
        [-size / 2 + 0.038, -size / 2 + 0.038],
        [ size / 2 - 0.038, -size / 2 + 0.038],
      ].map(([cx, cy], i) => (
        <mesh key={`pad-${i}`} position={[cx, cy, 0]}>
          <boxGeometry args={[0.065, 0.065, depth * 0.95]} />
          <meshStandardMaterial color={rubberColor} roughness={0.9} metalness={0.05} />
        </mesh>
      ))}

      {/* 4 Rear Stator Support Struts */}
      {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((angle, i) => (
        <mesh key={`strut-${i}`} position={[0, 0, -depth * 0.42]} rotation={[0, 0, angle]}>
          <boxGeometry args={[R * 0.92, 0.014, depth * 0.10]} />
          <meshStandardMaterial color={bodyColor} roughness={0.4} metalness={0.2} />
        </mesh>
      ))}

      {/* Rotor Assembly with Sickle Blades */}
      <group ref={rotorRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[hubR, hubR, depth * 0.65, 24]} />
          <meshStandardMaterial color={badgeColor} roughness={0.25} metalness={0.4} />
        </mesh>

        {Array.from({ length: 9 }).map((_, i) => {
          const angle = (i / 9) * Math.PI * 2
          return (
            <mesh
              key={`blade-${i}`}
              position={[Math.cos(angle) * (R * 0.52), Math.sin(angle) * (R * 0.52), 0]}
              rotation={[0.3, 0.1, angle + 0.35]}
            >
              <boxGeometry args={[R * 0.62, 0.045, 0.008]} />
              <meshStandardMaterial
                color={whiteMode ? '#ffffff' : '#222938'}
                roughness={0.2}
                metalness={0.1}
                transparent
                opacity={0.92}
              />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}

/** Primary Export: Ultra-Photorealistic CaseFan Component */
export default function CaseFan({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  size = 0.44,
  speed = 4.2,
  rgb = true,
  rgbThemeKey = 'solar_flare',
  frameColor = '#141720',
  isWhite = false,
}) {
  return (
    <group position={position} rotation={rotation}>
      <FanErrorBoundary
        fallback={
          <ProceduralFanFallback
            size={size}
            speed={speed}
            rgb={rgb}
            rgbThemeKey={rgbThemeKey}
            frameColor={frameColor}
            isWhite={isWhite}
          />
        }
      >
        <Suspense
          fallback={
            <ProceduralFanFallback
              size={size}
              speed={speed}
              rgb={rgb}
              rgbThemeKey={rgbThemeKey}
              frameColor={frameColor}
              isWhite={isWhite}
            />
          }
        >
          <RealFanGLB
            size={size}
            frameColor={frameColor}
            isWhite={isWhite}
            rgb={rgb}
            rgbThemeKey={rgbThemeKey}
          />
        </Suspense>
      </FanErrorBoundary>
    </group>
  )
}

try {
  useGLTF.preload('/models/real/computer_cooler_pc_fan.glb')
} catch {
  // ignore in non-browser env
}
