import fs from 'fs';

const buf = fs.readFileSync('client/public/models/real/buildcores/ghost_cpu_block.glb');
const chunk0Len = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
const gltf = JSON.parse(jsonStr);

// Mesh [2] is Zylinder-Copper (coldplate contact surface)
const mCopper = gltf.meshes[2];
const accCopper = gltf.accessors[mCopper.primitives[0].attributes.POSITION];
console.log('Copper coldplate min:', accCopper.min);
console.log('Copper coldplate max:', accCopper.max);
// Mesh [3] is Fan_Plastic (pump housing body)
const mBody = gltf.meshes[3];
const accBody = gltf.accessors[mBody.primitives[0].attributes.POSITION];
console.log('Pump body min:', accBody.min);
console.log('Pump body max:', accBody.max);
