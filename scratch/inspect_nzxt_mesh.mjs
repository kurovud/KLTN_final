import fs from 'fs';
const buf = fs.readFileSync('client/public/models/real/nzxt_type_pc_case_fully_functional_and__free.glb');
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
console.log('Meshes:', json.meshes?.map(m => m.name));
