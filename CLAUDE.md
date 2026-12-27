# Working on Skid Island

- Read `docs/DESIGN.md` before changing the look, the controls or the balance. If a request breaks a rule there, say which one and what it costs before doing it, offer a version that keeps the rule, and log the outcome under Decisions.
- Balance changes should point to play data or to something a player said. The game records every event (`js/stats.js`).
- After a change, run the tests in `tests/`, and add one when you fix a bug.
- Raise `BUILD` in `js/config.js` with every change to balance, so play data from different versions is not mixed up.
- Plain JavaScript, no build step. The plan is to rebuild in Godot once the run is proven fun, so keep numbers and content in `js/data.js` and `js/config.js`, apart from the code that uses them.
- Raise `VERSION` in `js/config.js` with every release and add a line to `CHANGELOG.md`. Fill in the commit of the version before it, so `tools/version.sh` can bring it back.
- Kinds of track and road piece are listed in `docs/TRACKS.md`. Uncharted tracks with numbers below 1e10 must never change shape, because players keep them.
