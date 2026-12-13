// shadows.js - Shadow rays, recursive reflection/refraction with a depth limit.
// Needs shading.js, intersect.js, scene.js loaded first.
const Tracer = (function () {
  const S = Shading;
  const OFFSET = 0.001;   // shadow-acne offset

  const Tracer = {
    options: { maxDepth: 3, shadows: true, reflections: true, refraction: true },
    stats: { rays: 0 }
  };

  const addV = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
  const lenV = (a) => Math.sqrt(S.dot(a, a));
  const mix = (acc, col, w) => [acc[0] + col[0] * w, acc[1] + col[1] * w, acc[2] + col[2] * w];

  // Mirror direction: R = D - 2(D.N)N
  function reflect(d, n) {
    return S.sub(d, S.scale(n, 2 * S.dot(d, n)));
  }

  // Snell's law. n faces against d. eta = n1/n2. Returns null on total internal reflection.
  function refract(d, n, eta) {
    const cosi = -S.dot(n, d);
    const k = 1 - eta * eta * (1 - cosi * cosi);
    if (k < 0) return null;
    return S.normalize(addV(S.scale(d, eta), S.scale(n, eta * cosi - Math.sqrt(k))));
  }

  // Shadow ray from the surface point towards the light
  function isInShadow(point, normal) {
    const origin = addV(point, S.scale(normal, OFFSET));
    const toLight = S.sub(Scene.light.position, origin);
    const dist = lenV(toLight);
    const hit = Intersect.closestHit({ origin: origin, direction: S.scale(toLight, 1 / dist) }, Scene);
    Tracer.stats.rays++;
    return hit !== null && hit.t < dist;
  }

  function skyColour(ray) {
    const k = Math.max(0, ray.direction.y);
    return [135 + 60 * k, 180 + 40 * k, 235];
  }

  function checker(plane, p) {
    return plane.colours[(Math.floor(p.x) + Math.floor(p.z)) & 1];
  }

  Tracer.trace = function (ray, depth) {
    const opt = Tracer.options;
    Tracer.stats.rays++;
    const hit = Intersect.closestHit(ray, Scene);
    if (!hit) return skyColour(ray);

    const mat = hit.object.material;
    const base = hit.isPlane ? checker(hit.object, hit.point) : hit.object.colour;
    const ff = S.faceForward(hit.normal, ray.direction);
    const n = ff.normal, P = hit.point;

    let shadow = ff.inside;
    if (!shadow && opt.shadows) shadow = isInShadow(P, n);

    const local = S.shadeWithMaterial(mat, base, n, S.sub(Scene.light.position, P),
                                      S.scale(ray.direction, -1), Scene.light.intensity,
                                      shadow, Scene.ambient);

    let kr = opt.reflections ? mat.kr : 0;
    let kt = opt.refraction ? mat.kt : 0;
    if (depth >= opt.maxDepth || (kr === 0 && kt === 0)) return local;
    if (kr + kt > 1) { const s = kr + kt; kr /= s; kt /= s; }

    let colour = mix([0, 0, 0], local, 1 - kr - kt);
    const reflectRay = { origin: addV(P, S.scale(n, OFFSET)), direction: reflect(ray.direction, n) };

    if (kr > 0) colour = mix(colour, Tracer.trace(reflectRay, depth + 1), kr);

    if (kt > 0) {
      const eta = ff.inside ? mat.ior : 1 / mat.ior;
      const tdir = refract(ray.direction, n, eta);
      let tc;
      if (tdir) tc = Tracer.trace({ origin: S.sub(P, S.scale(n, OFFSET)), direction: tdir }, depth + 1);
      else tc = Tracer.trace(reflectRay, depth + 1);   // total internal reflection
      colour = mix(colour, tc, kt);
    }
    return [Math.min(255, colour[0]), Math.min(255, colour[1]), Math.min(255, colour[2])];
  };

  return Tracer;
})();
