# Visual and technical references

The implementations in this repository are original compositions. The following sources were reviewed for techniques, constraints and art direction; no source files were copied into this project.

## Image-driven tiger

- [Public Domain Pictures — Tiger portrait](https://www.publicdomainpictures.net/en/view-image.php?image=680862&picture=tiger-portrait), photograph by Petr Kratochvil, marked CC0 on the source page. Reviewed as an optional photographic source for a future image-sampling variant. The image is not bundled; the current demo uses an original SVG engraving so the project remains self-contained and does not depend on the image host.
- [Wikimedia Commons — File:Tiger Face.jpg](https://commons.wikimedia.org/wiki/File:Tiger_Face.jpg), photograph by Saket Chaudhari, licensed CC BY-SA 4.0. Reviewed for the centered frontal tiger gaze and face proportions. The photograph is not redistributed in this repository; the live scene uses the original `tiger-engraving.svg` source.
- [Image-to-particles in Three.js](https://mkscreatives.com/tutorials/threejs-image-to-particles/). Reviewed for Canvas sampling, normalized point positions and GPU-side point animation.
- [Particles Cursor — image shader field](https://webgpu.com/showcase/particles-cursor-image-shader-field/). Reviewed for the image-to-particle-field concept and cursor-reactive shader treatment.

## Procedural flower

- [Digital Peony](https://github.com/LewisOrton/digital-peony), Apache-2.0. Reviewed for the idea of procedural flower geometry, digital botanical material language and a fully generated flower rather than a premade model. This project uses its own simpler parametric petal generator and does not copy its source code.
- [Rose Flower](https://github.com/wake-bikila-dev/rose_flower). Reviewed as a visual/implementation reference for mathematically generated petals, emissive veins, pollen and bloom. Its repository README states an all-rights-reserved restriction; no code or assets from it are used here.

## Procedural tree

- [3D L-System Simulation](https://github.com/Kryphus/3d-lsystem-simulation). Reviewed for recursive branching, growth and wind as a procedural-plant direction.
- [Three.js TreeGenerator](https://threejs.org/docs/#examples/en/misc/TreeGenerator) and its reference description. Reviewed for deterministic recursive branching, taper and branch-level construction.
- [Just a Simple Tree](https://github.com/MikeFernandez-Pro/just-a-simple-tree). Reviewed for branch/twig separation, wind motion and species-specific procedural rules. No source code or assets are used here.

## Shared rendering

- [Three.js examples — postprocessing](https://threejs.org/examples/#webgl_postprocessing_unreal_bloom). Reviewed for the official Unreal Bloom post-processing pipeline.
- [Three.js TubeGeometry](https://threejs.org/docs/#api/en/geometries/TubeGeometry). Used as the documented geometry primitive for luminous filaments and branch tubes.

## Licensing notes

The code in this repository is written independently and licensed MIT. The references above remain under their own licenses. The Wikimedia photograph is linked for reference only and is not included in the ZIP.
