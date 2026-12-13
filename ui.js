// ui.js - Live controls (sliders, checkboxes, dropdowns).
const UI = (function () {
  const state = { fov: 60, ssaa: 1, maxDepth: 3, shadows: true, reflections: true, refraction: true };

  function init(containerId, scene, onChange) {
    const box = document.getElementById(containerId);
    box.innerHTML = "";

    function slider(label, min, max, step, value, fn) {
      const wrap = document.createElement("label");
      const input = document.createElement("input");
      const val = document.createElement("b");
      input.type = "range"; input.min = min; input.max = max; input.step = step; input.value = value;
      val.textContent = value;
      input.addEventListener("input", function () { val.textContent = input.value; fn(+input.value); onChange(); });
      wrap.append(label + ": ", input, " ", val);
      box.appendChild(wrap);
      return { input: input, val: val };
    }
    function setSlider(c, v) { c.input.value = v; c.val.textContent = v; }

    function checkbox(label, value, fn) {
      const wrap = document.createElement("label");
      const input = document.createElement("input");
      input.type = "checkbox"; input.checked = value;
      input.addEventListener("change", function () { fn(input.checked); onChange(); });
      wrap.append(input, " " + label);
      box.appendChild(wrap);
    }

    function select(label, options, fn) {
      const wrap = document.createElement("label");
      const sel = document.createElement("select");
      options.forEach(function (o) {
        const opt = document.createElement("option");
        opt.value = o[0]; opt.textContent = o[1]; sel.appendChild(opt);
      });
      sel.addEventListener("change", function () { fn(sel.value); });
      wrap.append(label + ": ", sel);
      box.appendChild(wrap);
      return sel;
    }

    // Light
    slider("Light X", -8, 8, 0.5, scene.light.position.x, function (v) { scene.light.position.x = v; });
    slider("Light height", 1, 12, 0.5, scene.light.position.y, function (v) { scene.light.position.y = v; });
    slider("Light intensity", 0.2, 1.5, 0.1, scene.light.intensity, function (v) { scene.light.intensity = v; });
    box.appendChild(document.createElement("br"));

    // Selected sphere: preset, shininess, reflectivity
    let current = scene.spheres[0];
    let shinCtl, krCtl, matSel;
    const sphereSel = select("Sphere", scene.spheres.map(function (s, i) { return [i, s.name]; }), function (v) {
      current = scene.spheres[+v];
      matSel.value = current.materialName;
      setSlider(shinCtl, current.material.shin);
      setSlider(krCtl, current.material.kr);
    });
    matSel = select("Material", [["matte", "Matte"], ["plastic", "Plastic"], ["mirror", "Mirror"], ["glass", "Glass"]], function (v) {
      scene.setMaterial(current, v);
      setSlider(shinCtl, current.material.shin);
      setSlider(krCtl, current.material.kr);
      onChange();
    });
    matSel.value = current.materialName;
    shinCtl = slider("Shininess", 1, 300, 1, current.material.shin, function (v) { current.material.shin = v; });
    krCtl = slider("Reflectivity", 0, 1, 0.05, current.material.kr, function (v) { current.material.kr = v; });
    box.appendChild(document.createElement("br"));

    // Render settings
    slider("FOV", 30, 110, 5, state.fov, function (v) { state.fov = v; });
    slider("Max depth", 0, 6, 1, state.maxDepth, function (v) { state.maxDepth = v; });
    select("SSAA", [[1, "Off"], [2, "2x2"], [3, "3x3"]], function (v) { state.ssaa = +v; onChange(); });
    checkbox("Shadows", state.shadows, function (v) { state.shadows = v; });
    checkbox("Reflection", state.reflections, function (v) { state.reflections = v; });
    checkbox("Refraction", state.refraction, function (v) { state.refraction = v; });
  }

  return { state: state, init: init };
})();
