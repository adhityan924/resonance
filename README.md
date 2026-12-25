# Resonance

How do two disturbances reinforce or cancel each other on a stretched membrane? Place a strike, move a probe and watch a simulated square drum from above or from any azimuth. Everything runs locally without dependencies, accounts or network calls.

![Resonance desktop](docs/overview.jpg)

[Phone layout](docs/mobile.jpg) · [Numerical validation](MODEL.md)

## Run

From this folder run `python3 -m http.server 3009 --bind 127.0.0.1 --directory web`. Open [Resonance](http://127.0.0.1:3009/). Stop with Control-C. Run the offline checks from this folder with `node --test wave.test.mjs` using Node 24.

## Try an experiment

1. The lab opens paused partway through Interference. Play at quarter speed. Drag to orbit. Tap the surface to inject a local velocity impulse. A strike starts playback.
2. Choose Move probe. Click a wave or focus the surface and use the arrows. The new probe starts a fresh trace. Use Strike at probe to apply a repeatable impulse. Step advances one simulation tick.
3. Select Pulse, compare fixed and free edges, then raise the damping. Changing an experiment or edge restarts it from time zero. The elevation and colour ranges are fixed for comparison.
4. Export the last two simulated seconds at the current probe. The time and displacement in the CSV use seconds and millimetres. These are computed values. No microphone or external sensor is involved.

See the [plan](PLAN.md), [design and architecture](DESIGN.md), [model and tests](MODEL.md) and [Geist font license](web/geist.LICENSE.txt).
