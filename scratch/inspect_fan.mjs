import fs from 'fs';

function inspectFan(filePath) {
  const buf = fs.readFileSync(filePath);
  const chunk0Len = buf.readUInt32LE(12);
  const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
  const gltf = JSON.parse(jsonStr);

  console.log('=== Fan in', filePath, '===');
  gltf.meshes.forEach((m, idx) => {
    console.log(`Mesh [${idx}] ${m.name}: prims=${m.primitives.length}`);
  });
  gltf.materials.forEach((m, idx) => {
    console.log(`Mat [${idx}] ${m.name}: pbr=${JSON.stringify(m.pbrMetallicRoughness)}`);
  });
}

inspectFan('client/public/models/real/buildcores/ghost_120_fan.glb');
inspectFan('client/public/models/real/buildcores/ghost_140_fan.glb');
