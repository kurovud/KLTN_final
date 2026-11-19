import fs from 'fs';

function inspectModel(filePath) {
  const buf = fs.readFileSync(filePath);
  const chunk0Len = buf.readUInt32LE(12);
  const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
  const gltf = JSON.parse(jsonStr);

  console.log('===', filePath, '===');
  console.log('Meshes:', gltf.meshes?.length);
  (gltf.materials || []).forEach((m, idx) => {
    console.log(`Mat [${idx}] ${m.name}: pbr=${JSON.stringify(m.pbrMetallicRoughness)}`);
  });
}

inspectModel('client/public/models/real/computer_cooler_pc_fan.glb');
inspectModel('client/public/models/real/cooler_rbg.glb');
