import * as THREE from 'three';

const AXIS = {
  x: new THREE.Vector3(1, 0, 0),
  y: new THREE.Vector3(0, 1, 0),
  z: new THREE.Vector3(0, 0, 1)
};

function buildQuaternion(list) {
  const q = new THREE.Quaternion();
  for (const [axis, deg] of list) {
    if (!deg) continue;
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(AXIS[axis], THREE.MathUtils.degToRad(deg)));
  }
  return q;
}

// Raw GPU size: [615.47, 333.87, 7.98]
// If orient = [['x', -90]]:
// Vector [X=615, Y=333, Z=7.98]
// Under rotation by -90 around X:
// Y becomes -Z, Z becomes Y!
// So:
// Size along X remains 615 (card length!)
// Size along Y becomes 7.98 (card thickness! 3 slots = ~65mm)
// Size along Z becomes 333 (card depth extending from motherboard to glass! ~150mm)
console.log('Rotated by [x, -90]: Length=X (615), Thickness=Y (8), Depth=Z (334)');
