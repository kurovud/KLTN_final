import fs from 'fs';

function inspectMaterials(filePath) {
  const buf = fs.readFileSync(filePath);
  const chunk0Len = buf.readUInt32LE(12);
  const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
  const gltf = JSON.parse(jsonStr);
  console.log('=== Materials in', filePath, '===');
  (gltf.materials || []).forEach((m, idx) => {
    console.log(`Mat [${idx}] ${m.name}: baseColorFactor=${JSON.stringify(m.pbrMetallicRoughness?.baseColorFactor)}`);
  });
  console.log('Meshes:');
  gltf.meshes.forEach((m, idx) => {
    const p = m.primitives[0];
    console.log(`Mesh [${idx}] ${m.name}: mat=${p?.material} (${gltf.materials?.[p?.material]?.name})`);
  });
}

inspectMaterials('client/public/models/real/buildcores/ghost_radiator_360.glb');
inspectMaterials('client/public/models/real/buildcores/ghost_cpu_block.glb');
