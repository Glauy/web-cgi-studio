# Scene direction and implementation notes

## 01 — The Awakening / 光之觉醒

**Source route:** image-driven. The bundled image is an original, transparent SVG line engraving. Canvas rasterization samples its visible strokes into a point cloud; a custom vertex/fragment shader gives each point a breathing halo, subtle spatial drift and restrained scatter.

**Visual intent:** a frontal guardian portrait suspended in a dark field. The tiger is an etched light sculpture, not a flat picture plane and not a realistic 3D animal. The eyes, brow, cheek contours and whisker lines carry recognition. Three low-opacity orbital rails frame the head; a few directional filaments add energy without turning the composition into a HUD. Ice-cyan light leads, antique gold is an accent, violet is used sparingly.

**Motion:** a slow breathing pulse in the point field, shallow portrait parallax, a very slow halo rotation and sparse surrounding dust. Scatter is deliberately small: the silhouette should remain readable.

**Replace the source:** put a transparent PNG/WebP/SVG image in `public/assets/images/`, then update `tigerSource` in `src/compositions/tiger/index.ts`. For a photograph, use a close frontal portrait with a clear face, visible eyes and a calm/dark background; avoid busy foliage and full-body frames. The current sampler treats visible brightness as point density, so a clean subject/background separation gives better results.

## 02 — Vesper Bloom / 暮光绽放

**Source route:** procedural. Each petal is a parametric surface with a tapered base, a raised center vein, shallow cupping and a subtle color gradient. Three concentric petal rings create depth and a layered botanical silhouette. Fine tube curves form vascular lines; the receptacle, stamens and instanced pollen establish a focal center.

**Visual intent:** a nocturnal flower opening after dusk, not a generic rainbow mandala. Teal is the structural color, mineral violet gives the second layer depth, and warm pollen creates a small point of warmth. The stem and two leaves make the flower read as an organism rather than an ornamental disk.

**Motion:** petals unfold over the first 4.2 seconds, then breathe gently; the inner stamens sway, the pollen field drifts and the back halo rotates almost imperceptibly. Keep the motion slower than the user's attention: the work should feel alive, not busy.

## 03 — Roots of Memory / 记忆之树

**Source route:** procedural. A deterministic recursive branching function generates the canopy from six primary levels. Tube segments are merged into a single vertex-colored branch mesh; roots are generated as shallow curves; leaf points create an open canopy instead of a solid sphere.

**Visual intent:** an old tree imagined as a living vascular map. The trunk is the spine, branches are memory pathways, and the roots return the light to the ground. Petrol green and pale jade dominate; muted amber warms the trunk and root system. The canopy is intentionally sparse so the branch structure remains legible.

**Motion:** small light packets move along precomputed branch/root curves. The canopy has a very low-amplitude wind sway; the central light pulses slowly. Geometry is generated once rather than rebuilt every frame.

## Shared controls

- **Motion amplitude** controls the strength of the scene's breathing, sway and flow.
- **Light intensity** controls shader brightness and selected material/light intensities.
- **Drag / scroll** uses OrbitControls for camera exploration. Pause and auto-rotate are independent.

## Deliberate exclusions

- No loaded rigged character or third-party 3D model is used.
- No video file or pre-rendered animation is used; all three scenes are rendered in real time.
- No external runtime image URL is required. The tiger source is bundled locally so the project remains runnable offline after dependencies are installed.
