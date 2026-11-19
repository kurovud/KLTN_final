import fs from 'fs';
const buf = fs.readFileSync('client/public/models/real/buildcores/ghost_120_fan.glb');
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
console.log('Buildcores fan nodes:', json.nodes.map(n => n.name));
console.log('materials:', json.materials.map(m => m.name));
