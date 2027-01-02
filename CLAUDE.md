# Sportsman's World: project memory

Read this first. It is everything a new chat or another assistant needs to keep building the game. Current version: see `VERSION` in `src/game/perf.js` (`2027-01-02a` when last updated). Update this file when something here changes.

**Three assistants share this repo: Samuel, Jesper and Stanley.** Before doing anything, read `team/README.md` for the rules, then `team/BOARD.md` and `team/messages/`. The owner will tell you which one you are; if not, ask.

## What the owner wants
- A lifelike first-person hunting and fishing game: real rifles, real ammunition, in-depth ballistics and terminal performance.
- Free roam plus career. Three difficulties: Action, Balanced, True to life (`action`, `balanced`, `real` in code).
- Sized and tested for an iPhone 14 Pro Max, mostly played **horizontal**, from the home screen app on the GitHub Pages link. Pages is the version that matters.
- High visual fidelity with little pop-in or fuzz. More performance, but never by lowering quality.
- Slow motion only for instant kills (high-energy brain, heart and similar hits).
- Clues rather than messages. Blood trail comes from real blood loss, spots can be inspected, and there is no exact line on the map. Amount of blood: a middle ground, easy to follow without looking fake.
- Animals easier to find and harder to spook than real life. The owner will say if it gets too easy.
- Real gear and real rules: magazine limits, bag limits, licences, bait laws.
- Level progression starting with the .30-30.
- X-ray follows the bullet through the animal, with hide and muscle opening as it passes. The flat cutaway version was disliked.
- Every new map gets its own animals, sounds, hunting cabin and fishing cabin.
- Asset packs (animals, fish, rifles, anatomy, sounds, pictures) are usually made in ChatGPT from a written list.

## Running and shipping
- Plain HTML, CSS and ES modules with three.js 0.188 (WebGL). No build step: serve the folder and open it.
- `index.html#maine` (or `minnesota`, `texas`, `savanna`, `alaska`) skips the main menu. Useful for tests.
- Push to `main` and GitHub Pages serves it a minute or two later. Bump `VERSION` in `src/game/perf.js` every release.
- `.glb` and `.bin` files here are gzipped without changing their names. `unpack()` reads both packed and plain files, so new assets can be added plain.
- `window.NW` exposes game internals for tests (player, world, save, `startHunt`, `openCamp`, `fire`, `sit`, `doCall` and more).
- The repo is public: never commit keys or personal information.
- Saves live in the browser. Old saves must keep loading: `fresh()` in `src/game/save.js` fills in anything missing.

## Where things are
| Part | Files |
|---|---|
| Boot, main loop, hunt flow, buttons | `src/main.js` |
| Main menu and map picker | `src/game/menu.js`, pictures in `assets/maps/` |
| Camp tabs | `src/game/screens.js`; fishing in `src/fish/ui.js`; garage in `src/game/garage.js` |
| Save | `src/game/save.js`; levels in `src/game/level.js` |
| Map, and your marks on it and the compass | `src/game/map.js`, `src/game/pins.js` |
| Tree stands, tripod, blind, bait piles | `src/game/stands.js` |
| Species, calls (`CALLS`), bait (`BAIT`), stands, maps | `src/sim/species.js` |
| Dinosaurs: everything that sets each one apart (species, body, gait, senses, tags, pay, jobs, calls, tracks, hints) | `src/sim/dinos.js`; models from `tools/dinos/` |
| Cabins you can start from | `src/game/homes.js`; where they stand: `WANT` and `huts()` in `src/world/terrain.js` |
| Hunting rules | `src/sim/law.js` |
| Rifles, cartridges, loads, scopes | `src/sim/data.js` |
| Gunsmith parts, recoil, loudness (`hush`) | `src/sim/build.js` |
| Bullet flight and wounds | `src/sim/ballistics.js`, `drag.js`, `terminal.js` |
| Rifle models, parts, recovered bullets | `src/gun/` |
| Animal behavior, movement, ragdoll, anatomy | `src/beast/`; coats, antlers and size variation in `src/wildlife/` |
| Ducks, geese and doves: flocks, flight, decoys, falling, floating | `src/beast/fowl.js`; the rig is `FowlRig` in `src/beast/animate.js`; run `python -B tools/stanley/flocks.py` after the base generator for the ten non-mallard birds |
| Shotguns and mallard | Run `python -B tools/stanley/shotguns.py` and `python -B tools/stanley/mallard.py` after the base generators to restore the upgraded models. Uses NumPy, SciPy and Pillow. Keep Fold.L and Fold.R for FowlRig. |
| Blood and sign | `src/game/blood.js` |
| Hit report, X-ray | `src/game/autopsy.js`, `cine.js` |
| Field dressing, fish cleaning | `src/game/dressing.js`, `knife.js`, `src/fish/clean.js`, `src/game/village.js` |
| Fishing | `src/fish/` |
| Side-by-sides and boats | `src/game/rides.js` |
| Land, trees, water | `src/world/`; roads, clearings, ponds and small streams of the outer land: `src/world/outland.js`; the Minnesota lake map: `src/world/lakes.js` and `lakeroads.js` |
| Sound | `src/core/audio.js`, bundles in `sounds/` |
| Graphics settings and performance log | `src/game/gfx.js`, `perf.js`, `gputest.js` |

## Decisions worth knowing
- **Menus:** map and difficulty are chosen only on the main menu. Camp holds tags, gear, rifles and the rest. "Main menu" saves and reloads the page. The button in the corner of camp goes back outside once you have been out (`W.been`), because the owner kept landing on the main menu by mistake; the main menu is under the jobs on the Hunt tab and at the top of Settings. Scopes are in the Gunsmith.
- **Ammo:** several loads can be carried, with limits on foot. Hold reload to switch. Sights stay set for the load you left with. The side-by-side box refills you.
- **Bullets:** each recovered bullet is modeled by construction (copper petals, bonded mushroom, cup and core, partition and so on).
- **3½ inch slugs** work in every 12 gauge in the game, whatever the real chamber. The owner asked for that. Speeds are estimates.
- **Muzzle devices:** a brake cuts recoil and is heard farther. A suppressor means game spooks from less than half as far, with **no velocity loss**. Every rifle takes one except the Model 94; the 870 shotgun does not either.
- **Stands:** one on foot, or as many as you own near the side-by-side. They stay until taken down. A tree stand needs a straight, bare trunk. Up high, animals see and smell you less, but moving shows you. A blind hides movement.
- **Bait:** two on foot. Game comes over hours, mostly early and late.
  - Maine in October: none for deer, moose, turkey or bear. Coyote and fox are fine.
  - Texas: fine for the game on that map.
  - Alaska: none for hoofed game, and no salt.
  - Minnesota: none for deer, and no hunting turkeys over it. Bears are fine.
  - Africa: the game's own landowner rule, not a researched law.
  - A baited illegal animal is taken by the warden with a fine. Action difficulty ignores bait law.
- **No call on purpose:** kudu, elephant, rhino, Dall sheep, bison and hares.
- **Cabins:** hunting and fishing cabins are known from the start, three more per map sit by the roads and are found within 100 m. Found ones can be started from and driven to. Saved per map in `S.huts` as `h0` to `h2`, so keep the order of `WANT`.
- **Knife steps:** `fit()` in `src/game/knife.js` keeps everything a finger must reach on the screen and clear of the text. Steps that need care say to go slowly.
- **Animals on several maps:** `map` in `src/sim/species.js` is the first map an animal was made for and `mixes` lists the others with its share there. Ask with `onMap` and `ofMap`, never by comparing `map`. Sounds from another map's bundle come along by name (`visits` in `src/core/audio.js`). Nothing from the other maps fits Africa.
- **Map size:** 2 miles across (`LIMIT` 1609 m from the middle, land to `HALF` 1664). The old 1.2 mile middle (`OLD`) is the same ground as before, apart from a few new roads and streams near its edge, so saved marks and stands still fit. Grids and hashes there count from `-OLD`; keep that if the size changes again.
- **Small waters:** `PONDS3` and `BROOKS3` in `src/world/outland.js` say where each one is, how deep, and which fish it holds (`fish`) and how big they grow (`size`). `waterId(x,z)` and `WATERS` match a place to its water. No list means the same fish as the main lake and river. Boats work on the main lake only.
- **Minnesota lake map:** northeast Minnesota, modelled on Lake Vermilion, and the map for fishing. `MIN` in `src/world/terrain.js` marks it. It uses Maine woods and weather with its own lake beds, loon calls and loading artwork. The big lake is joined basins, narrows, islands and reefs (`BASINS`, `NARROWS`, `ISLES`, `REEFS`) at the one water level boats need. Moose and wolf are left out because the state has no open season on them. Rules are the 2026 ones for that lake, including lengths that must go back (`slot` in `ALSO` and `lim`).
- **Minnesota fish models** now cover 27 species across all waters. Seven new models join the eight remade ones. White crappie and freshwater drum reuse the Texas files with Minnesota entries in `ALSO`. A zero mix keeps a fish on named waters in `src/world/lakes.js`. Use `mnBag` for the shared sunfish and crappie counts. Lake whitefish has its own 48 cm model, scaled separately from the 39 cm gameplay midpoint. Keep the shapes in `assets/fish/far_minnesota.bin` in sync with individual `_far.glb` files used elsewhere.
- **Stanley's January asset pass** uses new textures and geometry for the birds, shotguns, decoys and lake props. The grouse ruff is part of the neck. Keep the separate Fold bones used by FowlRig. The checked-in GLBs are the masters. Earlier scripts in `tools/stanley`, `tools/guns` and `tools/birds` produce older models and can overwrite these. The six audio banks and byte ranges in `sounds/index.json` must ship together.
- **Lake props:** `lakeLife` in `src/world/water.js` puts wild rice in the rice beds and a canoe by two docks (`assets/gear/`). `lodge.glb` and `throwline.glb` are not used yet.
- **Jurassic lagoon (Stanley)** has four park fish in `assets/fish/far_jurassic.bin`. The rest use their original packs. Keep `hookOffset` for the sawfish mouth and `bottom` for both bottom feeders. The five-ounce trophy strip uses cut bait preferences.
- **Fish on several maps:** `ALSO` in `src/fish/data.js`, with the count and the limits there. Ask with `fishOf`, `limOf` and `mixOf`, never by comparing `map`. Walleye and rock bass stay out of Maine.
- **Cabins stay as they are:** no new ones on the outer land, so the drive gives people a reason to buy the side by side.
- **Dinosaurs** (map id `jurassic`): one table, `src/sim/dinos.js`, and the other files read their part with `pick()`. Ten kinds. `biped` walks on the hind pair in the normal `Rig` with the arms tucked, and one broken hind leg puts it down. `rally`: packmates join a charge. `tailer`: Stegosaurus and Ankylosaurus turn round and swing. `dine`: Tyrannosaurus (and now and then a raptor) walks toward a gunshot. Field work is the `cull` job in `dressing.js`: chip, muscle sample, claw. No bag, magazine or bait rules there, only tags ("cull orders").
- **Dinosaur models** are Stanley's (branch `stanley/dinosaurs`), fitted with `python3 tools/dinos/fit.py <folder with the delivered .glb files> [ids]`: it packs the three detail levels and builds `body_<id>.bin` (bones and organs) to the shape of that model. Run it again for any changed model. Do not run `make.py`, which makes the old stand-ins under the same names. In `src/sim/dinos.js`, `p` is measured from the model; the width is the trunk without the legs, or dead bodies get propped up by their own legs. The jaw is shut at rest; `gape` in `animate.js` is how far it opens and `b.roar` opens it with the voice.
- **Dinosaur voices** are recordings in `sounds/jurassic.bin`. The made-up voices in `audio.js` (`DV`) only play if those are missing.
- **Dead bodies** (`ragdoll.js`): joints may not move the middle of the body sideways. Leave that rule in, or heavy animals slide metres.
- **.577 Tyrannosaur** (`hannibal` rifle, `577` cartridge): level 12, or level 6 while hunting the Jurassic facility (`park`). The model is a stand-in made from the CZ 550 by `tools/samuel/hannibal.py`; a real one goes in under the same file name, with its own entry in `guns.json`. No drag figures were published for its bullets, so `bc` is worked out from shape and weight.
- **Flock birds:** species with `flock:1` are never in `S.herd`. `Flocks` makes them near the player and lets them go when far off. `W.beasts` holds both, so check `b.fowl` where a herd rule must not apply. `mig:1` brings the three-shell rule, `water:1` the lead ban.
- **Bird rules** (`birdLaw`, `bagLaw` in `src/sim/law.js`): shotgun only, no lead on ducks and geese, a day's limit per map. Action difficulty skips them. The sources are in the comments there. A gun's `cap` counts every shell in it, so the plug makes it 3.
- **Leading birds:** Action leads a flying bird for you when you are on it, Balanced goes part of the way, True to life does nothing (`lead` in `src/main.js`).
- **Decoys:** ducks on shallow water, geese and doves on dry ground, one spread on foot. Birds that fall on the water are pulled in with a throw line or picked up from the boat.
- **No seasons:** the owner wants regulations and tags, not hunting seasons. Every animal on a map can be hunted there with a tag.
- **Map marks:** up to 24 per map. Marks on things that are gone (a stand taken down) disappear.
- **Fish pay:** `worth()` in `src/fish/ui.js`, made from a kind's `fee` and its size. Two good walleye come to about a deer. Change it there, not in each `fee`.
- **Automatic resolution:** `detail()` in `src/main.js` moves one size at a time through `post.levels`, judges each step by the next full second, and gives detail back only when two steps in a row gain nothing. It runs in every graphics setting except Manual, which stays exactly where it is set.
- **Heat:** the owner's phone holds 60 fps for about a minute, then iOS slows the graphics chip to roughly half. Judge speed by the warm part of a log. On Alaska the warm cost was about 16 ms plus 2.3 ms per 100,000 triangles.
- **Deep lake beds** are drawn as one plain color where the water hides them (`bdK` in `src/world/terrain.js`). It reads the same depth picture as the water, at the spot where the line of sight meets the surface. Change `CLARITY` in `water.js` and `BEDK` together.
- **Dressing:** quality moves the payout. Elephant and rhino are a village job.

## Traps already hit
- Short CSS class names clash (`.mt`, `.cs`, `.ch` are taken). Check `style.css` first.
- Building shaders during play freezes phones. Warm them up while loading (`src/core/warm.js`), or use `compile` for models that load later, as the boats do.
- Too much graphics memory freezes the picture on iPhone. Keep shadows and textures lean.
- Dead bodies: anything that limits how fast a body part moves up must never hold it below the ground, or bodies vanish into steep hills (`src/beast/ragdoll.js`).
- Animals slow down uphill by species (`CLIMB` in `src/beast/ai.js`), and hurt ones go around steep faces.
- Rig code divides by time: never call a bird's `step(0)`, use a few milliseconds.
- Anything timed in a flock uses `Flock.later`, not `setTimeout`, so that a pause holds it.
- Feathers and fins are two sheets a hair apart. In the hit report both sides are drawn, so the inside is pushed back in depth (`gl_FragDepth` in `src/wildlife/coat.mjs`), or tails turn flesh pink.
- Jungle grass is about twice as tall as Maine's, so on the Jurassic map blood on plants sits higher, wider and more often (`JUR` in `src/game/blood.js`). Put low, nobody can see it.
- Blood must sit on the real ground or plant surface, or it looks like it floats.

## Not checked yet
- `2027-01-01p` went out early at the owner's request. On the Jurassic map these are untested: landing the four new fish, the boat and side-by-side, found cabins, how the sounds come across, and speed on a real iPhone. The other maps were not reloaded after the dinosaur merge, apart from a few deer falls in Maine.
- The newest release was tested in a desktop browser at phone size, not on a real iPhone.
- Tree stands were tried in Maine only, not in Alaska.
- Mallard, snow goose, dove and grouse hunts, the three shotguns and several Minnesota fish were played in a desktop browser at phone size. The other birds, the decoys and real iPhone memory use are still unchecked with the redone models. Field and tackle clips in sounds/field.bin and sounds/tackle.bin have offsets in sounds/index.json. Keep the procedural audio fallbacks. Painted decoys and optional props come from tools/stanley/gear.py.
- Bait numbers may be generous, above all corn in Texas.

## History
`git log` has one line per release, oldest at the bottom.
