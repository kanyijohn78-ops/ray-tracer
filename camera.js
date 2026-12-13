// camera.js - Camera and primary rays. Vectors are {x, y, z}.

const CamVec = {
  add: (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }),
  sub: (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }),
  scale: (a, s) => ({ x: a.x * s, y: a.y * s, z: a.z * s }),
  cross: (a, b) => ({
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x
  }),
  normalize: (a) => {
    const len = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
    return { x: a.x / len, y: a.y / len, z: a.z / len };
  }
};

// Build the camera basis (forward, right, up) from position and target
function createCamera(position, lookAt, worldUp, fovDeg, width, height) {
  const forward = CamVec.normalize(CamVec.sub(lookAt, position));
  const right = CamVec.normalize(CamVec.cross(forward, worldUp));
  const up = CamVec.cross(right, forward);
  const halfH = Math.tan((fovDeg * Math.PI) / 360);
  const halfW = halfH * (width / height);
  return { position, forward, right, up, halfW, halfH, width, height };
}

// Primary ray R(t) = O + tD through pixel position (px, py).
// px, py can be fractional, so (x + 0.5, y + 0.5) is the pixel centre.
function getRay(cam, px, py) {
  const u = (2 * px / cam.width - 1) * cam.halfW;
  const v = (1 - 2 * py / cam.height) * cam.halfH;
  const dir = CamVec.normalize(
    CamVec.add(cam.forward, CamVec.add(CamVec.scale(cam.right, u), CamVec.scale(cam.up, v)))
  );
  return { origin: cam.position, direction: dir };
}

// SSAA: n x n rays per pixel, spread evenly inside the pixel
function getRaysForPixel(cam, x, y, n) {
  const rays = [];
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      rays.push(getRay(cam, x + (i + 0.5) / n, y + (j + 0.5) / n));
    }
  }
  return rays;
}
