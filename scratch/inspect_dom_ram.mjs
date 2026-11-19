import fs from 'fs';
const buf = fs.readFileSync('client/public/models/real/corsair_dominator_rgb_ram.glb');
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
console.log('Dominator meshes:', json.meshes?.map(m => m.name));
console.log('Dominator materials:', json.materials?.map(m => m.name));
