import fs from 'fs';
// Check the position of the honeycomb hole in the rear wall
// The rear wall is at min X (or max X before rotation by PI)
// Let us inspect the vertices near the rear wall
const buf = fs.readFileSync('client/public/models/real/nzxt_type_pc_case_fully_functional_and__free.glb');
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
const binBuf = buf.subarray(28 + jsonLen);

// Let us find accessors for Object_1 or chassis mesh
console.log('Meshes count:', json.meshes.length);
json.meshes.forEach((m, idx) => {
  console.log('Mesh', idx, m.name, 'primitives:', m.primitives.length);
  m.primitives.forEach(p => {
    const acc = json.accessors[p.attributes.POSITION];
    console.log('  pos acc min:', acc.min, 'max:', acc.max);
  });
});
