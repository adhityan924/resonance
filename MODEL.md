# Membrane model

This is a numerical experiment on a uniform one-metre square. It assumes small transverse displacements, constant tension and linear velocity damping. The drawing exaggerates height. It cannot estimate real drum tone, pressure or stress.

The [finite-difference wave notes](https://hplgit.github.io/fdm-book/doc/pub/wave/html/._wave-solarized004.html) describe the explicit wave method. The brief links [FD_ACOUSTIC](https://github.com/florianwittkamp/FD_ACOUSTIC) for finite differences and [absorbing-boundary-conditions](https://github.com/samuelagenorwoth/absorbing-boundary-conditions) for comparing edges. This implementation uses two ideal reflecting boundaries and uniform damping. It has no absorbing layer.

## Update

The equation is u_tt + b u_t = c² ∇²u. Store displacement in millimetres on 97 × 97 cell centres. The spatial interval h is 1/97 metre. The fixed step dt is 1/240 second. Speed c is 1.25 m/s. The Courant number c dt/h is 0.5052, below the square-grid limit 1/√2. Rendering cadence never changes dt.

Use the sum of the four adjacent values minus four times the centre for L. With q = b dt/2 and r = c dt/h, the next sample is

    next = (2 current − (1 − q) previous + r² L) / (1 + q)

At an exterior neighbour, use the negative adjacent value for a fixed edge, imposing zero displacement halfway between the cells. Use the same value for a free edge, imposing zero normal derivative. A free membrane can translate as a whole. Damping reduces motion and need not restore zero mean position.

Interference superposes two radial packets. Pulse starts from a Gaussian. Standing wave uses a separable mode. For initial displacement with zero initial velocity the previous sample includes half the discrete acceleration times dt². A manual strike adds a Gaussian velocity impulse to the incoming half step. Moving the probe discards its previous history to avoid mixing locations.

## Reproduce the experiment

Coordinates x and y increase right and down in Top view. For each cell at row j and column i they are (i + ½)/97 and (j + ½)/97 metres. The following initial fields have zero velocity.

| Experiment | Initial displacement in mm |
| --- | --- |
| Interference | Two packets, each 11 cos(43r) exp(−25r²). Here r is distance in metres to the corresponding centre at (0.29, 0.50) or (0.71, 0.50). |
| Pulse | 10 exp(−170r²) with r measured from the centre of the sheet. |
| Standing wave | 7 sin(3πx) sin(3πy) with fixed edges. Free edges use cosines. |
| Flat sheet | Zero everywhere. |

A strike increases the incoming velocity by 160 exp(−d²/32) mm/s, where d is the distance in grid cells from the chosen point. A new strike can add to existing motion. The model does not limit physical amplitude or include nonlinear stretching.

The initial preview is Interference at tick 29, with damping 1 s⁻¹ and fixed edges. At 0.1208333 s the centre reads −4.9523305 mm. Restart returns to tick zero. The 3D plot exaggerates displacement by a factor of 20 and clips height at ±12 mm. The colour scale saturates at ±4 mm. The trace and export use the original displacements. The trace rescales its vertical range to the largest absolute reading, rounded up to a whole millimetre.

The animation accumulates fractional simulated time. It processes at most 100 milliseconds of wall time per frame, so a slow device can take longer to complete the same experiment. Changing playback speed does not alter the integration step. Hiding the page pauses the simulation.

## Validation

Eight offline tests passed. The zero state stays motionless. The packet pair remains symmetric to within 10⁻¹⁰ mm. A pulse reflected at a fixed wall has the opposite sign to the pulse at a free wall. For each edge type the undamped standing mode agrees with its exact discrete cosine solution within 10⁻⁹ mm at 2,400 steps. With damping 3 s⁻¹, the maximum absolute displacement falls below 0.025 mm after four seconds for the selected mode.

The other checks cover the preview range, edge strikes, probe resets, 481 CSV samples spanning two seconds and the mapping between rendered pixels and grid cells. The raster test runs on an in-memory pixel buffer. It does not exercise browser controls, downloads or rendering speed.

## Browser checks

The in-app browser exercised Interference, Pulse, Standing wave and Flat sheet. Checked Play, Pause, Step, fixed and free edges, high damping, a strike, top-view picking, keyboard movement and camera controls. At the default preview the centre read −4.952 mm. A one-cell move changed the x coordinate from 0.500 to 0.510 m and the reading to −4.491 mm. Inspected the desktop and 390-pixel phone layouts and checked horizontal fit at 320 pixels.

An independent Python calculation compared all 30 samples from the browser download against the initial packet formula and finite-difference recurrence. It used a shrinking interior grid because the centre does not depend on the outer boundary during these 29 steps. Every timestamp matched to CSV precision. The maximum absolute displacement difference was below 0.00000005 mm. This validates the saved numerical trace, not a physical instrument.
