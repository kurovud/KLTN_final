import fs from 'fs';

// Check visible geometry vertex ranges for ghost_radiator_360.glb
const buf = fs.readFileSync('client/public/models/real/buildcores/ghost_radiator_360.glb');
const chunk0Len = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
const gltf = JSON.parse(jsonStr);

// Look at Mesh [2] Zylinder-Radiator:
const m2 = gltf.meshes[2];
const acc = gltf.accessors[m2.primitives[0].attributes.POSITION];
console.log('Radiator body min:', acc.min);
console.log('Radiator body max:', acc.max);
// min: [-0.198, 0, -0.019], max: [0.199, 0.121, 0.039]
// Size in X: 0.397 (length: 397mm)
// Size in Y: 0.121 (width: 121mm)
// Size in Z: 0.058 (thickness: 58mm)
// In our case coordinate system:
// +X = front, -X = rear
// +Y = up
// +Z = glass side panel (depth)
// Top radiator mounted on roof:
// Length along X (from rear to front: -X to +X): Size in X = 0.397
// Width along Z (from back tray to glass side): Size in Y or Z
// Thickness along Y (vertical drop from ceiling): Size in Z or Y
