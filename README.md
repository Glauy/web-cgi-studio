# FORM / FIELD — Web CGI Studio

A small Three.js digital-art lab containing three independent real-time compositions. It is built as a reusable Vite + React + TypeScript project, with Tailwind CSS 4 available for future UI work.

## Included studies

| Study | Shape source | Main visual language | Interaction |
|---|---|---|---|
| The Awakening / 光之觉醒 | Image-driven SVG contour sampling | Additive point cloud, orbital beams, drifting energy dust | Orbit, pause, auto-rotate, motion and energy controls |
| Vesper Bloom / 暮光绽放 | Procedural parametric geometry | Layered petals, vein filaments, glowing pollen | Orbit, pause, auto-rotate, motion and energy controls |
| Roots of Memory / 记忆之树 | Procedural recursive branching | Luminous trunk and roots, fine branch tubes, moving light packets | Orbit, pause, auto-rotate, motion and energy controls |

The third route (loaded rigged 3D models) is deliberately not used in this collection.

Scene art direction, motion logic and source replacement guidance: [docs/SCENE-DIRECTION.md](docs/SCENE-DIRECTION.md).

## Run locally

Requirements: Node.js 22.12+ (or a current supported Node LTS) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

Production build:

```bash
npm run typecheck
npm run build
npm run preview
```

## Project architecture

```text
src/
├── app/                    # React shell, scene navigation and inspector UI
│   └── router/             # scene-to-factory registry
├── engine/                 # Three.js runtime infrastructure
│   ├── renderer/            # WebGLRenderer setup
│   ├── scene/               # base Scene and environment defaults
│   ├── camera/              # camera profiles per composition
│   ├── controls/            # OrbitControls configuration
│   ├── lifecycle/           # animation loop, resize, composer and teardown
│   └── resource-manager/    # scoped cleanup utility
├── sources/                # shape inputs, not visual effects
│   ├── procedural/         # parametric source geometry
│   ├── image/               # image sampling and contour extraction utilities
│   └── model/               # reserved for a future model-based route (not used)
├── rendering/              # reusable rendering primitives
│   ├── particles/
│   ├── beams/
│   ├── lines/
│   ├── materials/
│   └── shaders/
├── animation/              # reserved for shared timeline/morph systems
├── postprocessing/         # reserved for independently reusable post effects
├── compositions/            # complete scene compositions
│   ├── tiger/
│   ├── flower/
│   └── tree/
├── experiments/             # external case reproductions and isolated prototypes
├── shared/                  # types, constants and pure utilities
└── styles/                  # app-wide UI styles
```

### Dependency direction

- `app` may compose `engine` and `compositions`; it should not own rendering internals.
- `compositions` may consume `sources`, `rendering`, `animation`, `postprocessing` and `shared`.
- `rendering` must not depend on a specific composition or a specific shape-source implementation.
- `sources` produces geometry, paths or samples; it does not decide how those shapes glow or move.
- `engine` owns renderer lifecycle and shared viewport behavior. It does not contain scene-specific art direction.
- `experiments` is a quarantine area. A useful experiment should be extracted into a stable module before compositions depend on it.

The three source families are intentionally not forced into one identical data type. The image sampler returns point positions and colors; procedural generators can return geometry, curves or point clouds; a future model source may return meshes and animation data. A composition chooses the representation it needs and can pass it to shared rendering modules.

## Performance notes

- The renderer caps device pixel ratio at 1.65 to keep bloom and full-screen post-processing bounded.
- Particle scenes use custom point shaders and additive blending; no per-particle React updates are used.
- The procedural flower and tree are generated once, then animated with lightweight transforms and a small moving-point buffer.
- Resize is handled through `ResizeObserver`; geometry/materials owned by each composition are disposed on unmount.
- If performance is low, reduce the pixel ratio cap, bloom strength, image sample density or branch recursion before reducing visual scale.

## Asset note

`public/assets/images/tiger-engraving.svg` is an original lightweight line-art source prepared for this project. It is loaded as an image, rasterized through Canvas 2D and sampled into a particle field at runtime. The runtime does not depend on any remote asset host.

A Wikimedia Commons tiger portrait was reviewed as a visual reference; it is not bundled or processed by this project. See [docs/REFERENCES.md](docs/REFERENCES.md).

## Browser support

The project uses Three.js WebGLRenderer and the standard Three.js post-processing add-ons. A current Chromium, Firefox or Safari release with WebGL support is recommended. The scene does not require WebGPU.

## License

The application code and original SVG artwork in this repository are provided under the MIT License. Third-party packages retain their respective licenses.
