import fs from 'fs';
const buf = fs.readFileSync('client/public/models/real/m1000_inspired_by_corsair_hx1000_free.glb');
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
console.log('nodes:', JSON.stringify(json.nodes, null, 2));
