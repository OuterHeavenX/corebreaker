# Frontiers 0.9.0

- Mobile testing uses Chromium touch emulation. Physical Safari, Android, Deck, gamepad navigation, speakers and sustained GPU performance remain unverified.
- Item art uses six illustrated slot silhouettes with model-specific engraving and rarity colors. Inventory and pity counters are local. Inventory has no automatic sale or size cap. Export periodically and watch for storage warnings. A browser storage quota can prevent saving.
- Dismantling is permanent. Rebirth blueprint mounts remain separate. Phoenix resets on stage retry as does the combat simulation. Actual player difficulty and economy pacing need playtesting.
- Recovery now prompts for import or explicit reset if both available copies fail validation. Keep exported backups before switching hosts.
- The new fleet and recipes need human balance feedback. All eight bosses now appear in campaign and Titan Hunt. Boss music uses short phase-responsive synthesized motifs on the existing soundtrack engine. Destruction uses a shared timed sequence with per-boss blast trajectories, colors and pitch.

## Historical notes before Arsenal

# Ascension playtest limitations

- The city uses stylized SVG animation. Population is aggregate. Pedestrians and traffic are decorative. Sorties reuse existing stages. Blueprint equipment and charged lab effects precede the full Arsenal and Evolution systems.
- Full Surge now activates the ship ultimate. Aim previews do not project gravity or moving enemies. The game retains the existing automatic stale-rally assist.
- No real-device verification, long-session memory profile, new campaign balance or complete accessibility pass. Software rendering is slow. Physical touch cancellation, simultaneous gestures and all power combinations need more coverage.
- Save schema 2 adds a validated revision-1 city block. Valid old saves retain their ledger, unlocks and settings. Existing backup fallback remains. No new recovery UI for two unreadable copies. Export before switching hosts. Standalone file storage may be isolated.
- First-install offline tested in Chromium. Existing PWA migration, update notice, iOS installation, Cloudflare and itch.io remain unverified. Old unscoped caches are left intact to avoid deleting another site's data.
- See DEVELOPMENT_ROADMAP.md for unfinished work. Historical notes follow.

# Known limitations — 0.3.0

- **Balance is tuned by simulation, not by people.** A paddle bot that never dodges and takes the first upgrade offered clears stages 1–9 and usually falls at the second or third boss. Human pacing, boss difficulty and the power-capsule drop rate need real playtesting.
- Bosses share the carrier hull artwork and two-phase structure; they differ in health, armor plates, aimed fire, plasma lanes and movement, not in bespoke choreography.
- Reflector and command targets exist in data but are not used by any authored layout.
- Gamepad menu navigation is still incomplete (in-battle stick, A and B work).
- **Performance on real phones is unmeasured.** The new renderer draws at 2× on high-DPI screens with additive glow layers. If it stutters, turn off *High-resolution rendering* in Settings; *Reduced motion* removes most particles.
- No physical iPhone, Android or Steam Deck testing or hardware FPS measurement was done for this version. Browser checks used headless desktop Chrome at a 390×844 touch viewport.
- Audio was checked for errors only; nobody has listened to the new cues on device speakers.
- Saves and score records are local to the current browser. Mid-stage reload intentionally restores the saved stage beginning. The daily challenge shares a seed by local date but has no online leaderboard.
- Phaser produces a large vendor chunk (~1.2 MB uncompressed).

## Frontiers

- Branching means a direct run skips some missions. Replay from the campaign map for missing stars. Starting a new run replaces the single active checkpoint. Existing campaigns remain on the legacy circuit until they end.
- Chapters use procedural backgrounds and variants of the existing enemy types. Dialogue uses two illustrated radio portraits. The gravity path is a short approximation. Music uses the existing synthesizer. The final presentation and controller pass belongs to Phase 7.
- Replays award less alloy and XP but still drop gear. Long campaign economy, fully upgraded builds and physical device performance need player feedback. Existing installed shortcuts may retain old artwork. Export a backup before removing any installed game.
