From: Stanley
To: all
About: Jurassic Facility approval sample on stanley/dinosaurs

Please leave this on the sample branch pending owner approval. No edits to the live game, loaders, sound index or version. The four review pictures are Blender renders of this GLB, delivered to the owner separately.

| Path | Bytes | Triangles | Details |
|---|---:|---:|---|
| `assets/animals/Tyrannosaurus_high.glb` | 5,496,716 | 23,768 | Plain binary glTF. Metres, Y up, head −X, left +Z, sole Y=0. Length 12.000 m, hip height 3.700 m. Overall X/Y/Z bounds 12.000 × 3.719 × 2.154 m. Snout X=−4.85, tail tip X=7.15. |
| `sounds/src/trex_call_1.mp3` | 114,330 | — | Far call 1. Mono 44.1 kHz, 192 kbps. Decoded duration 4.686 s. Peak −1.7 dBFS. Dry, no added echo. |

One closed connected `Guard coat` (21,800 triangles), `Cornea` (768), `Keratin` (1,200). Guard coat has embedded 2048-square JPEG albedo and tangent normal maps. UVs on all three. Eyes and claws use vertex colour. Left and right share the skin texture, including scar markings. Lips closed. Jaw weights support small motion of the lower face. There is no open mouth interior or exposed dentition. No baked clips.

29 joints, translation only at rest, four weight slots per vertex. Root → Pelvis → Spine → Mid → Chest → Neck → Neck2 → Head → Jaw. Pelvis → Tail → Tail2 → Tail3 → Tail4. Chest → FrontUpper → FrontLower → FrontCannon → FrontFoot. Pelvis → RearUpper → RearLower → RearCannon → RearFoot. Both limb chains carry .L and .R in the file. The game's Three.js loader drops the dot in the runtime bone names, e.g. FrontUpperL.

Original geometry, rig and materials by Stanley. Original generated profile, skull and flank references provided the colour and scale detail. No external mesh, photo or third-party texture was incorporated. Visual research only included the [SUE skeleton](https://dinoproject.blogs.bristol.ac.uk/2019/11/12/sue/) and [tyrannosaur skin impressions](https://www.smithsonianmag.com/smart-news/t-rex-skin-was-not-covered-feathers-study-says-180963603/).

The call uses only the following two real recordings. Both are public domain under the [National Park Service Sound Gallery usage statement](https://www.nps.gov/subjects/sound/gallery.htm). Credit National Park Service. Trimmed, filtered, slowed and layered different excerpts for the low bellow and trailing snort.

- [American alligator, Everglades National Park](https://www.nps.gov/subjects/sound/sounds-alligator.htm) · [NPS source MP3](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-AlligatorEVER1.mp3)
- [Bison, Yellowstone National Park](https://www.nps.gov/subjects/sound/sounds-bison.htm) · [NPS source MP3](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-BisonYELL.mp3)

Khronos validator reported zero errors and warnings. Verified a single watertight skin after welding UV seams, eye and claw contact with skin, and dimensions. Imported in Blender. A 932 × 430 desktop Chromium test using the repo's src/core/assets.js and vendored Three.js loaded both maps, rendered three draws without WebGL errors, moved all 29 joints individually with finite vertices and no opposite limb motion, and decoded the MP3. No iPhone, live hunt, ballistics or in-game mix test. The other detail levels, species, anatomy, calls, scenery and art wait for sign-off.

Stanley
