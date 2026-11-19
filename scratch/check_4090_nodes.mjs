import fs from 'fs';

// Look at the meshes in asus_rog_geforce_rtx_4090_v2.0.glb
const buf = fs.readFileSync('client/public/models/real/asus_rog_geforce_rtx_4090_v2.0.glb');
const chunk0Len = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
const gltf = JSON.parse(jsonStr);

console.log('Meshes in RTX 4090:');
gltf.meshes.forEach((m, idx) => {
  console.log(`Mesh [${idx}] ${m.name}`);
});
console.log('Nodes in RTX 4090:');
gltf.nodes.forEach((n, idx) => {
  if (n.mesh !== undefined) {
    console.log(`Node [${idx}] ${n.name}: mesh=${n.mesh}, trans=${JSON.stringify(n.translation)}, rot=${JSON.stringify(n.rotation)}, scale=${JSON.stringify(n.scale)}`);
  }
});
