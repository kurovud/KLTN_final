/**
 * FitGLB.jsx — Ultra-Fast, Zero-Lag PBR GLB Model Loader & Color Adapter
 *
 * Performance Hardening:
 * - NEVER triggers `material.needsUpdate = true` on hover/select/color change, avoiding WebGL shader recompiles.
 * - Single bounding-box computation cached in useMemo (no per-frame attribute scans).
 * - Real-time ARGB emissive lighting synced with selected RGB theme.
 * - Graceful fallback to procedural/component meshes if GLB cannot load.
 */
import { Suspense, useEffect, useMemo, useContext, Component, createContext } from 'react'
import { useGLTF } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RGB_THEMES } from '../../data/pc3dConfig.js'
import { orientList } from '../../data/realModels.js'

export const PartStateContext = createContext({ selected: false, xray: false })

const AXIS = {
  x: new THREE.Vector3(1, 0, 0),
  y: new THREE.Vector3(0, 1, 0),
  z: new THREE.Vector3(0, 0, 1)
}
const AXIS_IDX = { x: 0, y: 1, z: 2 }

class GLBBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(err) { console.warn('[FitGLB] failed to load model:', this.props.url, err) }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function buildQuaternion(list) {
  const q = new THREE.Quaternion()
  for (const [axis, deg] of list) {
    if (!deg) continue
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(AXIS[axis], THREE.MathUtils.degToRad(deg)))
  }
  return q
}

const HL = new THREE.Color('#22d3ee')

function Inner({ spec, vertical, rgbThemeKey, hovered }) {
  const { scene } = useGLTF(spec.url)
  const { gl } = useThree()
  const { selected, xray } = useContext(PartStateContext)
  const theme = RGB_THEMES[rgbThemeKey] || RGB_THEMES.solar_flare

  const orientKey = JSON.stringify(orientList(spec, vertical))

  const built = useMemo(() => {
    const clone = scene.clone(true)
    const maxAniso = Math.min(gl?.capabilities?.getMaxAnisotropy?.() || 8, 8)

    const isBuildCores = /buildcores/i.test(spec.url)
    clone.traverse((o) => {
      if (!o.isMesh) return
      // Hide BuildCores helper collision / port / bbox boxes only for BuildCores models
      if (isBuildCores && /^(RADIATOR_BBOX|CPU_BLOCK_MOUNT|.*PORT|GHOST_GPU_EXTENSION|RADIATOR_CASE_FAN)/i.test(o.name)) {
        o.visible = false
        return
      }
      o.castShadow = true
      o.receiveShadow = true

      const fix = (m) => {
        const c = m.clone()
        ;['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'].forEach((k) => {
          if (c[k]) { c[k].anisotropy = maxAniso }
        })
        c.userData._baseEmissive = c.emissive ? c.emissive.clone() : new THREE.Color(0, 0, 0)
        c.userData._baseIntensity = c.emissiveIntensity ?? 1
        c.userData._baseOpacity = c.opacity ?? 1
        c.userData._baseTransparent = c.transparent ?? false
        c.userData._isRGB = /rgb|led|light|glow|neon|diffuser|corsair|strix/i.test(`${o.name} ${m.name}`)
        return c
      }

      o.material = Array.isArray(o.material) ? o.material.map(fix) : fix(o.material)
    })

    const inner = new THREE.Group()
    inner.quaternion.copy(buildQuaternion(orientList(spec, vertical)))
    inner.add(clone)
    inner.updateMatrixWorld(true)

    const box = new THREE.Box3()
    inner.traverse((o) => {
      if (o.isMesh && o.visible) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
        const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)
        box.union(b)
      }
    })
    if (box.isEmpty()) {
      box.setFromObject(inner)
    }
    const size = box.getSize(new THREE.Vector3())
    const dim = size.getComponent(AXIS_IDX[spec.fitAxis])
    const scale = dim > 0 ? spec.fitSize / dim : 1
    const c = box.getCenter(new THREE.Vector3())

    let p
    switch (spec.anchor) {
      case 'backCenter': p = new THREE.Vector3(c.x, c.y, box.min.z); break
      case 'bottomCenter': p = new THREE.Vector3(c.x, box.min.y, c.z); break
      default: p = c
    }
    const off = spec.offset || [0, 0, 0]
    const position = p.multiplyScalar(-scale).add(new THREE.Vector3(...off))

    return {
      inner,
      scale,
      position,
      size: size.clone().multiplyScalar(scale),
      center: c.clone().sub(p).multiplyScalar(scale),
    }
  }, [scene, gl, spec.url, spec.fitAxis, spec.fitSize, spec.anchor, orientKey])

  // Instant zero-lag material updates: NO m.needsUpdate = true!
  useEffect(() => {
    if (!built?.inner) return
    built.inner.traverse((o) => {
      if (!o.isMesh || !o.material) return
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      mats.forEach((m) => {
        if (!m.emissive) return

        if (m.userData._isRGB && theme.intensity > 0) {
          m.emissive.set(theme.primary)
          m.emissiveIntensity = theme.intensity * 0.95
          m.toneMapped = false
        } else {
          m.emissive.copy(m.userData._baseEmissive)
          m.emissiveIntensity = m.userData._baseIntensity
        }

        if (selected || hovered) {
          m.emissive.lerp(HL, selected ? 0.45 : 0.25)
          m.emissiveIntensity = Math.max(m.emissiveIntensity, selected ? 0.6 : 0.3)
        }

        if (xray) {
          m.transparent = true
          m.opacity = 0.22
          m.depthWrite = false
        } else {
          m.transparent = m.userData._baseTransparent
          m.opacity = m.userData._baseOpacity
          m.depthWrite = true
        }
      })
    })
  }, [built, theme, selected, hovered, xray])

  return (
    <group position={built.position} scale={built.scale}>
      <primitive object={built.inner} />
    </group>
  )
}

export default function FitGLB({ spec, vertical = false, rgbThemeKey, hovered = false, fallback = null }) {
  if (!spec?.url) return fallback
  return (
    <GLBBoundary url={spec.url} fallback={fallback}>
      <Suspense fallback={fallback}>
        <Inner spec={spec} vertical={vertical} rgbThemeKey={rgbThemeKey} hovered={hovered} />
      </Suspense>
    </GLBBoundary>
  )
}

export function preloadRealModels(urls) {
  urls.forEach((u) => {
    try { useGLTF.preload(u) } catch { /* ignore */ }
  })
}
