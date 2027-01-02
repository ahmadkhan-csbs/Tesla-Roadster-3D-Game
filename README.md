# Roadster · 3D driving demo

A fan-made Three.js driving game with four cameras, mid-air stunts and changing weather. Choose a vehicle setup and select **Launch** to drive.

[Open the demo](https://teslaroadster3dgame.vercel.app/)

[![Vehicle configuration screen with paint and launch controls](docs/preview.jpg)](https://teslaroadster3dgame.vercel.app/)

## Controls

| Action | Keys |
| --- | --- |
| Accelerate, brake and steer | WASD or arrow keys |
| Boost or jump | Shift or Space |
| Flip or roll | F, Q, E |
| Toggle slow motion | X or the on-screen slow motion button |
| Use slow motion temporarily | Hold the right mouse button |
| Change camera or open photo mode | C or P |
| Change environment or weather | N or V |
| Toggle sound | M |

## Drag strip timing

The 0–60 MPH timer starts at the green light, so waiting to accelerate counts toward your time. It stops on the first game update at or above 60 MPH. The 0.81 second target is a challenge. Each run records its own time.

Run `node tests/drag-timing.cjs`, `node tests/countdown.cjs` and `node tests/shortcuts.cjs` to check the timers and controls without a browser.

## Run locally

From the repository root, start a static server.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/>. No build step is required.

Use a WebGL-capable browser with an internet connection for the Three.js library. The driving physics and vehicle features are fictional. This is an independent project, unaffiliated with Tesla or SpaceX.
