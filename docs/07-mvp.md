# 07 — Milestones

## M0 — Baseline (v0.1.0 as received)

The code as delivered by the previous author, adopted as the starting point.

| ID | Exit criterion | Check |
| --- | --- | --- |
| M0-EC1 | `npm ci` and a production build succeed, and the build matches the shipped `dist/`. | Machine |
| M0-EC2 | Device test of the main flows (below). Whatever is not reported as a bug stands. | Device test |

Flows for M0-EC2 (phone, over https or localhost):

1. First run: pick language and age, land on the dragon home screen.
2. Each pillar opens its picker; each of the 7 games plays several rounds; prompts are spoken in the right language.
3. Wrong taps never block the child; success celebrates and moves on.
4. Parent Zone: the gear hold, then the gate hold; the time per game fills after playing; settings change language and age live.
5. Reload keeps progress. Reset wipes it.
6. After 15 minutes the sleepy dragon appears; "A little longer" (hold) and "Sleep" both work.
7. Optional: companion toggle on a WebGPU phone or desktop Chrome.

## Next

Not decided. The next feat starts in `/vibe-therapist` and gets milestones M1… here.
