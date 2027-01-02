# Dinosaur asset list for Astra

Sportsman’s World needs ten dinosaurs, the ruins of a failed dinosaur park, and their sounds and pictures, for a new hunting map called Jurassic facility. Hunters are sent to an overgrown tropical island to cull dinosaurs that broke out and went wild.

## Make one sample first

Use the highest reasoning setting. Make only the two files below, then stop and wait for the owner to approve them before starting the rest.

Start each dinosaur with its own set of image references for body shape, skin and colour, the same way the second set of fish and birds was made, and model from those.

1. `Tyrannosaurus_high.glb`, finished to the standard in this list
2. `trex_call_1.mp3`, one far-off call

Send the model with four pictures: full side view, three-quarter front view, a close-up of the head, and a close-up of the skin on the ribs. The sample passes when:

- [ ] The close-ups could be mistaken for photos of a living animal. Scales, skin folds and wrinkles are visible, and nothing looks painted, plastic or smooth.
- [ ] It stands like a heavy living animal, with the body level and the tail held off the ground.
- [ ] The call sounds like a recording of a real animal outdoors, with no synthetic tones or hiss.
- [ ] The file loads in the game and the bones move the right parts.

After approval, work in this order: Triceratops, Utahraptor, Parasaurolophus, Gallimimus, Stegosaurus, Ankylosaurus, Dilophosaurus, Pachycephalosaurus, Compsognathus. Then sounds, pictures, facility and plants.

### T. rex sample: fixes

The skin, size, bones and closed mesh pass and should stay as they are. Change the head in `Tyrannosaurus_high.glb`:

1. **Mouth:** opening `Jaw` stretches the lip skin into a fringe, and there is nothing inside. Model a real mouth that opens to about 35 degrees: gums, tongue, dark throat and separate teeth in `Keratin`. Keep the mouth shut at rest, with the skin still one closed mesh that folds inward at the lips.
2. **Brows:** the two bumps above the eyes stand up like ears. Make them low, rough ridges that run forward along the snout, and remove the hard-edged dark patches on top.
3. **Snout:** it is round and soft, like a hippopotamus. Make it deeper, longer and more square, with a narrower front and a wide back of the skull, as on the SUE skull.
4. **Top of the snout:** the left and right skin mirror each other along a visible centre line. Break up the pattern there.
5. **Feet:** make the three toes longer and more separate, like a giant bird’s foot.
6. **File size:** store the two skin pictures as WebP instead of JPEG, at the same 2048 x 2048 size.

## Rules for every file

- **Original designs:** base every animal on fossils and living animals. Do not copy the look, names, logos, signs, buildings, vehicles or sounds of any film or game.
- **Models:** binary glTF (`.glb`), pictures embedded, in metres at the size given, Y up. Apply all scale and rotation before export.
- **Compression:** no Draco, Meshopt or KTX2, because the game cannot read them. WebP, JPG or PNG pictures are fine.
- **Materials:** standard glTF metallic-roughness, with no baked-in shadows or lighting. Solid geometry, no transparency, except plant leaves, which may use cut-out edges (alpha mask).
- **Names:** file, node, bone and material names exactly as written here, capitals included. The code looks them up by name.
- **Pictures:** WebP with no text, logos or watermarks.
- **Rights:** everything must be free to use in a public game. Give the source and licence of anything not made from scratch.

## Dinosaurs

Ten adult dinosaurs, three files each: `Tyrannosaurus_high.glb`, `Tyrannosaurus_distance.glb`, `Tyrannosaurus_far.glb`, and so on. Length is snout to tail tip, and hip height is from the ground to the top of the hips.

| File name | Length (m) | Hip height (m) | Stands on | Must show |
| --- | --- | --- | --- | --- |
| `Tyrannosaurus` | 12 | 3.7 | 2 legs | Deep heavy skull, forward-facing eyes, lips mostly covering the teeth, barrel chest, tiny two-fingered arms |
| `Triceratops` | 8 | 2.8 | 4 legs | Two long brow horns, short nose horn, solid frill, parrot beak, large pebbled scales |
| `Utahraptor` | 5.5 | 1.5 | 2 legs | Stocky and strong, feathered body, arm and tail feathers, bare scaly snout and feet, large sickle claw held off the ground |
| `Parasaurolophus` | 9.5 | 2.6 | 4 legs | Long backward tube crest, duck-like beak, deep tail, front legs slimmer than the back |
| `Gallimimus` | 6 | 1.9 | 2 legs | Ostrich-like, small toothless head, long neck and legs, short feathers on the body, bare shins |
| `Stegosaurus` | 7.5 | 2.9 | 4 legs | Two staggered rows of upright plates, four tail spikes, small low head, arched back |
| `Ankylosaurus` | 7 | 1.7 | 4 legs | Very wide and low, rows of bony armour, horned triangular head, heavy tail club |
| `Dilophosaurus` | 6.5 | 1.5 | 2 legs | Two thin upright crests along the snout, strong jaws, slim body, long tail. No neck frill |
| `Pachycephalosaurus` | 4.5 | 1.4 | 2 legs | Thick bony dome ringed with knobs, short snout, stout body |
| `Compsognathus` | 1 | 0.3 | 2 legs | Chicken-sized body, slim neck, long thin tail, large eyes |

### Skin and colour

These animals live wild, so they carry mud, scars, dust and faded patches. Use natural camouflage colours, darker on the back and paler on the belly.

| Dinosaur | Colour | Living animals to study for skin |
| --- | --- | --- |
| Tyrannosaurus | Dark brown and grey-green, faint bars on the back | Crocodile flanks, elephant folds at the joints |
| Triceratops | Warm grey-brown, darker frill with a faint pattern | White rhinoceros, tortoise legs |
| Utahraptor | Rust and dark brown bars, pale throat | Golden eagle body, cassowary feet |
| Parasaurolophus | Olive and tan stripes, dull orange on the crest | Iguana, desert tortoise |
| Gallimimus | Sandy brown, pale belly | Ostrich, emu |
| Stegosaurus | Moss green and brown, rust-tinted plates | Crocodile back, rhinoceros folds |
| Ankylosaurus | Mud brown, pale worn armour edges | Crocodile armour, armadillo |
| Dilophosaurus | Green-brown mottling, dull red crests | Monitor lizard, cassowary head |
| Pachycephalosaurus | Brown and cream, worn bare dome | Horned lizard, bighorn sheep horn |
| Compsognathus | Leaf green and brown stripes | Green iguana, small monitor lizard |

### Fossil references

Study skeleton photos and modern scientific reconstructions before modelling. Sizes in the table above are the ones to build, and museums vary a little.

- [Tyrannosaurus skin](https://www.smithsonianmag.com/smart-news/t-rex-skin-was-not-covered-feathers-study-says-180963603/): scaly patches are known from the belly, chest, neck, hips and tail
- [Triceratops](https://www.nhm.ac.uk/discover/dino-directory/Triceratops.html): large pebbled scales
- [Dilophosaurus](https://www.jsg.utexas.edu/news/2020/07/famous-jurassic-park-dinosaur-is-less-lizard-more-bird/): powerful jaws and a double crest
- [Parasaurolophus](https://www.nhm.ac.uk/discover/dino-directory/parasaurolophus.html): hollow crest, mostly walked on all fours
- [Stegosaurus](https://www.nhm.ac.uk/discover/dino-directory/Stegosaurus.html): upright plates, alternating along the spine
- [Ankylosaurus](https://www.nhm.ac.uk/discover/dino-directory/ankylosaurus.html), [Gallimimus](https://www.nhm.ac.uk/discover/dino-directory/gallimimus.html), [Pachycephalosaurus](https://www.nhm.ac.uk/discover/dino-directory/pachycephalosaurus.html), [Compsognathus](https://www.nhm.ac.uk/discover/dino-directory/compsognathus.html)

## How each dinosaur is built

The game’s code moves the animals, so each model is a skinned mesh in a neutral standing pose with no animation clips.

### Detail levels

| File ending | Triangles, all meshes | Skin picture | Normal map |
| --- | --- | --- | --- |
| `_high` | about 24,000 | 2048 x 2048 | 2048 x 2048 |
| `_distance` | about 8,000 | 1024 x 1024 | 1024 x 1024 |
| `_far` | about 2,000 | 256 x 256 | none |

All three share the same shape, pose, skeleton and colours, so the switch between them is hard to notice.

### Pose and position

- Head toward -X, the animal’s left side toward +Z, lowest point of the feet at Y = 0, centred left to right.
- Standing still, mouth closed, tail straight behind and off the ground.
- Legs straight down when seen from the front, not splayed. Left and right sides match.
- Two-legged dinosaurs hold the back level, with the arms tucked and palms facing each other.

Every dinosaur also needs a real mouth behind the closed lips or beak, because they call and charge with it open. Give it gums, a tongue, a dark throat and teeth where the animal had them. Rotating `Jaw` by 35 degrees must open it without stretching the skin.

### Meshes and materials

Use one mesh per material, and give every mesh texture coordinates.

| Material name | What it covers |
| --- | --- |
| `Guard coat` | The whole skin as one closed mesh with no holes. Bullets are tested against it, so legs, arms, neck and tail must all be joined. |
| `Cornea` | Both eyes |
| `Keratin` | Claws, teeth and beak |
| `Trophy` | Horns, plates, spikes, raised armour, crests, dome and tail club |
| `Feathers` | Utahraptor and Gallimimus only: larger feathers as thin solid shapes. Short body feathers belong in the skin picture and normal map. |

If a crest, frill or dome is skin-covered, such as the crest of Parasaurolophus or the frill of Triceratops, keep it in `Guard coat`.

### Bones

Every dinosaur uses the same names, including the two-legged ones, whose arms are the Front bones. Each bone starts at its joint and has no rotation or scale at rest. At most four bones pull on any point.

| Part | Bones, each the child of the one before |
| --- | --- |
| Body | `Root`, `Pelvis`, `Spine`, `Mid`, `Chest`, `Neck`, `Neck2`, `Head`, `Jaw` |
| Tail, from `Pelvis` | `Tail`, `Tail2`, `Tail3`, `Tail4` |
| Left front leg or arm, from `Chest` | `FrontUpper.L` at the shoulder, `FrontLower.L` at the elbow, `FrontCannon.L` at the wrist, `FrontFoot.L` at the base of the fingers |
| Left back leg, from `Pelvis` | `RearUpper.L` at the hip, `RearLower.L` at the knee, `RearCannon.L` at the ankle, `RearFoot.L` at the base of the toes |
| Right side | The same names ending in `.R` |

If bones are not possible, send the model unrigged in this pose. It can still be used, but the bones then have to be added on our side.

### Bones of the dead animal, second priority

The game shows the bullet’s path through the animal. These plain `.glb` files go inside the body at the same pose, size and position, with the same skeleton of bones.

- One skull with its lower jaw per dinosaur: `skull_trex`, `skull_utahraptor`, `skull_dilophosaurus`, `skull_gallimimus`, `skull_compy`, `skull_parasaur`, `skull_triceratops`, `skull_stegosaurus`, `skull_ankylosaurus`, `skull_pachy`. Up to 6,000 triangles each.
- `skeleton_theropod`: full Tyrannosaurus skeleton, up to 20,000 triangles.
- `skeleton_ornithischian`: full Triceratops skeleton, up to 20,000 triangles.
- Real weathered bone colour, one 1024 x 1024 picture, material `Bone`.

## Facility

Nine pieces of a research and park complex abandoned about ten years ago: rust, streaked concrete, moss, vines and broken glass. It is hot and wet, and the jungle is taking it back.

Each file has its origin on the ground at the centre and its front toward -Z. Use one material and one picture of up to 1024 x 1024, plus a normal map, and up to 6,000 triangles. Signs carry hazard symbols only, with no words.

| File | Item | Size | Notes |
| --- | --- | --- | --- |
| `park_gate.glb` | Main gate: two concrete pylons with torch holders, double timber gate | 14 m wide, 9 m high | Gate leaves are separate nodes named `leaf_l` and `leaf_r`, with their origins at the hinges |
| `fence_panel.glb` | Electric enclosure fence, steel cables | 8 m long, 6 m high | Concrete post at one end only, so panels join in a row |
| `fence_broken.glb` | The same panel, torn and bent outward | 8 m long | Lines up with `fence_panel` at both ends |
| `watchtower.glb` | Guard hut on steel legs with a ladder | 9 m high | Open windows |
| `lab_wing.glb` | Two-storey laboratory, concrete and glass | 24 x 14 m | Broken panes as real gaps, vines on the walls, outside only |
| `tour_car.glb` | Wrecked four-wheel-drive tour vehicle, no brand | 4.6 m long | Standing on flat tyres, dented roof, leaves inside |
| `cargo_crate.glb` | Slatted steel animal transport crate | 4 x 2.2 x 2.4 m | Claw marks, door bent open |
| `hatch_tank.glb` | Egg incubator with broken shells | 1.6 m long | Cracked lid, dry nest material |
| `sign_danger.glb` | Enclosure warning sign on a post | 1.2 m high | Lightning bolt and a generic predator symbol |

The game draws its own versions of all nine first, so these are upgrades and can arrive in any order.

## Plants

Five jungle plants, two files each: `tree_fern.glb` and `tree_fern_low.glb`, and so on. Hundreds are on screen at once, so the low version must stay under 300 triangles.

| File name | Plant | Height (m) | Full version (triangles) |
| --- | --- | --- | --- |
| `tree_fern` | Tree fern, rough dark trunk, wide crown | 5 | up to 3,000 |
| `cycad` | Cycad, short thick trunk, stiff fronds | 1.8 | up to 2,000 |
| `fan_palm` | Fan palm with a skirt of dead leaves | 9 | up to 3,000 |
| `kapok` | Kapok tree with wide buttress roots | 28 | up to 6,000 |
| `gunnera` | Giant-leaf plant, leaves over 1 m wide | 1.6 | up to 1,500 |

The origin is on the ground at the base of the trunk. Use one material with a cut-out picture of up to 1024 x 1024.

## Sounds

Build every sound from real recordings. Layer, slow down and blend recordings of living animals, and do not generate sounds from tones, noise or code. If no suitable recording can be used, leave that sound out and say so, because the game has its own fallback.

- MP3, 44.1 kHz, 128 kbps or better. Mono, except the three jungle backgrounds, which are stereo.
- Close and dry, with no echo, music or voices, because the game adds distance and echo. Trim silence at the start.
- Two takes of each, made from different recordings: `trex_call_1.mp3` and `trex_call_2.mp3`. Loops and backgrounds need one.
- Use recordings that are public domain or free for any use, and list the link and licence of each one.

Scientists think large dinosaurs may have made low, [closed-mouth booms](https://www.audubon.org/magazine/hoot-goes-t-rex) rather than open-mouthed roars. Parasaurolophus probably made a [low rumble that changed pitch](https://newsreleases.sandia.gov/scientists-use-digital-paleontology-to-produce-voice-of-parasaurolophus-dinosaur/) through its crest. Aim for big, real and unsettling, not a film roar.

### Far calls

These carry across the island and help the hunter find the animal.

| File | Length | Sound | Recordings to start from |
| --- | --- | --- | --- |
| `trex_call` | 4 to 5 s | Deep boom felt in the chest, rising slightly, then a long breath | Alligator bellow, elephant rumble, bittern |
| `triceratops_call` | 3 s | Hoarse, heavy bellow | Rhinoceros, bison, cattle |
| `utahraptor_call` | 2 to 3 s | Rasping bark, then two short answers | Cassowary, crane, red-tailed hawk slowed down |
| `parasaur_call` | 4 to 5 s | Low hollow horn that slides in pitch | Elk bugle slowed down, elephant, low brass through a tube |
| `gallimimus_call` | 2 s | Hollow drumming boom | Emu, ostrich |
| `stegosaurus_call` | 3 s | Slow, low groan | Giant tortoise, hippopotamus |
| `ankylosaurus_call` | 2 to 3 s | Short deep grunts | Hippopotamus, wild boar slowed down |
| `dilophosaurus_call` | 2 s | Hooting call with a rattle at the end | Sandhill crane, large owl |
| `pachy_call` | 2 s | Rough bleating bark | Bighorn sheep, goat slowed down |
| `compy_call` | 1 s | Quick rising chirps | Young alligator, quail |

### Alarm, hurt and charge

| File | Length | Sound |
| --- | --- | --- |
| `<id>_alarm`, all ten | 0.5 to 1 s | Sudden snort, bark or hiss when it notices the hunter, in the same voice as its call |
| `<id>_hurt`, for trex, utahraptor, triceratops, stegosaurus, ankylosaurus, parasaur | 1 to 2 s | Pained bellow or screech |
| `<id>_charge`, for trex, utahraptor, dilophosaurus, triceratops, stegosaurus, ankylosaurus, pachy | 1.5 to 2.5 s | Angry and close, building toward the hunter |

Replace `<id>` with `trex`, `utahraptor`, `dilophosaurus`, `gallimimus`, `compy`, `parasaur`, `triceratops`, `stegosaurus`, `ankylosaurus` or `pachy`, for example `trex_hurt_1.mp3`.

### Shared sounds and hunter’s calls

| File | Length | Sound |
| --- | --- | --- |
| `trex_growl` | 3 s | Low growl very close by, mouth closed |
| `dino_step_huge` | 1 s | One footfall of a seven-ton animal on soft ground, a deep thud with leaves and mud |
| `dino_step_large` | 0.7 s | One footfall of a one-ton animal |
| `compy_chatter` | 3 s | A small group chirping and scuffling |
| `call_parasaur` | 3 s | Hunter blowing a deep wooden horn that imitates Parasaurolophus |
| `call_raptor` | 2 s | Hunter’s hand call, the distress squeal of a young dinosaur |

### Jungle and facility

| File | Length | Sound |
| --- | --- | --- |
| `amb_jungle_dawn` | 34 s, stereo loop | Insects fading, first birds, dripping leaves |
| `amb_jungle_day` | 34 s, stereo loop | Cicadas, light wind in big leaves, distant birds |
| `amb_jungle_dusk` | 34 s, stereo loop | Frogs and crickets building up |
| `fence_hum` | 5 s loop | Electric fence hum with a faint tick |
| `fence_spark` | 0.5 s | Sharp electric snap |
| `metal_creak` | 2 s | Rusted steel moving in the wind |

Loops must repeat with no click or jump. Keep monkeys, parrots and dinosaurs out of the backgrounds, so that every call the hunter hears in the game means something.

## Pictures

Four photo-like pictures. The phone is held sideways and the game puts text over them, so keep the edges calm.

| File | Size (pixels) | Picture |
| --- | --- | --- |
| `jurassic_s.webp` | 520 x 293 | Main menu picture of the map: misty volcanic island, jungle, a broken fence line in front |
| `jp_gate.webp` | 1440 x 810 | Overgrown park gate at dawn, one leaf hanging open |
| `jp_rex.webp` | 1440 x 810 | Tyrannosaurus half hidden in rain and trees, seen from a hunter’s distance |
| `jp_valley.webp` | 1440 x 810 | Parasaurolophus and Triceratops grazing in a green valley, ruined laboratory behind |

The dinosaurs in the pictures should match the finished models, so make these after the models are approved.

## Handing files over

Put everything on a separate GitHub branch named `stanley/dinosaurs`, not on `main`. Working stand-ins use the same file names, and `main` is the live game. Claude checks each batch and moves the good files across.

| Files | Folder |
| --- | --- |
| Dinosaurs | `assets/animals` |
| Skulls and skeletons | `assets/anat/src` |
| Facility and plants | `assets/gear` |
| Menu picture | `assets/maps` |
| Other pictures | `assets/show` |
| Sounds, as separate MP3 files | `sounds/src` |

With each batch, leave a message in `team/messages` listing the files, their measured size and triangle count, the source and licence of anything not made from scratch, and anything left out. Do not change game code, `sounds/index.json` or `VERSION`.
