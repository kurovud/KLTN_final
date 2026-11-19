import fs from 'fs';
import path from 'path';

// Let's inspect the primitive bounds of each mesh in ghost_radiator_360.glb
function inspectMeshBounds(filePath) {
  const buf = fs.readFileSync(filePath);
  const chunk0Len = buf.readUInt32LE(12);
  const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
  const gltf = JSON.parse(jsonStr);

  console.log(`\n=== File: ${path.basename(filePath)} ===`);
  gltf.meshes.forEach((m, idx) => {
    console.log(`Mesh [${idx}] ${m.name || 'unnamed'}:`);
    m.primitives.forEach((p, pIdx) => {
      const posAcc = gltf.accessors[p.attributes.POSITION];
      if (posAcc) {
        const min = posAcc.min.map(v => Math.round(v * 1000) / 1000);
        const max = posAcc.max.map(v => Math.round(v * 1000) / 1000);
        const size = max.map((v, i) => Math.round((v - min[i]) * 1000) / 1000);
        console.log(`  prim[${pIdx}] pos min: [${min}], max: [${max}], size: [${size}]`);
      }
    });
  });
}

inspectMeshBounds('scratch/buildcores_models/ghost_radiator_360.glb');
inspectMeshBounds('scratch/buildcores_models/ghost_cpu_block.glb');
inspectMeshBounds('scratch/buildcores_models/ghost_120_fan.glb');
inspectMeshBounds('scratch/buildcores_models/two_slot_ghost_gpu.glb');
inspectMeshBounds('scratch/buildcores_models/atx_ghost_psu.glb');
