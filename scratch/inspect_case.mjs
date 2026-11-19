import fs from 'fs';

function inspectCase(filePath) {
  const buf = fs.readFileSync(filePath);
  const chunk0Len = buf.readUInt32LE(12);
  const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
  const gltf = JSON.parse(jsonStr);

  console.log('=== Case Materials in', filePath, '===');
  gltf.materials.forEach((m, idx) => {
    console.log(`Mat [${idx}] ${m.name}: pbr=${JSON.stringify(m.pbrMetallicRoughness)}`);
  });
  console.log('Meshes count:', gltf.meshes.length);
}

inspectCase('client/public/models/real/nzxt_type_pc_case_fully_functional_and__free.glb');
