# Design

A sculptural, gridded wave field fills the work area. Indigo troughs and orange crests indicate signed displacement. A dark probe marker and an aligned time trace let the user inspect the actual numbers. Keep all controls visible alongside the field on desktop, stacking them below it on phones.

Descent informs the orbit control and surface framing. Transit informs the linked measurement chart. Use local Geist, tabular figures, white controls and a pale blue drawing ground. Start paused. Static mode and step give full control over motion.

```mermaid
flowchart LR
  A[Preset or strike] --> S[Finite difference solver]
  B[Boundary and damping] --> S
  T[Play clock or step] --> S
  S --> U[Displacement field]
  U --> V[Surface or top view]
  V --> |Pick cell| P[Probe]
  U --> P
  P --> H[Two second history]
  H --> C[Trace]
  H --> E[CSV]
```

The renderer projects two triangles per grid square. A per-pixel depth buffer resolves overlaps. Interpolation gives each visible pixel its displacement, lighting and nearest cell index, so a tap targets the visible part of the sheet. The probe label remains visible even when the viewpoint hides its cell. Switch to Top view to check its location without occlusion.

The coloured mesh is drawn with Canvas 2D and a local software rasterizer. No GPU extension, external texture, plotting toolkit or server-side computation is required. The probe samples every numerical step, even on displays that draw fewer frames.

## Interaction details

The selected wave preset anchors the right panel in cobalt. Hover and focus lift its wave drawing. Camera tabs and boundary switches use the same legible selection treatment, while the probe trace retains its original axis and timing.

## Impulse front

Three rings show where a strike entered the membrane. They track the projected grid cell as the camera turns. A new strike clears the previous cue. The rings indicate input only. The solver determines the colored displacement field, physical wave speed and probe trace. Reduced motion shows the result immediately.
