# Skid Island design rules

These rules keep the game one game. They can change, but only on purpose: see "Changing a rule".

## What the game is

A bright, toy-like drift racer where every run turns your car into something ridiculous. Good driving is how you fight.

### Five pillars

1. **Drifting is the engine of everything.** Boosts, fire rate and specials all grow from it. A new feature should make drifting more useful, never less.
2. **You aim with the car.** Point it at an enemy and the guns fire. Hold it there to lock on. Drifting widens the aim and locks faster. There is no aiming stick and no fire button.
3. **Every event is a different question.** An event type must ask for a different way of driving, not only different enemies.
4. **Hard but fair.** You can see what hit you and how to avoid it next time. Losing should make you want one more run.
5. **Ready in seconds.** Start a run in two presses. Understand an event in five seconds.

## How it plays

- **Buttons:** steer, drive, brake, drift, special. No sixth action. New moves reuse these in a new situation, as tricks in the air do.
- **Length:** races last about two minutes, 3 to 5 laps depending on the track. Other events last 45 to 90 seconds. A run takes 20 to 25 minutes.
- **Weapons** come in two kinds: strong ones that fire ahead, and all-round ones that cover your back. A good build has both.
- **Every hit is felt:** the gun kicks, the enemy is knocked, a number shows, and a wreck throws pieces. Bigger guns do all of this more.
- **Three things grow over time:** health, armour and weapons. Armour takes hits first and is refitted before every event. Every passed event adds health for that run, and bolts buy health and armour for good. The first runs are meant to end early.
- **There is always something to save for.** The home screen and the end of a run show the next weapon and how close it is. A run should move that bar.
- **Parts** should change what you do, not only a number. At least half of new parts must pass this test.
- **Risk and reward:** the greedy line pays more and costs more. Tricks, ramps, danger cards and glass cannon all work this way.
- **Every hit can be avoided** by driving well. No unavoidable damage and no hits from off screen without a warning.
- **Progress** unlocks variety first and power second. A weapon upgrade adds 8% damage, 32% at most. A new player with skill can win a run without the workshop.
- **Every reward has a picture:** weapons, parts, cars, tracks and levels. Icons are one square badge in the colour of their rarity.
- **Every event ends with bars filling up:** driver level, car level and the goals that moved.
- **Bosses are learned, not survived.** Every attack is marked before it lands, always leaves a way out, and comes in the same order every time. Nothing is random and nothing aims at where you will be. After each sequence the boss is open, which is when to hit it. Near misses go the player's way. The moves are in `BOSS_PLAN` (`js/data.js`), the timing in `BOSS` (`js/config.js`).
- **A track is built round one road piece** that changes how you drive it, such as ice, a fork or a tide. `docs/TRACKS.md` lists every kind, built and planned.
- **Tracks need a surprise:** at least one jump, a boost strip and that place's own moving danger. Half the road is always open.
- **A new theme** needs its own look, its own hazard and its own enemy before it counts as finished.

### Difficulty

Normal is the real game. Relaxed is for a gentle time, Brutal for experts, and heat goes beyond that. Targets, to check against play data:

| Measure | Target on Normal |
| --- | --- |
| Pass rate of an ordinary event | 65 to 85% |
| Runs that reach the first boss | about half |
| First boss beaten | 50 to 60% of tries |
| Runs won, after ten hours of play | 10 to 20% |
| Any one cause of damage | under 40% of all damage |
| Any one weapon or part, when offered | taken 20 to 60% of the time |
| Frame rate | 60, and never under 40 on a mid-range phone |

## How it looks

**The idea:** a die-cast car set on a race track. Menus are made from the track itself: tarmac, kerbs, painted signs.

- **Colour has a job, in menus and in the race.**

| Colour | Value | Always means |
| --- | --- | --- |
| Yellow | `#ffc93c` | Yours: boost, scrap, hints, something good to grab |
| Pink and red | `#ff3f8a`, `#f2543d` | Danger in the race. Red is also the main button in menus |
| Blue | `#2f9bff` | Your special, and experience |
| Green | `#3ecf8e` | Health and repairs |
| Tarmac | `#23262b` | Headers and bars |
| Cream | `#fff4dc` | The page |
| White | `#ffffff` | Cards you can press |
| Ink | `#10303a` | Text |

  Rarity: grey, blue, purple, orange. Nothing else uses purple in menus.
- **Weapons are the treasure.** They are the only things shown on a dark stage with coloured light behind them, and always as the real 3D model. The gun you own is the gun on your car.
- **Type:** Bungee for titles, big numbers and main buttons. Barlow for everything else. Nothing under 13 px. Sentence case, not capitals.
- **Shape:** rounded corners of 10 to 18 px, a solid drop edge under anything you can press, a kerb stripe on top of every panel.
- **One main button per screen,** in red. Everything else is white or yellow.
- **Every screen has the same order:** tarmac header with the title and Back, then what matters now, then the details.
- **In a race** the middle of the screen belongs to the road. Status sits in the corners. One message at a time.
- **Camera:** fixed heading, tilted about 52 degrees. Other views are options, never needed.
- **Motion:** short and springy, and off when the device asks for less motion.
- **Menus fit the screen.** No scrolling at laptop size or in a narrow side panel. Long lists become pages (`class="pg"`, see `js/fit.js`), second subjects become tabs or fold away, and the main button is always in view. Text stays 12.5 pixels or larger. `tests/fit.py` checks it.
- **Show it, then say it.** Every event type has a moving picture, every road piece has a sign, and every map shows both. Yellow signs help you, pink ones hurt you. In every picture the car with the yellow arrow is you.
- **Words:** plain and short. Say what to do, then why. No jargon without an entry in How to play.

## Built for every platform

Every menu must work by mouse, touch, keyboard and gamepad, from 360 px wide to a TV. That is what Steam, Steam Deck and phones will need. `tests/layout.py` checks the sizes.

## Changing a rule

When an idea breaks a rule:

1. Name the rule it breaks.
2. Say what we gain and what we lose.
3. Try the version that keeps the rule first. If it is not good enough, change the rule here and log it below.

Balance changes come from play data or from a player saying what they felt, never from a hunch alone. Change one thing at a time where possible.

## Decisions

| Date | Decision | Why |
| --- | --- | --- |
| 2026-12-27 | The fixed camera is the default | It matches the feel we are after. Chase views and distance are options |
| 2026-12-27 | Weapons aimed themselves (replaced the same day, see below) | Steering, drifting and aiming at once is too much, above all on a phone |
| 2026-12-27 | Runs of eight events replace the three-race cup | A run gives choices and a build |
| 2026-12-27 | Tricks reuse steer and drift instead of a new button | Keeps five buttons |
| 2026-12-27 | Normal became harder: top 3 instead of top 5, stronger enemies, no free repair | Henry found it too easy |
| 2026-12-27 | Enemy shots are always pink or red | Orange and blue shots looked like the player's own |
| 2026-12-27 | Menus use tarmac, kerbs and white cards | Beige buttons on a beige page were hard to read |
| 2026-12-27 | **Pillar 2 changed:** you aim with the car, inside a cone, with a lock | Henry found shooting weak and asked for more precision. A narrow "directly behind" aim was tried first and rejected: in simulated fights it wrecked fewer cars than the cone in races and hunts, and reviewers of Death Rally disliked not hitting anything while turning. We gain skill and impact. We lose some ease, so the cone is wide and no button was added |
| 2026-12-27 | Weapons are bought and upgraded for good in the Armoury, with three legendary ones | Reviewers call upgrades the main hook of Death Rally, and praise the permanent shop in Carmageddon: Rogue Shift |
| 2026-12-27 | Armour is its own bar | Health, armour and weapons should each grow in a way you can see |
| 2026-12-27 | Weapon cards are dark, not white | An exception to the white cards rule, so weapons feel special |
| 2026-12-27 | Bosses have twice the health and raise a shield twice, which only charged shots, boosts and specials break | Play data: Henry beat The Night Freight in 16 seconds with no drift and no boost, by following and shooting. That broke pillar 1. Target: 40 to 60 seconds |
| 2026-12-27 | Weapons go live a few seconds after the start, or at your first drift boost | Henry felt shooting began too early on the grid. The start is now a race to drift first |
| 2026-12-27 | Anything lying on the road follows its slope and stops at its edge | Oil was cut off on hills and hung over the side |
| 2026-12-27 | Races went from 2 laps to 3 to 5, about two minutes | Henry found races over too soon. This breaks the old limit of 90 seconds and makes a run about 5 minutes longer. Watch in the play data whether people quit in the last laps |
| 2026-12-27 | Rivals have three times the health, and all rivals are faster | Play data: 5 wrecks in a 50 second race on Normal, first place each time, 17 health lost |
| 2026-12-27 | The choice after an event is called Salvage | "Prize" sounded like a fairground. You pull parts from wrecks, and the money is already scrap |
| 2026-12-27 | Cars have real paint, panel gaps, plates and lights, and finishes that open with car level | Henry asked for a more realistic feel. The shapes stay chunky, so they still read from above |
| 2026-12-27 | You can love a track or say it is not for you | Loved tracks turn up more, and a loved uncharted track is kept for good |
| 2026-12-27 | Knockout has a large clock, a pink cross over the car that would go next, and lasts up to two minutes | Henry could not tell when someone would go. Play data: he was out after 21 seconds. The first wait is now 26 seconds, not 11 |
| 2026-12-27 | Shut lanes are marked like a motorway: pink cross and pink stripes, with a yellow arrow and yellow dashes on the open side | Laser gates were hard to read. The sides also swap more slowly, every 3.4 seconds instead of 2 |
| 2026-12-27 | The normal camera distance is about a quarter further out, and pink arrows at the screen edge point at enemies out of sight | Henry could not tell where the next enemy was coming from. We lose a little of how big the cars look. Close is still an option |
| 2026-12-27 | **The look moved from toy to "realistic miniature":** real light and shadow, tarmac with grain, repairs and rubber, water, grandstands, tyre stacks and boards | Henry asked for more realism, along the lines of Circuit Superstars. The shapes stay simple and chunky, so the die-cast idea and reading the road from above still hold. We lose a little brightness. Simple graphics stay as an option, and are the default on phones |
| 2026-12-27 | You toughen up: 5 health per passed event and 15 per boss for that run, cheaper permanent health and armour (up to 84 and 36), sold on the run over screen, and at least 14 bolts for any run not given up | Henry: longer races kill you too easily, and health or armour should build up over runs. Play data: two wrecks in a row, 1 bolt for the second, and no permanent upgrade ever bought. This stretches "variety first, power second", so the start stays as hard as before and heat stays the answer for strong cars |
| 2026-12-27 | Paint has its own reflections and deeper colour, each finish looks clearly different, and its button shows the car in it | Henry found the finishes ugly. They all looked like the same pale plastic. The garage also hides the other cars and the finish gantry, which stood in front of the car |
| 2026-12-27 | Road pieces: narrow, wide, fork, ice, tide, belts, banked bends, tunnels, crossroads and level crossings, with eight tracks and three themes built round them | Henry asked how many kinds of racetrack we can do. Twelve tracks shared one road shape, so more of them would not have felt different |
| 2026-12-27 | Moving pictures for events, signs for road pieces, weather and twists, road calls at the top of the race, live stars, and the run drawn as a road | Henry asked for visual aids to show what is happening. The top middle of the race screen is now used, which bends "status sits in the corners". It is one small sign, only when something is close, and Options can turn it off |
| 2026-12-27 | Version numbers, big.new things.fixes | Henry wants to be able to go back. It stays below 1.0 until the first Steam or iOS release |
| 2026-12-28 | Menus are sized to the window instead of scrolling. The pit stop moved to its own tab next to the events | Henry asked for menus that fit the screen. The cost is one more press to reach the pit stop, so its tab shows a yellow Repair tag when you are hurt and can pay. Very small windows and phones held sideways still scroll |
| 2026-12-28 | Thunder Bowl is no longer an oval: an infield with an S-bend and a jump joins the two banked ends. No plain ovals from now on | Henry: "super boring as we're just going in circles". Play data: a 113-second race with laps as short as 14 seconds |
| 2026-12-28 | Rush hour never comes with Knockout, and traffic is always grey | Henry saw cars on the track that he thought were already out. They were traffic that looked like racers |
| 2026-12-28 | Boss fights rebuilt round three lanes and fixed patterns. Boss roads are up to 30% wider and carry no other dangers. You can practise the boss that beat you, for no reward | Henry: "they all hit me, there's no skill here", bosses need patterns "we can memorise". The old ones led their shots and dropped bombs at random. Test driver, stage 4: reading the marks loses about half to nine tenths of the health that ignoring them does. A boss is also tougher in each part until it has shown all its moves once, so a strong car cannot skip the fight |
| 2026-12-28 | Shots are tracers of light, with flashes, sparks and fireballs | Henry: the bullet effects "don't look right". They were stretched balls of flat colour |
| 2026-12-28 | Music has five levels of tension, worked out from place, laps, time left, health and boss phase. Each boss has its own song | Henry: "how do we represent tension in some parts, boss battles to have boss battle theme" |
| 2026-12-28 | Every kind of boss move has its own warning sound | The fixed patterns can then be learned by ear as well as by eye. The marks on the road stay the main warning |
| 2026-12-28 | A jump never passes over another road. Kept uncharted tracks (numbers below 1e10) keep their shape | Henry: a jump on top of an existing road "won't work" |
| 2026-12-28 | Holding 60 frames a second comes before picture quality. The game first lowers sharpness and shadows, and gives them back once if there is room. It can be switched off | Henry: "how to ensure we get at least 60 fps" |
| 2026-12-28 | The sea has waves that roll towards the shore, foam and splashes | Henry asked for realistic waves moving towards the edges |
