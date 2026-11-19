async function testGhostParts() {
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

  for (const p of parts) {
    const url = `https://static.buildcores.com/3d-assets/ghost-parts/${p}`
    const res = await fetch(url)
    console.log(p, '=> Status:', res.status, 'Content-Length:', res.headers.get('content-length'))
  }
}
testGhostParts()
