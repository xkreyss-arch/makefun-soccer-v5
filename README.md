# COUNTER — Soccer v5

A complete 5v5 soccer game for the make.fun "best soccer game" bounty
($100, 50 paid places). One clean variable over v4: **broadcast
presentation** — the COUNTER mechanics are unchanged.

## The game

Through ball is a gamble. Play a gold through pass to split the defence
(SPLIT!, receiver boosts 1.45x) — but a defender standing on the lane
cuts it: INTERCEPTED → COUNTER!, RED run the other way down a red dashed
lane while your sprinting chaser drains stamina to GASSED (0.55x speed).
2 real minutes = 90:00, kickoff → goals → FULL TIME trophy card.

## Controls

- WASD — move (gold ring + YOU marker = the player you control)
- X / K — through ball
- SPACE hold — shot power, release — shoot
- SHIFT — sprint (drains stamina; stamina recovers only while your team
  has the ball)
- Q — switch player, P — pause, R — restart

## Broadcast dressing (new in v5)

Named players (name tag above every head), YOU marker on the controlled
player, LIVE MAP mini-pitch, named goal banner ("ARIF SCORES! 2–1"),
full-time trophy card with match stats + REMATCH button, real crowd
stands (top + both sides) with bunting and sponsor hoardings, TV ticker,
and a bigger, glowing ball that reads at 300px.

## Screenshots

1. `01-cover.jpg` — GOAL! ARIF SCORES! 2–1 (34:24, SPLIT!)
2. `02-through2.jpg` — live through ball on the top flank (21:07, 1–1)
3. `03-counter.jpg` — COUNTER! + GASSED (67:24, 2–1)
4. `04-fulltime.jpg` — FULL TIME trophy card (90:00, BLU 2–1 RED)

## Run

Serve `game/` with any static server and open `index.html`.
`?shot=1..4` renders one staged screenshot state.

## Tests

`node --test tests/counter.test.mjs` — 18/18 (mechanics + shot geometry).
