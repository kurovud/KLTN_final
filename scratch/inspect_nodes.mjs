import fs from 'fs';

function inspectGltfNodes(filePath) {
  const buf = fs.readFileSync(filePath);
  const chunk0Len = buf.readUInt32LE(12);
  const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
  const gltf = JSON.parse(jsonStr);
  console.log('===', filePath, '===');
  console.log('Nodes:');
  gltf.nodes.forEach((n, idx) => {
    console.log(`  node[${idx}] ${n.name || 'unnamed'}: mesh=${n.mesh}, matrix=${n.matrix ? 'yes' : 'no'}, scale=${JSON.stringify(n.scale)}, trans=${JSON.stringify(n.translation)}`);
  });
  console.log('Meshes count:', gltf.meshes.length);
  if (gltf.meshes[0]) {
    console.log('Mesh 0 primitives:', gltf.meshes[0].primitives.length);
  }
}

inspectGltfNodes('scratch/buildcores_models/ghost_radiator_360.glb');
inspectGltfNodes('scratch/buildcores_models/ghost_cpu_block.glb');
