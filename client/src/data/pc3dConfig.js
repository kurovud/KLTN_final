/**
 * pc3dConfig.js — Exact Anatomical Coordinates (BuildCores Specification)
 *
 * Case Interior Bounds:
 *   X: -1.1 (Rear panel) to +1.1 (Front panel) [Width = 2.2]
 *   Y: -1.25 (Floor) to +1.25 (Roof)           [Height = 2.5]
 *   Z: -0.65 (Back tray) to +0.65 (Glass side) [Depth = 1.3]
 */

export const CASE_DIMS = {
  width: 2.2,
  height: 2.5,
  depth: 1.3,
  psuHeight: 0.55,
}

// Back tray plate is at Z = -0.60.
// Motherboard is mounted on 0.04 standoffs at Z = -0.56 (NO FLOATING GAP!).
export const MB_POSITION = [-0.18, 0.22, -0.54]
export const MB_DIMS = {
  'ATX':       { w: 1.30, h: 1.50 },
  'Micro-ATX': { w: 1.30, h: 1.30 },
  'Mini-ITX':  { w: 0.95, h: 0.95 },
  default:     { w: 1.30, h: 1.30 },
}

// Local slots on the motherboard face (MB surface is at local Z = 0)
export const MB_LOCAL_SLOTS = {
  cpu:       [-0.15, 0.22, 0.02],
  ramStart:  [0.18, 0.22, 0.02],
  pcieSlot:  [-0.08, -0.28, 0.02],
  m2Slot:    [-0.08, -0.04, 0.015],
}

// Radiator is mounted INSIDE THE ROOF (Y = 1.08, inside case height 1.25, NEVER CLIPPING ROOF!)
export const TOP_RADIATOR_POS = [0, 1.08, 0]

// Pre-installed Case Fans:
// - Rear exhaust: on rear panel at X = -1.02
// - Dual-chamber Side Intake: on side bracket at X = 0.65, Z = -0.45 (BuildCores TUF GT502 / O11 style!)
export const CASE_FAN_POSITIONS = {
  rear: [-1.02, 0.52, -0.15],
  sideIntake: [
    [0.72,  0.58, -0.48],
    [0.72,  0.08, -0.48],
    [0.72, -0.42, -0.48],
  ]
}

export const PSU_POS = [-0.52, -0.96, 0]

export const GPU_SPECS = {
  dualFan:   { length: 1.30, height: 0.50, thickness: 0.24, fans: 2 },
  tripleFan: { length: 1.65, height: 0.52, thickness: 0.26, fans: 3 },
}

// BuildCores Synchronized RGB Color Themes
export const RGB_THEMES = {
  'cyberpunk': {
    name: 'Cyberpunk',
    primary: '#00f0ff',
    secondary: '#ff007f',
    emissive: '#00f0ff',
    intensity: 3.2,
    accent: '#ffe600'
  },
  'vaporwave': {
    name: 'Vapor Wave',
    primary: '#a855f7',
    secondary: '#ec4899',
    emissive: '#c084fc',
    intensity: 2.8,
    accent: '#38bdf8'
  },
  'ice_cyan': {
    name: 'Ice Frost',
    primary: '#38bdf8',
    secondary: '#e0f2fe',
    emissive: '#0ea5e9',
    intensity: 3.2,
    accent: '#ffffff'
  },
  'matrix_green': {
    name: 'Razer Green',
    primary: '#22c55e',
    secondary: '#15803d',
    emissive: '#10b981',
    intensity: 3.0,
    accent: '#4ade80'
  },
  'solar_flare': {
    name: 'Solar Flare',
    primary: '#f97316',
    secondary: '#ef4444',
    emissive: '#fb923c',
    intensity: 3.0,
    accent: '#facc15'
  },
  'pure_white': {
    name: 'Clean White',
    primary: '#f8fafc',
    secondary: '#cbd5e1',
    emissive: '#ffffff',
    intensity: 2.2,
    accent: '#94a3b8'
  },
  'stealth': {
    name: 'Stealth Black',
    primary: '#1e293b',
    secondary: '#0f172a',
    emissive: '#000000',
    intensity: 0.0,
    accent: '#334155'
  }
}

/**
 * Photorealistic 3D Model Registry (GLTF/GLB Assets with PBR Materials)
 * Maps component types and product names/SKUs to high-detail .glb model assets.
 */
export const REALISTIC_MODEL_REGISTRY = {
  gpu: {
    default: {
      modelUrl: '/models/gpu/rtx4090_strix.glb',
      name: 'ASUS ROG Strix GeForce RTX 4090 24GB Gaming OC',
      scale: [1, 1, 1],
      rotation: [0, 0, 0],
      position: [0, 0, 0],
      verticalPosition: [0, 0, 0],
      verticalRotation: [Math.PI / 2, 0, 0],
      rgbKeywords: ['rgb', 'led', 'logo', 'strip', 'glow', 'strix'],
    },
    '4090': {
      modelUrl: '/models/gpu/rtx4090_strix.glb',
      name: 'ASUS ROG Strix GeForce RTX 4090 OC',
      scale: [1, 1, 1],
      rgbKeywords: ['rgb', 'led', 'logo', 'strip', 'glow', 'strix'],
    },
    '4080': {
      modelUrl: '/models/gpu/rtx4090_strix.glb',
      name: 'GeForce RTX 4080 Super Tri-Fan',
      scale: [0.96, 0.96, 0.96],
      rgbKeywords: ['rgb', 'led', 'logo', 'strip'],
    },
    '4070': {
      modelUrl: '/models/gpu/rtx4090_strix.glb',
      name: 'GeForce RTX 4070 Ti Super Dual/Tri-Fan',
      scale: [0.92, 0.92, 0.92],
      rgbKeywords: ['rgb', 'led', 'logo'],
    }
  },

  motherboard: {
    default: {
      modelUrl: '/models/motherboard/rog_maximus_z790.glb',
      name: 'ASUS ROG Maximus Z790 HERO / Formula',
      scale: [1, 1, 1],
      position: [0, 0, 0],
      rgbKeywords: ['rgb', 'led', 'logo', 'vrm', 'aura'],
    },
    'z790': {
      modelUrl: '/models/motherboard/rog_maximus_z790.glb',
      name: 'ASUS ROG Maximus Z790 Formula',
      scale: [1, 1, 1],
      rgbKeywords: ['rgb', 'led', 'logo', 'vrm'],
    },
    'b760': {
      modelUrl: '/models/motherboard/rog_maximus_z790.glb',
      name: 'ASUS ROG Strix B760-A Gaming WiFi',
      scale: [1, 1, 1],
      rgbKeywords: ['rgb', 'led'],
    }
  },

  ram: {
    default: {
      modelUrl: '/models/ram/trident_z5.glb',
      name: 'G.SKILL Trident Z5 RGB DDR5 32GB (2x16GB)',
      scale: [1, 1, 1],
      rgbKeywords: ['rgb', 'led', 'diffuser', 'lightbar', 'light'],
    },
    'trident': {
      modelUrl: '/models/ram/trident_z5.glb',
      name: 'G.SKILL Trident Z5 RGB DDR5',
      scale: [1, 1, 1],
      rgbKeywords: ['rgb', 'led', 'diffuser'],
    },
    'dominator': {
      modelUrl: '/models/ram/trident_z5.glb',
      name: 'Corsair Dominator Titanium DDR5',
      scale: [1, 1, 1],
      rgbKeywords: ['rgb', 'led', 'lightbar'],
    }
  },

  cpu_cooler: {
    default: {
      modelUrl: '/models/cooler/kraken_elite_360.glb',
      name: 'NZXT Kraken Elite 360 RGB LCD AIO Cooler',
      scale: [1, 1, 1],
      position: [0, 0, 0],
      rgbKeywords: ['rgb', 'led', 'ring', 'fan', 'blade', 'lcd'],
    }
  },

  case: {
    default: {
      modelUrl: '/models/case/hyte_y70_touch.glb',
      name: 'HYTE Y70 Touch Snow White Dual Chamber Case',
      scale: [1, 1, 1],
      position: [0, 0, 0],
      rgbKeywords: ['rgb', 'led', 'screen', 'touch'],
    }
  }
}

/**
 * Helper to resolve realistic 3D model configuration for a product
 */
export function getRealisticModelConfig(componentType, product) {
  if (!componentType) return null

  // Only load external GLB if an explicit production model URL is specified on the product
  if (product?.model3dUrl || product?.specs?.model3dUrl) {
    const reg = REALISTIC_MODEL_REGISTRY[componentType]
    return {
      ...(reg?.default || {}),
      modelUrl: product.model3dUrl || product.specs.model3dUrl,
      name: product.name || reg?.default?.name,
    }
  }

  // Return null so the fully-sculpted, anatomically-accurate component models with 2048x2048 PBR textures render cleanly
  return null
}

