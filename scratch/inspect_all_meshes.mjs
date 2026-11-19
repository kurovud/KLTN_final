import fs from 'fs';
const buf = fs.readFileSync('client/public/models/real/nzxt_type_pc_case_fully_functional_and__free.glb');
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
const binBuf = buf.subarray(28 + jsonLen);
const scale = 2.45 / 47.78;

json.meshes.forEach((m, mIdx) => {
  m.primitives.forEach((prim, pIdx) => {
    const posAcc = json.accessors[prim.attributes.POSITION];
    const posBv = json.bufferViews[posAcc.bufferView];
    const byteOffset = (posBv.byteOffset || 0) + (posAcc.byteOffset || 0);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < posAcc.count; i++) {
      const x = binBuf.readFloatLE(byteOffset + i * 12);
      const y = binBuf.readFloatLE(byteOffset + i * 12 + 4);
      const z = binBuf.readFloatLE(byteOffset + i * 12 + 8);
      const wx = -(x + 0.8934) * scale;
      const wy = (y - 12.1355) * scale;
      const wz = -(z + 9.0857) * scale;
      minX = Math.min(minX, wx); maxX = Math.max(maxX, wx);
      minY = Math.min(minY, wy); maxY = Math.max(maxY, wy);
      minZ = Math.min(minZ, wz); maxZ = Math.max(maxZ, wz);
    }
    console.log('Mesh ' + mIdx + ' prim ' + pIdx + ' (' + m.name + '): X[' + minX.toFixed(2) + ', ' + maxX.toFixed(2) + '] Y[' + minY.toFixed(2) + ', ' + maxY.toFixed(2) + '] Z[' + minZ.toFixed(2) + ', ' + maxZ.toFixed(2) + '] count: ' + posAcc.count);
  });
});
