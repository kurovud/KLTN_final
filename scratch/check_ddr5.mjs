import fs from 'fs';

const buf = fs.readFileSync('client/public/models/real/buildcores/ghost_ddr5.glb');
const chunk0Len = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
const gltf = JSON.parse(jsonStr);

gltf.meshes.forEach((m, idx) => {
  const acc = gltf.accessors[m.primitives[0].attributes.POSITION];
  console.log(`DDR5 Mesh [${idx}] ${m.name}: min=${acc.min}, max=${acc.max}`);
});
