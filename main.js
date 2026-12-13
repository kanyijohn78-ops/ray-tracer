// main.js - Renders the scene: one (or n x n) primary ray per pixel.
// Uses camera.js, scene.js, shadows.js, ui.js.
(function () {
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");
  const info = document.getElementById("info");
  const W = canvas.width, H = canvas.height;
  let renderId = 0;

  function render() {
    const id = ++renderId;
    const st = UI.state;
    Tracer.options = { maxDepth: st.maxDepth, shadows: st.shadows, reflections: st.reflections, refraction: st.refraction };
    Tracer.stats.rays = 0;

    const cam = createCamera(Scene.camera.position, Scene.camera.lookAt, { x: 0, y: 1, z: 0 }, st.fov, W, H);
    const img = ctx.createImageData(W, H);
    const t0 = performance.now();
    let y = 0;
    info.textContent = "Rendering...";

    function chunk() {
      if (id !== renderId) return;          // a newer render started
      const start = performance.now();
      while (y < H && performance.now() - start < 30) {
        for (let x = 0; x < W; x++) {
          const rays = getRaysForPixel(cam, x, y, st.ssaa);
          let r = 0, g = 0, b = 0;
          for (const ray of rays) {
            const c = Tracer.trace(ray, 0);
            r += c[0]; g += c[1]; b += c[2];
          }
          const i = (y * W + x) * 4;
          img.data[i] = r / rays.length;
          img.data[i + 1] = g / rays.length;
          img.data[i + 2] = b / rays.length;
          img.data[i + 3] = 255;
        }
        y++;
      }
      ctx.putImageData(img, 0, 0);
      if (y < H) {
        setTimeout(chunk, 0);
      } else {
        info.textContent = W + "x" + H + " | " + st.ssaa * st.ssaa + " ray(s) per pixel | max depth " +
          st.maxDepth + " | total rays: " + Tracer.stats.rays + " | " +
          Math.round(performance.now() - t0) + " ms";
      }
    }
    chunk();
  }

  UI.init("controls", Scene, render);
  render();
})();
