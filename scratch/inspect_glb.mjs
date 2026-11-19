import fs from 'fs';
import path from 'path';

function inspectGLB(filePath) {
  const buf = fs.readFileSync(filePath);
  const magic = buf.readUInt32LE(0);
  if (magic !== 0x46546C67) {
    console.log(path.basename(filePath), 'Not a GLB');
    return;
  }
  const version = buf.readUInt32LE(4);
  const length = buf.readUInt32LE(8);
  const chunk0Len = buf.readUInt32LE(12);
  const chunk0Type = buf.readUInt32LE(16); // 0x4E4F534A is JSON
  const jsonStr = buf.toString('utf8', 20, 20 + chunk0Len);
  const gltf = JSON.parse(jsonStr);

  // Find min/max in accessors for positions
  let overallMin = [Infinity, Infinity, Infinity];
  let overallMax = [-Infinity, -Infinity, -Infinity];

  for (const acc of gltf.accessors || []) {
    if (acc.type === 'VEC3' && acc.min && acc.max) {
      for (let i = 0; i < 3; i++) {
        overallMin[i] = Math.min(overallMin[i], acc.min[i]);
        overallMax[i] = Math.max(overallMax[i], acc.max[i]);
      }
    }
  }

  const size = [
    overallMax[0] - overallMin[0],
    overallMax[1] - overallMin[1],
    overallMax[2] - overallMin[2]
  ].map(v => Math.round(v * 1000) / 1000);

  const center = [
    (overallMax[0] + overallMin[0]) / 2,
    (overallMax[1] + overallMin[1]) / 2,
    (overallMax[2] + overallMin[2]) / 2
  ].map(v => Math.round(v * 1000) / 1000);

  const meshesCount = (gltf.meshes || []).length;
  const nodesCount = (gltf.nodes || []).length;
  console.log(`${path.basename(filePath).padEnd(25)} | Size: [${size.join(', ')}] | Center: [${center.join(', ')}] | Meshes: ${meshesCount}`);
}

const dir = 'scratch/buildcores_models';
for (const file of fs.readdirSync(dir)) {
  if (file.endsWith('.glb')) {
    inspectGLB(path.join(dir, file));
  }
}
