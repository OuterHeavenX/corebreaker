# Next session — Phase 4, Evolution

1. Start from main after Arsenal merges. Fast-forward claude/corebreaker-2-ascension or recreate it from main. Publish finished, tested phases and verify the Pages bundle. Use npm ci, npm test, npm run build and the browser checks in TEST_RESULTS.md.
2. Read DEVELOPMENT_ROADMAP.md, GAME_DESIGN.md, BALANCE.md and KNOWN_LIMITATIONS.md. Phase 4 needs 16 opt-in evolutions with a persistent discovery interface, six ships total, distinct ultimates, cosmetics and mastery. Preserve aiming, 120 Hz physics, capsules, four elements and all six pairings.
3. Extend ShipId, SHIPS, graphics, input, unlocks, save validation and the city fleet. Arsenal version 1 indexes Guardian, Striker and Magnetar in that order. Migrate the old three-row mount table and city blueprint mounts before requiring six ships. Keep the existing localStorage and backup keys. Test old exports.
4. Reuse direct versus secondary damage guards. Avoid proc recursion, cap high-cost effects and prevent daily-mode gear boosts. Maintain browser smoke tests, save fixtures and maximum-build simulations. No physical hardware performance claims without measurements.
