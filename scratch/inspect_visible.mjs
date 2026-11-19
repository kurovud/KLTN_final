import fs from 'fs';

function inspectFilteredBounds(filePath) {
  const buf = fs.readFileSync(filePath);
  const chunk0Len = buf.readUInt32LE(12);
  const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
  const gltf = JSON.parse(jsonStr);

  console.log(`\n=== File: ${filePath} ===`);
  let min = [Infinity, Infinity, Infinity];
  let max = [-Infinity, -Infinity, -Infinity];

  gltf.nodes.forEach(node => {
    if (node.mesh === undefined) return;
    const mesh = gltf.meshes[node.mesh];
    if (node.name && (node.name.includes('BBOX') || node.name.includes('PORT') || node.name.includes('Empty'))) return;
    if (mesh.name && (mesh.name.startsWith('Cube') || mesh.name.includes('BBOX'))) return;

    mesh.primitives.forEach(p => {
      const posAcc = gltf.accessors[p.attributes.POSITION];
      if (!posAcc) return;
      for (let i = 0; i < 3; i++) {
        min[i] = Math.min(min[i], posAcc.min[i] + (node.translation ? node.translation[i] : 0));
        max[i] = Math.max(max[i], posAcc.max[i] + (node.translation ? node.translation[i] : 0));
      }
    });
  });

  const size = max.map((v, i) => Math.round((v - min[i]) * 1000) / 1000);
  const center = max.map((v, i) => Math.round(((v + min[i]) / 2) * 1000) / 1000);
  console.log('True Visible Size:', size);
  console.log('True Visible Center:', center);
}

inspectFilteredBounds('client/public/models/real/buildcores/ghost_radiator_360.glb');
inspectFilteredBounds('client/public/models/real/buildcores/ghost_radiator_240.glb');
inspectFilteredBounds('client/public/models/real/buildcores/ghost_cpu_block.glb');
inspectFilteredBounds('client/public/models/real/buildcores/ghost_120_fan.glb');
inspectFilteredBounds('client/public/models/real/buildcores/ghost_ddr5.glb');
inspectFilteredBounds('client/public/models/real/buildcores/two_slot_ghost_gpu.glb');
inspectFilteredBounds('client/public/models/real/buildcores/atx_ghost_psu.glb');
inspectFilteredBounds('client/public/models/real/buildcores/atx_ghost_mobo.glb');
