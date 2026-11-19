import { writeFileSync, mkdirSync } from 'fs'

async function downloadAndVerify() {
  const parts = [
    'atx_ghost_mobo.glb',
    'atx_ghost_psu.glb',
    'ghost_120_fan.glb',
    'ghost_140_fan.glb',
    'ghost_cpu_block.glb',
    'ghost_ddr5.glb',
    'ghost_radiator_120.glb',
    'ghost_radiator_140.glb',
    'ghost_radiator_240.glb',
    'ghost_radiator_280.glb',
    'ghost_radiator_360.glb',
    'ghost_radiator_420.glb',
    'two_slot_ghost_gpu.glb'
  ]

  mkdirSync('scratch/buildcores_models', { recursive: true })

  for (const p of parts) {
    const url = `https://static.buildcores.com/3d-assets/ghost-parts/${p}`
    const res = await fetch(url)
    const buf = Buffer.from(await res.arrayBuffer())
    const magic = buf.subarray(0, 4).toString('ascii')
    console.log(p, '=> Magic:', magic, 'Size:', buf.length, 'bytes')
    if (magic === 'glTF') {
      writeFileSync(`scratch/buildcores_models/${p}`, buf)
    }
  }
}

downloadAndVerify().catch(console.error)
