# Ray Tracer (Question 14)

Computer Graphics Practical Assessment, Group [number]

**Live demo:** https://kanyijohn78-ops.github.io/ray-tracer/

## What it does
A simplified ray tracer written in JavaScript. A ray is shot from the camera through every pixel, the nearest object it hits is found, and the point is lit with the Phong model. Extra rays add shadows, reflection and refraction. The image is drawn on an HTML canvas at 600x400.

## Features
- Ray-sphere and ray-plane intersection
- Ambient, diffuse and specular lighting
- Shadows (with a shadow-acne offset)
- Reflection and refraction (Snell's law) with a recursion depth limit
- Optional anti-aliasing (SSAA 2x2 and 3x3)
- Live controls: light position, light intensity, shininess, reflectivity, material, FOV, max depth

## Files
| File | Purpose | Member |
|---|---|---|
| camera.js | Pixel-to-ray mapping, SSAA | Kezzy |
| intersect.js | Ray-sphere and ray-plane intersection | Kim |
| shading.js | Normals, Phong lighting, materials | Flams |
| shadows.js | Shadow rays, reflection, refraction | Hellen |
| scene.js | Spheres, floor, light, material presets | Annah |
| ui.js | Sliders and controls | Kipte |
| main.js, index.html | Render loop and page | Kanyi |

## How to run
Open the live demo link above, or download the files and open `index.html` in any browser. No installation is needed.

## Key formulas
- Ray: R(t) = O + tD
- Sphere intersection: |O + tD - C|^2 = r^2
- Diffuse: max(0, N.L)
- Specular: max(0, R.V)^shininess
- Reflection: R = D - 2(D.N)N

## Limitations
- One ray per pixel causes jagged edges unless SSAA is on
- Recursion depth limits how many reflections are shown
- Rendering cost grows with resolution, SSAA and depth
- Point light only, so shadows are hard-edged

## Group members
| Member | Role |
|---|---|
| Kanyi | Project Coordinator and Integration (GitHub repo, module integration, presentation structure) |
| Kezzy | Ray and Camera Pipeline (camera.js) |
| Kim | Intersection Geometry (intersect.js) |
| Flams | Shading and Surface Normals (shading.js) |
| Hellen | Shadows and Recursion (shadows.js) |
| Annah | Scene Design and Materials (scene.js) |
| Kipte | Live Demo UI and Controls (ui.js) |
| Grace | Technical Report |
| Gina | Documentation and Q&A Preparation |
| Derrick | Testing and Performance |

## Presentation date
16/12/2026
