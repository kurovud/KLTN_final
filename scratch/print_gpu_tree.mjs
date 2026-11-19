import fs from 'fs';

const buf = fs.readFileSync('client/public/models/real/asus_rog_geforce_rtx_4090_v2.0.glb');
const chunk0Len = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
const gltf = JSON.parse(jsonStr);

function printTree(idx, depth = 0) {
  const n = gltf.nodes[idx];
  const ind = '  '.repeat(depth);
  console.log(`${ind}node[${idx}] ${n.name || ''} mesh=${n.mesh} rot=${JSON.stringify(n.rotation)} scale=${JSON.stringify(n.scale)} trans=${JSON.stringify(n.translation)}`);
  (n.children || []).forEach(c => printTree(c, depth + 1));
}

printTree(0);
