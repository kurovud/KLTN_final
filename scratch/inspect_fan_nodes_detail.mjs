import fs from 'fs';
const buf = fs.readFileSync('client/public/models/real/computer_cooler_pc_fan.glb');
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
console.log('nodes:', JSON.stringify(json.nodes, null, 2));
console.log('meshes:', JSON.stringify(json.meshes, null, 2));
