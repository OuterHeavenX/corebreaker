# Frontiers 0.9.0 verification

- npm test passed 265 checks in nine files. Seeded Guardian paddle simulations cleared each of the 80 missions separately with Fire and the mission entry kit. This tests individual encounters, not one 80-stage run. The first pass lost mission 40, so its standalone damage rank now matches the Titan Hunt loan.
- Map tests cover all 72 non-boss grids, reachability, exits, old campaign access, no fabricated stars, save validation, all eight seals, reward deduplication and rescue credit. npm run build passed. Application JS is 164.76 kB, 64.83 kB gzipped. The Phaser vendor bundle still triggers a chunk warning.
- Chromium with touch emulation passed qa/browser.cjs at seven sizes including offline Continue and decoding the 180, 192 and both 512 pixel launch images offline. qa/evolution.cjs verified saved synthesis into the new route. qa/frontiers.cjs checked map locks, two exits, saved route, radio skip and all chapter launches at 375×667 using seeded route checkpoints. See qa/screens/frontiers.jpg.
- qa/route.cjs runs against local Vite with the QA panel. It clears targets programmatically to check the real award screens, first fork, reload without extra loot, rescued civilians, boss seals at 10, 40 and 80, and the final unlock. An initial script targeted a fallback button that is hidden when draft choices exist. The passing version picks Ice.
- No physical iOS install, Android launcher, Steam Deck, sustained hardware frame timing or device audio tests.

# Titans 0.8.0 verification

- 181 Vitest checks passed in eight files. The release build passed TypeScript, Vite and offline generation. Phaser still emits the vendor size warning (1.21 MB). The application JS is 146.30 kB before gzip.
- The deterministic 120 Hz Guardian bot with Fire, loan equipment and no permanent progression cleared all eleven standalone fights with seed 42. Simulation times were about 36–80 seconds. Initial lower-powered trials lost three fights. These samples are regression checks, not human win rates.
- Separate five-core tests check protection, phase changes, projectile bounds, single settlement, signatures and save import for each encounter. They inject damage to isolate phase transitions.
- Chromium with touch emulation passed qa/browser.cjs at the seven sizes below including offline Continue. Run qa/titans.cjs against the same dist mount with CHROME and SHOTS set. It enters through the Hunt menu, verifies the hidden slot, seeds each saved target including the secret, resumes and launches on a 375×667 viewport. See qa/screens/titans.jpg. The first screenshot pass exposed a Serpent overlap with the HUD. Its movement is now lower.
- No physical iPhone, Android, Steam Deck, controller, speaker or sustained frame-rate measurements.

# Evolution 0.7.0 verification

- npm test passed 159 checks in eight files, up from 116. Coverage includes recipe eligibility, discovery, boss interactions, six ultimates, mastery and old mounts. npm run build passed. Phaser retains its 1.21 MB chunk warning.
- Playwright Chromium passed qa/browser.cjs at seven sizes with offline Continue, qa/haven.cjs and qa/evolution.cjs. Run the latter against the same local production server as browser.cjs with CHROME and SHOTS set. The 375×667 scenario seeds pilot progress, legacy mounts and a stage-two upgrade, tracks Supernova, paints and launches Phantom, reloads synthesis and verifies discovery and deployment. See qa/screens/evolution.jpg.
- Arsenal QA timed out during concurrent runs. An isolated rerun with a 30-second action timeout passed including the debug-assisted reward scenario. No physical devices, frame-rate guarantees or extended human balance trials.

# Arsenal 0.6.0 verification

- The 100-test Rebirth baseline passed. Arsenal passed 116 Vitest checks in seven files and npm run build (TypeScript, Vite and precache generation). Phaser still triggers the 1.21 MB vendor chunk warning.
- Added catalog, distinct artwork, 2,000 loot rolls, pity thresholds, migration, mounting, salvage protections, enhancement, training, set bonuses and five signature effect checks. Simulated a level 100 pilot with six +10 Mythic items and five cores on stages 1, 10 and 20. Instrumented stress scenarios check bounded state, not human win rates.
- Playwright Chromium passed qa/browser.cjs (the seven sizes below, offline reload and Continue), qa/haven.cjs (Rebirth services), qa/arsenal.cjs (375×667 inventory, fitting, enhancement, crafting, locking, rerolls, filters, bulk cancellation and sale, skills, import and recovery). The fresh-save and seeded high-progress scenarios use disposable browser profiles. No physical hardware testing.
- To reproduce Arsenal checks use the same dist setup described below. Set DEV to a running local Vite base URL with trailing slash for a separate debug-assisted clear. The Vite-only test seeds a pity counter and clears targets through the QA panel, then checks quick equip and reload without reward duplication. See qa/screens/arsenal.jpg. The reward screenshot is from that debug pass.

# Rebirth 0.5.0 release verification

100 Vitest tests passed across six files. Production build passed. The 1.21 MB Phaser chunk warning remains. Chromium touch emulation passed qa/browser.cjs at all seven viewports below, including a city purchase, offline reload, battle launch, pause, resume and offline Continue. qa/haven.cjs passed at 375×667 using a disposable high-progress save. It checks all district widths, paint, enhancement, cancellation, fitting, trade, persistence and a stage-five launch. Run it with the same setup as qa/browser.cjs. See qa/screens/haven.jpg. No physical device or hardware FPS tests.

# Ascension automated verification — 2026-12-28

Baseline fed4818 passed 61 actual Vitest tests and npm run build. Impact passed 68. Rebirth preview passed 92 across six files, plus npm run build (tsc, Vite, offline manifest). Vite warns about the 1.21 MB Phaser chunk (332 KB gzip). Five-core simulations activate every capsule on all 20 stages for up to 120 simulated seconds each or until termination. They check finite state, count, scoring and duplicate completion, not that every stage is winnable.

Playwright with software-rendered Chromium on /corebreaker/ passed city upgrade, first offline reload, saved hospital, Quick Defense, Guardian, Fire, launch, pause, resume, offline Continue and browser error checks. The same page resized to 375×667, 390×844, 393×852, 430×932, 768×1024, 1280×800 and 1920×1080. Canvas and launch button bounds passed. Inspected captures of home, city, operation, ship, element, aiming, rally and pause. See qa/screens/rebirth.jpg. Local standalone HTML launched Quick Defense. ZIP integrity and root index verified.

Short requestAnimationFrame samples at 390×844 with software graphics measured ~7.7 fps baseline and ~6.8 Impact, ~7.8 standalone preview. Too noisy to infer a performance improvement. Neither 30 nor 60 fps verified. No physical iPhone, Android, controller, speaker or Steam Deck checks.

Reproduce with npm ci, npm test and npm run build. Serve dist at /corebreaker/ on localhost and set URL to its full address. Run node qa/browser.cjs with Playwright installed externally and optional CHROME executable path. To create the portable review file run node tools/preview.mjs preview.html with esbuild available. The ZIP uses dist contents only.

---

# Verification — Overcharge 0.3.0

## Automated

61 checks pass across four files (39 carried over from 0.2.0, 22 new). TypeScript type-checks cleanly against the Phaser 3.90.0 type definitions.

How this was run: the agent's environment could not install npm packages, so the test files were bundled with esbuild and executed with a small `vitest`-compatible shim, and the type-check used TypeScript 6.0 with Phaser's published `types/phaser.d.ts`. The project's own `npm test` (Vitest) and `npm run build` (tsc + Vite) run in the GitHub Actions deploy workflow and gate deployment.

New coverage: region and endless health scaling, combo and pity power drops, each power capsule's effect, deferred split while holding, energy wall bounce, overcharge pass-through versus rebound, blaster bolts and steel bumpers, moving-target overlap resolution, portals, plasma-lane damage, gravity-well speed conservation, per-boss health and parts, score/combo multiplier persistence, combo break on core loss, shot interception, and the vertical-rally re-aim.

The battle suite calls the real simulation with rendering stubbed. The original seeded paddle bot (Guardian, Fire + Lightning, damage rank 2, capacitor rank 1) still clears stages 1–5 from a fresh state:

| Stage | Simulated seconds (0.2.0 → 0.3.0) | Shield remaining (0.2.0 → 0.3.0) |
|---|---:|---:|
| 1 | 54.6 → 25.1 | 100 → 100 |
| 2 | 55.0 → 46.1 | 100 → 100 |
| 3 | 61.6 → 52.3 | 82 → 98 |
| 4 | 53.2 → 25.9 | 100 → 100 |
| 5 | 76.7 → 58.7 | 4 → 68 |

A simpler bot also runs one simulated minute on stages 6, 9, 10, 11, 13, 16 and 20 to exercise every arena modifier and boss variant, asserting finite core state throughout.

A separate carry-over simulation (not part of the suite, run before the extra brick rows were added) chained whole campaign runs on three seeds with a bot that never dodges and takes the first upgrade offered: it cleared stages 1–9 on every seed and died at stage 10 or 15. These are simulation observations, not human pacing measurements.

## Browser (headless Chrome, WebGL via SwiftShader, 390×844)

A bundle built from this source with Phaser 3.90.0 was driven by a scripted bot on all 20 stages plus an endless-loop stage (25), with every power capsule active: no page errors or console errors. A touch-emulated pass covered title → how to play → quick defense → ship → element → tap-to-launch → stage clear → upgrade choice → stage 2 with score carried → forced defeat → results with new record → record shown on the title screen. Screenshots were inspected for HUD overlap, toast placement and modifier visuals.

Stages 1–4 now carry two extra brick rows (30 bricks instead of 18) and still clear faster than 0.2.0.

Frame rate in software-rendered headless Chrome (no GPU) was about 17–21 fps at 1× and about 12 fps at 2×, dominated by full-screen textured fills that a real GPU handles easily; it says nothing about real devices, which remain untested. A layer-by-layer profile was used to remove the worst costs (tiled star layers, per-frame text re-rasterising, separate vignette and skyline quads).

## Hardware

Real iPhone, Android and Steam Deck: not tested. Speaker listening, touch feel and hardware performance require device playtesting.
