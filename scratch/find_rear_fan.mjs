import fs from 'fs';
const buf = fs.readFileSync('client/public/models/real/nzxt_type_pc_case_fully_functional_and__free.glb');
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
const binBuf = buf.subarray(28 + jsonLen);

// Object_1 or chassis mesh
const mesh = json.meshes[1]; // chassis
const prim = mesh.primitives[0];
const posAcc = json.accessors[prim.attributes.POSITION];
const posBv = json.bufferViews[posAcc.bufferView];
const byteOffset = (posBv.byteOffset || 0) + (posAcc.byteOffset || 0);

const positions = [];
for (let i = 0; i < posAcc.count; i++) {
  const x = binBuf.readFloatLE(byteOffset + i * 12);
  const y = binBuf.readFloatLE(byteOffset + i * 12 + 4);
  const z = binBuf.readFloatLE(byteOffset + i * 12 + 8);
  positions.push([x, y, z]);
}

// Convert to CaseModel world coordinates:
// clone.position.set(0.8934, -12.1355, 9.0857)
// rotation Y = Math.PI: (x, y, z) -> (-x, y, -z)
// scale = 2.45 / 47.78 = 0.05127668
const scale = 2.45 / 47.78;
const worldPos = positions.map(([x, y, z]) => {
  const cx = x + 0.8934;
  const cy = y - 12.1355;
  const cz = z + 9.0857;
  return [-cx * scale, cy * scale, -cz * scale];
});

// Rear wall is at min X (approx -0.95 to -1.05)
const rearVerts = worldPos.filter(p => p[0] < -0.90 && p[1] > 0.3);
console.log('Rear wall verts count:', rearVerts.length);

// Find bounds of rear verts
let minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
rearVerts.forEach(p => {
  minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]);
  minZ = Math.min(minZ, p[2]); maxZ = Math.max(maxZ, p[2]);
});
console.log('Rear wall bounds Y:', minY, maxY, 'Z:', minZ, maxZ);

// Find honeycomb holes or vertices around the upper rear
// The upper rear is roughly Y between 0.45 and 0.95
const upperRear = rearVerts.filter(p => p[1] > 0.45 && p[1] < 0.95);
let sumY = 0, sumZ = 0;
upperRear.forEach(p => { sumY += p[1]; sumZ += p[2]; });
console.log('Upper rear center approx:', sumY / upperRear.length, sumZ / upperRear.length);
