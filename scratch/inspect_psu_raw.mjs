import fs from 'fs';
const buf = fs.readFileSync('client/public/models/real/m1000_inspired_by_corsair_hx1000_free.glb');
// find JSON chunk
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
console.log('Nodes count:', json.nodes?.length);
const meshNodes = (json.nodes || []).filter(n => n.mesh !== undefined).map(n => n.name);
console.log('Mesh nodes:', meshNodes.slice(0, 10));
