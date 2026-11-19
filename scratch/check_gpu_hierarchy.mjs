import * as THREE from 'three';
import fs from 'fs';

// Let's inspect the primitive bounds of each mesh in asus_rog_geforce_rtx_4090_v2.0.glb
const buf = fs.readFileSync('client/public/models/real/asus_rog_geforce_rtx_4090_v2.0.glb');
const chunk0Len = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
const gltf = JSON.parse(jsonStr);

// Look at the root nodes
console.log('Scenes:', gltf.scenes);
const rootNodes = gltf.scenes[0].nodes;
console.log('Root nodes:', rootNodes);
rootNodes.forEach(idx => {
  const n = gltf.nodes[idx];
  console.log(`Root node [${idx}] ${n.name}: children=${n.children?.length}, rot=${JSON.stringify(n.rotation)}, scale=${JSON.stringify(n.scale)}`);
});
