import fs from 'fs';
const buf = fs.readFileSync('client/public/models/real/cooler_rbg.glb');
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
console.log('nodes:', (json.nodes || []).map(n => ({ name: n.name, mesh: n.mesh, children: n.children })));
console.log('materials:', json.materials?.map(m => m.name));
