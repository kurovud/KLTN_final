import fs from 'fs';

function inspectGPU(filePath) {
  const buf = fs.readFileSync(filePath);
  const chunk0Len = buf.readUInt32LE(12);
  const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
  const gltf = JSON.parse(jsonStr);

  let min = [Infinity, Infinity, Infinity];
  let max = [-Infinity, -Infinity, -Infinity];

  gltf.accessors.forEach(acc => {
    if (acc.type === 'VEC3' && acc.min && acc.max) {
      for (let i = 0; i < 3; i++) {
        min[i] = Math.min(min[i], acc.min[i]);
        max[i] = Math.max(max[i], acc.max[i]);
      }
    }
  });

  console.log('GPU raw min:', min);
  console.log('GPU raw max:', max);
  console.log('GPU raw size:', max.map((v, i) => Math.round((v - min[i]) * 1000) / 1000));
}

inspectGPU('client/public/models/real/asus_rog_geforce_rtx_4090_v2.0.glb');
inspectGPU('client/public/models/real/wd_green_1tb_hard_disk_hdd.glb');
