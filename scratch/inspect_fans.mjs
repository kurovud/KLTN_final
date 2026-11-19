import fs from 'fs';
['computer_cooler_pc_fan.glb', 'cooler_rbg.glb', 'buildcores/ghost_120_fan.glb', 'pc_cooler.glb'].forEach(f => {
  const p = 'client/public/models/real/' + f;
  if (!fs.existsSync(p)) { console.log(f, 'NOT FOUND'); return; }
  const buf = fs.readFileSync(p);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  console.log('===', f, '===');
  console.log('nodes:', (json.nodes || []).map(n => n.name).slice(0, 8));
  console.log('materials:', (json.materials || []).map(m => m.name).slice(0, 8));
});
