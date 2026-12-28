# Kinds of racetrack

Two things make a track feel new: its **shape** and the **road pieces** on it. Themes (islands, city, moon) only change how it looks and which danger rolls across it.

## Road pieces

One letter in the track data in `js/tracks.js` switches a piece on. The rules are in `js/pieces.js`.

| Piece | Letter | What it asks of you | Built |
| --- | --- | --- | --- |
| Jump | `g` | Speed, then tricks | Yes |
| Bridge | `b` | Nerve | Yes |
| Dirt | `d` | Long slides | Yes |
| Narrow street | `n` | Get in front before it starts | 0.16 |
| Wide open | `w` | Pass now | 0.16 |
| Fork | `s` | Fast and tight, or safe and wide | 0.16 |
| Ice | `i` | Turn early | 0.16 |
| Tide | `f` | Timing, or a saved boost | 0.16 |
| Belts | `v` | Stay on the yellow side | 0.16 |
| Banked bend | `k` | Foot down | 0.16 |
| Tunnel | `t` | Use the tailwind | 0.16 |
| Crossroads | `cross:1` | Look both ways | 0.16 |
| Level crossing | `rail` | Beat the train or stop | 0.16 |
| Drawbridge | | Ramp when up, road when down | Idea |
| Crumbling road | | Lanes fall away lap by lap | Idea |
| Crosswind | | Lean into gusts on a bridge | Idea |
| Loop or corkscrew | | Enough speed or you drop | Idea, hard with this camera |
| Water section | | Car turns into a boat | Idea |
| Turntable | | The road itself rotates | Idea |
| Moving lifts | | Wait or jump the gap | Idea |

## Shapes

| Shape | Example | Built |
| --- | --- | --- |
| Twisty circuit | Palm Cove | Yes |
| Spiral mountain | Corkscrew | Yes |
| Hairpin ladder | Goat Steps | Yes |
| Over and under | Spaghetti Junction | Yes |
| Island hopping | Island Hop | Yes |
| Speed bends with an infield | Thunder Bowl | 0.17. The plain oval in 0.16 was boring: 14-second laps in circles |
| Figure eight on the flat | Slot Car Eight | 0.16 |
| Street circuit | Old Harbour | 0.16 |
| Endless, from a number | Uncharted | Yes |
| Point to point, downhill | One long stage, no laps | Idea |
| Arena | Open floor, no road | Idea, best for swarms and bosses |
| Changing circuit | A new route opens each lap | Idea |

That is 20 pieces (13 built) and 12 shapes (9 built). Two pieces on one track already give 78 pairs from the 13, before shapes and themes.

## Rules for a new track

1. Pick one piece as its reason to exist, and one more as a surprise.
2. No bend tighter than 9.5 units, and no two roads closer than 16.5 unless they are 5.6 apart in height.
3. No plain ovals. A lap should take the simulated driver 18 seconds or more, and it must turn both ways.
4. Leave the start straight plain for 24 points of road.
5. Run `tests/tracks.py` and `tests/pieces.py`, then look at it from the race camera.

A jump never passes over another road: `tests/pieces.py` checks from just before the gap to just after the landing.
