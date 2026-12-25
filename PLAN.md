# Delivery plan

Simulate a damped two-dimensional wave. Implement an original solver and renderer. The user can compare reflected waves under different physical boundary conditions.

1. Implement the fixed time step, impulses, initial conditions, edge rules and finite trace in web/wave.mjs. Run stability, symmetry, reflection and damping checks independently of the drawing code.
2. Project the height field in web/surface.mjs. Shade the surface and map pointer hits back to membrane cells. Use the same samples for the plan view.
3. Connect the controls, trace and CSV in web/app.mjs. Keep the structure and presentation in web/index.html and web/style.css. Support keyboard exploration, touch and pause.
4. Verify CSV values against the solver. Separately test interaction, rendering, numerical labels and device layouts in the browser.

See the [architecture](DESIGN.md) and [numerical method](MODEL.md).

## Interaction revision

Activate Strike at probe, then switch to Top view. Check that the cue follows the original cell. Move the probe with the arrow keys and strike again with Enter. Verify simulation time and probe position.

The documented local suites passed 8 tests. Check the rendered interaction separately on desktop and phone.
