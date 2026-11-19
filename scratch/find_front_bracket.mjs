import fs from 'fs';
const buf = fs.readFileSync('client/public/models/real/nzxt_type_pc_case_fully_functional_and__free.glb');
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
const binBuf = buf.subarray(28 + jsonLen);
const scale = 2.45 / 47.78;

// Check vertices near front wall (max X: X > 0.8)
const mesh = json.meshes[1]; // chassis
const prim = mesh.primitives[0];
const posAcc = json.accessors[prim.attributes.POSITION];
const posBv = json.bufferViews[posAcc.bufferView];
const byteOffset = (posBv.byteOffset || 0) + (posAcc.byteOffset || 0);

const frontVerts = [];
for (let i = 0; i < posAcc.count; i++) {
  const x = binBuf.readFloatLE(byteOffset + i * 12);
  const y = binBuf.readFloatLE(byteOffset + i * 12 + 4);
  const z = binBuf.readFloatLE(byteOffset + i * 12 + 8);
  const wx = -(x + 0.8934) * scale;
  const wy = (y - 12.1355) * scale;
  const wz = -(z + 9.0857) * scale;
  if (wx > 0.75) {
    frontVerts.push([wx, wy, wz]);
  }
}

console.log('Front wall verts:', frontVerts.length);
let minZ = Infinity, maxZ = -Infinity, minY = Infinity, maxY = -Infinity;
frontVerts.forEach(([x, y, z]) => {
  minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
  minY = Math.min(minY, y); maxY = Math.max(maxY, y);
});
console.log('Front wall Z range:', minZ.toFixed(3), 'to', maxZ.toFixed(3));
console.log('Front wall Y range:', minY.toFixed(3), 'to', maxY.toFixed(3));
console.log('Front wall Z center:', ((minZ + maxZ) / 2).toFixed(3));
