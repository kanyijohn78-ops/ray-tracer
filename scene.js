// scene.js - Spheres, floor, light, camera and material presets.
// Vectors {x,y,z}, colours [r,g,b] 0..255. Needs shading.js loaded first.
const Scene = (function () {
  const M = Shading.MATERIALS;
  const copyMat = (name) => Object.assign({}, M[name]);

  return {
    camera: { position: { x: 0, y: 2.2, z: -4 }, lookAt: { x: 0, y: 0.8, z: 3 } },
    light: { position: { x: 4, y: 6, z: -1 }, intensity: 1.0 },
    ambient: 0.12,

    spheres: [
      { name: "Red plastic", center: { x: -1.6, y: 1, z: 4 }, radius: 1,
        colour: [200, 40, 40], materialName: "plastic", material: copyMat("plastic") },
      { name: "Mirror", center: { x: 1.6, y: 1, z: 5 }, radius: 1,
        colour: [220, 220, 230], materialName: "mirror", material: copyMat("mirror") },
      { name: "Glass", center: { x: 0.2, y: 0.6, z: 1.8 }, radius: 0.6,
        colour: [240, 250, 255], materialName: "glass", material: copyMat("glass") }
    ],

    planes: [
      { name: "Floor", point: { x: 0, y: 0, z: 0 }, normal: { x: 0, y: 1, z: 0 },
        colours: [[225, 225, 225], [50, 50, 50]],
        material: Object.assign(copyMat("matte"), { kr: 0.2 }) }
    ],

    // Swap a sphere's material for a preset (matte, plastic, mirror, glass)
    setMaterial: function (sphere, name) {
      sphere.materialName = name;
      sphere.material = copyMat(name);
    }
  };
})();
