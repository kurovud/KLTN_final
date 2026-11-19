import fs from 'fs';
const buf = fs.readFileSync('client/public/models/real/nzxt_type_pc_case_fully_functional_and__free.glb');
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
const binBuf = buf.subarray(28 + jsonLen);
const scale = 2.45 / 47.78;

// Search in all meshes for vertices with wx < -0.90 (rear panel)
const hits = [];
json.meshes.forEach((m, mIdx) => {
  m.primitives.forEach((prim, pIdx) => {
    const posAcc = json.accessors[prim.attributes.POSITION];
    const posBv = json.bufferViews[posAcc.bufferView];
    const byteOffset = (posBv.byteOffset || 0) + (posAcc.byteOffset || 0);
    for (let i = 0; i < posAcc.count; i++) {
      const x = binBuf.readFloatLE(byteOffset + i * 12);
      const y = binBuf.readFloatLE(byteOffset + i * 12 + 4);
      const z = binBuf.readFloatLE(byteOffset + i * 12 + 8);
      const wx = -(x + 0.8934) * scale;
      const wy = (y - 12.1355) * scale;
      const wz = -(z + 9.0857) * scale;
      if (wx < -0.95 && wy > 0.40 && wy < 0.80) {
        hits.push([wx, wy, wz]);
      }
    }
  });
});

console.log('Rear fan area hits count:', hits.length);
let avgY = 0, avgZ = 0;
hits.forEach(([x, y, z]) => { avgY += y; avgZ += z; });
avgY /= hits.length;
avgZ /= hits.length;
console.log('Rear fan grille center: Y =', avgY.toFixed(3), 'Z =', avgZ.toFixed(3));
