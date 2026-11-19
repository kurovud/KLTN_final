import fs from 'fs';
['xpg_d41_dual_kit_ram.glb', 'ram_crucial_ddr4_16gb.glb', 'buildcores/ghost_ddr5.glb'].forEach(f => {
  const p = 'client/public/models/real/' + f;
  if (!fs.existsSync(p)) return;
  const buf = fs.readFileSync(p);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const accessors = json.accessors;
  let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  (json.meshes || []).forEach(m => {
    m.primitives.forEach(pr => {
      const posAcc = accessors[pr.attributes.POSITION];
      if (posAcc && posAcc.min && posAcc.max) {
        for(let i=0;i<3;i++) {
          min[i] = Math.min(min[i], posAcc.min[i]);
          max[i] = Math.max(max[i], posAcc.max[i]);
        }
      }
    });
  });
  console.log(f, 'bounds min:', min, 'max:', max, 'size:', [max[0]-min[0], max[1]-min[1], max[2]-min[2]]);
});
