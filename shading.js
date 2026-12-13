/*
 * shading.js - Shading & Surface Normals
 *
 * Answers: "once a ray hits a surface, what colour is that point?"
 *   1. Surface normals (which way the surface faces)
 *   2. Lighting: ambient + diffuse + specular (Phong model)
 *   3. Material properties (shininess, reflectivity, transparency)
 *
 * Group rules:
 *   - Vectors are {x, y, z}
 *   - Colours are [r, g, b], each 0 to 255
 *   - The normal must be unit length; phongShade normalises the
 *     light and viewer directions itself.
 *
 * Browser:  <script src="shading.js"></script>  then  Shading.phongShade(...)
 * Node:     const Shading = require('./shading.js');
 */
(function (root) {
  'use strict';

  // ---------- small vector helpers ({x, y, z}) ----------
  const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const scale = (a, k) => ({ x: a.x * k, y: a.y * k, z: a.z * k });
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });

  // Unit-length copy of the vector. A zero-length vector cannot be
  // normalised (division by zero), so {0,0,0} is returned instead of NaN.
  function normalize(a) {
    const len = Math.sqrt(dot(a, a));
    if (len < 1e-12) return { x: 0, y: 0, z: 0 };
    return scale(a, 1 / len);
  }

  // Keep a colour channel inside 0..255
  const clamp255 = (v) => Math.max(0, Math.min(255, v));

  // ---------- 3. MATERIALS ----------
  // kr   = reflectivity (0 = none, 1 = perfect mirror)
  // kt   = transparency (0 = solid, 1 = fully see-through)
  // ior  = index of refraction (air = 1.0, glass = 1.5)
  // shin = shininess (low = wide soft highlight, high = small sharp highlight)
  // kd   = diffuse strength  (0..1)
  // ks   = specular strength (0..1)
  const MATERIALS = {
    matte:   { kr: 0.0,  kt: 0.0,  ior: 1.0, shin: 20,  kd: 1.0, ks: 0.6 },
    plastic: { kr: 0.05, kt: 0.0,  ior: 1.0, shin: 60,  kd: 1.0, ks: 0.6 },
    mirror:  { kr: 0.85, kt: 0.0,  ior: 1.0, shin: 200, kd: 1.0, ks: 0.6 },
    glass:   { kr: 0.1,  kt: 0.85, ior: 1.5, shin: 200, kd: 1.0, ks: 0.6 }
  };

  // ---------- 1. SURFACE NORMALS ----------
  // Unit normal on a sphere: (P - C) / r
  function sphereNormal(point, centre, radius) {
    return scale(sub(point, centre), 1 / radius);
  }

  // The floor is flat and faces straight up
  function floorNormal() {
    return { x: 0, y: 1, z: 0 };
  }

  // If the ray is inside an object, flip the normal so it faces against
  // the ray. Returns { normal, inside }.
  function faceForward(normal, rayDir) {
    if (dot(rayDir, normal) > 0) return { normal: scale(normal, -1), inside: true };
    return { normal: normal, inside: false };
  }

  // ---------- 2. LIGHTING (Phong model) ----------
  // Diffuse = max(0, N.L): 1 = facing the light, 0 = sideways or away
  function diffuseTerm(normal, toLight) {
    return Math.max(0, dot(normal, toLight));
  }

  // Specular = max(0, R.V) ^ shininess, with R = 2(N.L)N - L
  function specularTerm(normal, toLight, toViewer, shininess) {
    const r = sub(scale(normal, 2 * dot(normal, toLight)), toLight);
    return Math.pow(Math.max(0, dot(r, toViewer)), shininess);
  }

  /*
   * Local colour at a surface point (before reflection / refraction):
   *   colour = base * (ambient + kd * intensity * diffuse)
   *            + 255 * intensity * ks * specular
   * In shadow, only ambient light reaches the point.
   *
   * baseColour: [r, g, b] 0..255
   * normal, toLight, toViewer: {x, y, z} (toLight and toViewer are
   *   normalised here, so they do not have to be unit length)
   * lightIntensity: 0..1
   * ambient, specStrength (ks), diffStrength (kd): optional
   *
   * Returns [r, g, b], clamped to 0..255.
   */
  function phongShade(baseColour, normal, toLight, toViewer,
                      lightIntensity, shininess, inShadow,
                      ambient, specStrength, diffStrength) {
    if (ambient === undefined) ambient = 0.12;
    if (specStrength === undefined) specStrength = 0.6;
    if (diffStrength === undefined) diffStrength = 1.0;
    const L = normalize(toLight);
    const V = normalize(toViewer);
    let brightness = ambient;
    let highlight = 0;
    if (!inShadow) {
      const d = diffuseTerm(normal, L);
      if (d > 0) {
        brightness += diffStrength * lightIntensity * d;
        highlight = 255 * lightIntensity * specStrength *
                    specularTerm(normal, L, V, shininess);
      }
    }
    return [
      clamp255(baseColour[0] * brightness + highlight),
      clamp255(baseColour[1] * brightness + highlight),
      clamp255(baseColour[2] * brightness + highlight)
    ];
  }

  /*
   * Same as phongShade, but takes a material (e.g. MATERIALS.plastic)
   * and uses that material's shin, kd and ks values.
   */
  function shadeWithMaterial(material, baseColour, normal, toLight, toViewer,
                             lightIntensity, inShadow, ambient) {
    return phongShade(baseColour, normal, toLight, toViewer, lightIntensity,
                      material.shin, inShadow, ambient, material.ks, material.kd);
  }

  const Shading = {
    MATERIALS, dot, scale, sub, normalize, clamp255,
    sphereNormal, floorNormal, faceForward,
    diffuseTerm, specularTerm, phongShade, shadeWithMaterial
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Shading;
  else root.Shading = Shading;
})(typeof self !== 'undefined' ? self : this);
