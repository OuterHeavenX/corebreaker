# Next session — Phase 3, Arsenal

1. Start from main after the Rebirth merge. Sync claude/corebreaker-2-ascension by fast-forward if it exists or recreate it from main. Keep unfinished changes isolated. Publish completed phases after testing and verify Pages.
2. Read DEVELOPMENT_ROADMAP.md, GAME_DESIGN.md, KNOWN_LIMITATIONS.md, BALANCE.md and TEST_RESULTS.md. Run npm ci, npm test and npm run build. Use the Vite ?qa stage loader locally.
3. Extend the three blueprint types in src/city.ts into the six-slot equipment system. Preserve revision 1 city parts, mount assignments, supplies, paint, rescues, existing records, run ledger and schema 2 backups during migration. Add recovery for two invalid save copies. Keep daily isolation. Fixtures live in src/city.test.ts, src/save.test.ts and qa/haven.cjs.
4. Implement loot, pity protection, inventory, safe dismantling, enhancement, set bonuses, pilot trees and the rest of Phase 3. Test on small screens and exercise maximum builds before release.
