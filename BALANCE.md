# Initial tuning for testing

- Perfect return requires movement of at least 95 world units/s in the last 135 ms toward the contact (2 units tolerance), within 38% of full width from center. One sample pays once. +50 base points, one combo, a charged strike and 25 Surge. Normal returns give 6. Surge costs 100 and extends Overcharge by 4 seconds. It resets between stages.
- Magnetar reaches charge at 1.2 s. Automatic launch after 4/6/8 s with Stable Orbit.
- Starting alloy 10. Normal stage 5, boss 12, each rescue 2 at settlement. Upgrades cost 10/20/35/55/80 per district, 2,000 total before milestone credits. A district level adds two restoration points. Housing overflow remains sheltered.
- Daily excludes combat and stage-income buffs. New campaign runs can still farm early stages. Measure human pacing for alloy, charged hit frequency and max tower damage reduction before finalizing. Stress tests do not establish balance.

## Rebirth release

2,000 alloy is the undiscounted cost. Each transit rank cuts subsequent construction costs by 4%, rounded up. Building in district order costs 1,940. A five-alloy shipment grants 15 + 5 per transit rank in scrap. A blueprint rank costs its new rank times (11 minus Forge level). Recycling pays three per rank. Each ship can mount one fleet blueprint up to Mk 3. Each 15 housed citizens adds one scrap per stage. Tower interception recharges in 32 minus three seconds per level. Sorties grant three extra alloy on clear.

## Arsenal tuning

- One item per clear. Base probabilities from Common through Mythic are 30%, 29%, 23%, 12.5%, 4.7% and 0.8%. Boss clears and the fifth consecutive roll without Rare guarantee at least Rare. The twentieth roll without Legendary guarantees at least Legendary. Crafting does not advance the counters.
- Start with 18 shards and one reactor. Stage clears give two shards or six for a boss. Forge price is 14 minus Factory level. Crafting has a 10% Epic chance, otherwise Uncommon or Rare from Factory 3. Enhancement costs 4 plus current rank, capped at +10. Reroll costs 3. Salvage yields 2 plus twice rarity index plus enhancement.
- Each 120 XP grants a level up to 100. Spend up to 99 points, five per skill. Full refund costs five shards. Ship bonuses are clamped after equipment, pilot and two/four piece bonuses. See loadout in src/arsenal.ts for caps.
- Phoenix prevents one lethal hit per stage. Solar bursts every tenth direct hit. Frozen direct kills can shatter. Horizon lasts three seconds after a perfect return. Thunder arcs every third precision strike. Secondary bursts cannot trigger another signature burst.

## Evolution
Phantom, Titan and Engineer unlock at pilot ranks 7, 9 and 11. Each three credited clears on a hull grant +1% direct damage and +1 starting Surge, capped at ten ranks. Daily ignores these bonuses and tracked offers. Each run allows two evolutions and at most one choice per clear. Secondary damage bypasses the direct impact handler. Gravity fields and beam visuals each reuse a single slot per battle. Human win rates remain unmeasured.

## Titans
Each hunt lends Reactive Plating III, Capacitor Paddle I and Core Compression II (IV for stage-20 contracts). Normal campaign loadouts stay unchanged. Hunts have no stage-based participation XP. Claiming a victory grants standard boss loot with one additional attribute. The miniboss is a faster route to boss rewards and needs economy feedback.

Boss locks protect the reactor from secondary effects. Final phase begins at 45% remaining reactor health. At most 33 hostile shots can be live. Escort waves check occupied lanes and retire dead escorts. The Warden and Choir apply pull only above y=410, leaving final returns under manual control.

## Frontiers

- One star for clearing, one for at least 60 shield before repairs, one for combo ×8. Best total persists. Each newly earned star pays 2 alloy. First resource and secret clears add 10 and 15 alloy respectively. Rescue operations add five people once. Deposit new survivors each clear and only the outstanding difference at results.
- First clears pay 25 + twice mission number in service XP. Repeat clears pay 8 base XP and 1 base alloy. The same claimed-stage guard covers stars, mastery, salvage and settlement.
- Cold starts in chapters 2–8 receive damage and shield ranks capped at 4 and 3, plus charge I. Citadel Prime receives an extra rank of damage on a cold start following a seeded simulation loss. Continuous runs carry their own drafts. The old circuit still determines Endless scaling.
