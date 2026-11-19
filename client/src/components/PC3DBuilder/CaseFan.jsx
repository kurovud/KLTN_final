/**
 * CaseFan.jsx — Ultra-Photorealistic 3D Gaming PC Fan (BuildCores / Lian Li / NZXT Grade)
 *
 * Anatomical 3D Fan Construction:
 * - True hollow square bezel with cylindrical airflow duct (THREE.Shape with circular hole)
 * - 4-corner dark anti-vibration isolation rubber dampeners with hex mounting screw recesses
 * - 4 aerodynamic rear stator vanes holding the motor assembly
 * - Central motor hub with brushed metallic reflective brand emblem
 * - 9 swept aerodynamic sickle blades with realistic pitch angle (angle of attack)
 * - High-end frosted light-transmitting PBR material (meshPhysicalMaterial with transmission)
 * - Dual-zone ARGB illumination: inner hub core glow + outer intake halo ring
 * - Smooth 60fps rotation via useFrame
 */
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RGB_THEMES } from '../../data/pc3dConfig'

/** Create a hollow square fan frame with rounded corners and circular airflow duct */
function createFanFrameShape(size, innerRadius, cornerRadius = 0.035) {
  const shape = new THREE.Shape()
  const h = size / 2

  // Outer rounded square contour
  shape.moveTo(-h + cornerRadius, -h)
  shape.lineTo(h - cornerRadius, -h)
  shape.quadraticCurveTo(h, -h, h, -h + cornerRadius)
  shape.lineTo(h, h - cornerRadius)
  shape.quadraticCurveTo(h, h, h - cornerRadius, h)
  shape.lineTo(-h + cornerRadius, h)
  shape.quadraticCurveTo(-h, h, -h, h - cornerRadius)
  shape.lineTo(-h, -h + cornerRadius)
  shape.quadraticCurveTo(-h, -h, -h + cornerRadius, -h)

  // Circular inner hole (airflow duct) — makes the center 100% HOLLOW and transparent!
  const hole = new THREE.Path()
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true)
  shape.holes.push(hole)

  return shape
}

/** Create realistic curved sickle-blade 2D airfoil profile */
function createFanBladeShape(innerR, outerR) {
  const shape = new THREE.Shape()
  const sweepAngle = 0.50
  const innerSpan = 0.20

  shape.moveTo(innerR * Math.cos(-innerSpan), innerR * Math.sin(-innerSpan))
  shape.quadraticCurveTo(
    (innerR + outerR) * 0.48, innerR * 0.38,
    outerR * Math.cos(sweepAngle), outerR * Math.sin(sweepAngle)
  )
  shape.absarc(0, 0, outerR, sweepAngle, sweepAngle + 0.16, false)
  shape.quadraticCurveTo(
    (innerR + outerR) * 0.52, outerR * 0.14,
    innerR * Math.cos(innerSpan), innerR * Math.sin(innerSpan)
  )
  shape.absarc(0, 0, innerR, innerSpan, -innerSpan, true)
  return shape
}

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
  const rotorRef = useRef()
  const theme = RGB_THEMES[rgbThemeKey] || RGB_THEMES.solar_flare

  // Determine colorway
  const whiteMode = isWhite || frameColor.toLowerCase().startsWith('#f') || frameColor === 'white'
  const R = size * 0.46
  const hubR = size * 0.165
  const depth = size * 0.11

  // Continuous smooth 60fps blade rotation
  useFrame((_, delta) => {
    if (rotorRef.current && speed > 0) {
      rotorRef.current.rotation.z += delta * speed
    }
  })

  // Pre-generate extruded hollow frame geometry
  const frameGeo = useMemo(() => {
    const shape = createFanFrameShape(size, R, 0.03)
    return new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.005,
      bevelThickness: 0.005,
    })
  }, [size, R, depth])

  // Pre-generate extruded blade geometry
  const bladeGeo = useMemo(() => {
    const shape = createFanBladeShape(hubR * 0.96, R * 0.94)
    return new THREE.ExtrudeGeometry(shape, {
      depth: depth * 0.30,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.002,
      bevelThickness: 0.002,
    })
  }, [hubR, R, depth])

  const bodyColor = whiteMode ? '#f8fafc' : '#141824'
  const rubberColor = '#0b0f19'
  const badgeColor = whiteMode ? '#e2e8f0' : '#222938'

  return (
    <group position={position} rotation={rotation}>
      {/* ── 1. FAN HOUSING / COWL (Stationary & 100% Hollow Duct) ────── */}
      <group position={[0, 0, -depth / 2]}>
        {/* Hollow Frame (Extruded shape with circular center hole) */}
        <mesh geometry={frameGeo} position={[0, 0, -depth / 2]}>
          <meshStandardMaterial
            color={bodyColor}
            roughness={whiteMode ? 0.28 : 0.40}
            metalness={whiteMode ? 0.12 : 0.25}
          />
        </mesh>

        {/* Circular Inner Intake Cowl Horn (Bevel lip) */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[R * 0.98, R * 0.96, depth, 48, 1, true]} />
          <meshStandardMaterial
            color={bodyColor}
            roughness={0.25}
            metalness={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* 4 Corner Anti-Vibration Dark Rubber Dampening Pads */}
        {[
          [-size / 2 + 0.038,  size / 2 - 0.038],
          [ size / 2 - 0.038,  size / 2 - 0.038],
          [-size / 2 + 0.038, -size / 2 + 0.038],
          [ size / 2 - 0.038, -size / 2 + 0.038],
        ].map(([cx, cy], i) => (
          <group key={`corner-pad-${i}`} position={[cx, cy, 0]}>
            {/* Rubber pad block */}
            <mesh>
              <boxGeometry args={[0.065, 0.065, depth * 1.02]} />
              <meshStandardMaterial color={rubberColor} roughness={0.92} metalness={0.04} />
            </mesh>
            {/* Hex mounting screw socket */}
            <mesh position={[0, 0, depth * 0.45]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.015, 0.015, depth * 0.2, 8]} />
              <meshStandardMaterial color="#000000" metalness={0.95} roughness={0.15} />
            </mesh>
          </group>
        ))}

        {/* 4 Rear Stator Support Vanes (Curved struts holding motor hub) */}
        {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((angle, i) => (
          <mesh
            key={`stator-${i}`}
            position={[0, 0, -depth * 0.45]}
            rotation={[0, 0, angle]}
          >
            <boxGeometry args={[R * 0.94, 0.016, depth * 0.12]} />
            <meshStandardMaterial color={bodyColor} roughness={0.4} metalness={0.2} />
          </mesh>
        ))}

        {/* Rear Motor Housing Backplate */}
        <mesh position={[0, 0, -depth * 0.48]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[hubR * 0.98, hubR * 0.98, depth * 0.18, 32]} />
          <meshStandardMaterial color={bodyColor} roughness={0.35} metalness={0.3} />
        </mesh>

        {/* Outer Cowl ARGB Halo Ring */}
        {rgb && theme?.intensity > 0 && (
          <mesh position={[0, 0, depth * 0.51]}>
            <torusGeometry args={[R * 0.95, 0.009, 16, 64]} />
            <meshStandardMaterial
              color={theme.primary}
              emissive={theme.primary}
              emissiveIntensity={theme.intensity * 0.95}
              toneMapped={false}
            />
          </mesh>
        )}
      </group>

      {/* ── 2. ROTOR (Spinning Assembly: Center Hub + 9 Translucent Sickle Blades) ─ */}
      <group ref={rotorRef} position={[0, 0, 0]}>
        {/* Central Motor Hub Cylinder */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[hubR, hubR, depth * 0.72, 32]} />
          <meshStandardMaterial
            color={whiteMode ? '#ffffff' : '#1a2230'}
            roughness={0.25}
            metalness={0.4}
          />
        </mesh>

        {/* Front Metallic Brand Badge with Concentric Pattern */}
        <mesh position={[0, 0, depth * 0.38]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[hubR * 0.78, hubR * 0.78, 0.005, 32]} />
          <meshStandardMaterial
            color={badgeColor}
            metalness={0.92}
            roughness={0.12}
          />
        </mesh>

        {/* Inner Hub ARGB Core Glow Diffuser */}
        {rgb && theme?.intensity > 0 && (
          <mesh position={[0, 0, depth * 0.36]}>
            <torusGeometry args={[hubR * 0.80, 0.008, 16, 36]} />
            <meshStandardMaterial
              color={theme.secondary || theme.primary}
              emissive={theme.secondary || theme.primary}
              emissiveIntensity={theme.intensity * 0.85}
              toneMapped={false}
            />
          </mesh>
        )}

        {/* 9x Aerodynamic Sickle Blades with Translucent ARGB Light Diffusion */}
        {Array.from({ length: 9 }).map((_, i) => {
          const bladeAngle = (i / 9) * Math.PI * 2
          return (
            <group
              key={`blade-${i}`}
              rotation={[0, 0, bladeAngle]}
            >
              <group
                rotation={[0.34, 0.12, 0]} // Realistic aerodynamic blade pitch
                position={[0, 0, -depth * 0.05]}
              >
                <mesh geometry={bladeGeo}>
                  <meshPhysicalMaterial
                    color={whiteMode ? '#ffffff' : (rgb && theme?.intensity > 0 ? '#cbd5e1' : '#334155')}
                    emissive={rgb && theme?.intensity > 0 ? theme.primary : '#000000'}
                    emissiveIntensity={rgb && theme?.intensity > 0 ? theme.intensity * 0.25 : 0}
                    roughness={0.16}
                    metalness={0.08}
                    transmission={whiteMode ? 0.72 : 0.50}
                    thickness={0.035}
                    transparent={true}
                    opacity={0.92}
                  />
                </mesh>
              </group>
            </group>
          )
        })}
      </group>
    </group>
  )
}
