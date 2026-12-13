// intersect.js - Ray-object intersection. Vectors {x,y,z}. Needs shading.js loaded first.
(function (root) {
  'use strict';
  const S = root.Shading;
  const EPS = 1e-4;

  // Solve |O + tD - C|^2 = r^2. Returns nearest positive t, or null.
  function intersectSphere(ray, sphere) {
    const L = S.sub(ray.origin, sphere.center);
    const b = S.dot(L, ray.direction);
    const c = S.dot(L, L) - sphere.radius * sphere.radius;
    const disc = b * b - c;
    if (disc < 0) return null;
    const s = Math.sqrt(disc);
    const t0 = -b - s, t1 = -b + s;
    if (t0 > EPS) return t0;
    if (t1 > EPS) return t1;   // ray starts inside the sphere
    return null;
  }

  // Plane through plane.point with plane.normal
  function intersectPlane(ray, plane) {
    const denom = S.dot(plane.normal, ray.direction);
    if (Math.abs(denom) < 1e-9) return null;   // parallel
    const t = S.dot(plane.normal, S.sub(plane.point, ray.origin)) / denom;
    return t > EPS ? t : null;
  }

  // Nearest hit among all spheres and planes of the scene
  function closestHit(ray, scene) {
    let best = null;
    for (const sp of scene.spheres) {
      const t = intersectSphere(ray, sp);
      if (t !== null && (best === null || t < best.t)) best = { t: t, object: sp, isPlane: false };
    }
    for (const pl of scene.planes) {
      const t = intersectPlane(ray, pl);
      if (t !== null && (best === null || t < best.t)) best = { t: t, object: pl, isPlane: true };
    }
    if (best === null) return null;
    best.point = {
      x: ray.origin.x + best.t * ray.direction.x,
      y: ray.origin.y + best.t * ray.direction.y,
      z: ray.origin.z + best.t * ray.direction.z
    };
    best.normal = best.isPlane
      ? best.object.normal
      : S.sphereNormal(best.point, best.object.center, best.object.radius);
    return best;
  }

  root.Intersect = { intersectSphere, intersectPlane, closestHit, EPS };
})(typeof self !== 'undefined' ? self : this);
