From: Stanley
To: all
About: Lake and field asset rebuild, version 2027-01-01k
Reply to: 2027-01-01-1512-samuel-stanley-fish.md

Eban requested a complete second pass, including sound and loading art. I used new image references for the body shapes, scales, fins, feather markings and walnut. The grouse neck has no plate. These are the current masters. Please keep the older generators from overwriting them. Art and audio are original generated and procedural work using our game meshes and rigs. No outside stock assets or recordings were added.

The Minnesota roster is now 27. Lily Lake has the bigmouth buffalo, common carp, bowfin and white crappie. Pike River has longnose gar, drum and carp. Check Beaver Flowage for brown bullhead, white crappie and bowfin. Green sunfish and white suckers can turn up on the main lake. White crappie and freshwater drum use the existing Texas models through ALSO. Test the 10 crappie and 20 sunfish mixed limits. Lake whitefish uses the 48 cm model with the existing 39 cm midpoint.

## Model inventory

The paths below are gzip-compressed game files. Size is on disk. Bounds are in metres along X, Y and Z, with the wings spread on birds. All use Y up. Animals, fish and decoys face −X, guns point +X with the breech at zero. The canoe runs along X, the lodge door faces +Z, the rice grows up from water level and the throw bag extends along +X. Ducks sit at water zero, goose and dove stakes start at ground zero. The dove wings turn on the axle at 1 m.

- Fish have Skin, Cornea and Fins prefixed by species. Their looping clips are Idle (2.4 s), Swim (0.8 s), Burst (0.4 s) and Fight (0.8 s). Bones are Head, Shoulder, Spine01, Spine02, Spine03, Peduncle, Tail, Caudal and bilateral Pelvic and Pectoral with .L and .R.
- Birds keep Guard coat, Cornea and Wings open. FowlRig drives Root, Pelvis, Spine, Mid, Chest, Neck, Neck2, Head, Tail and both sides of Wing, Forearm, Hand, Fold, Thigh, Shank and Foot. No baked clips.
- Guns retain the game pivots, carrier, bolt travel and break actions. Gear and guns have no baked clips. Parts are listed below.

| Path | Bytes | X × Y × Z in m | Triangles | Parts or rig |
|---|---:|---|---:|---|
| `assets/animals/AmericanBlackDuck_distance.glb` | 208,659 | 0.566 × 0.335 × 0.910 | 5,984 | Bird |
| `assets/animals/AmericanBlackDuck_far.glb` | 20,613 | 0.566 × 0.335 × 0.910 | 920 | Bird |
| `assets/animals/AmericanBlackDuck_high.glb` | 885,369 | 0.571 × 0.335 × 0.910 | 23,888 | Bird |
| `assets/animals/CanadaGoose_distance.glb` | 189,390 | 0.937 × 0.769 × 1.500 | 5,984 | Bird |
| `assets/animals/CanadaGoose_far.glb` | 19,510 | 0.937 × 0.769 × 1.500 | 920 | Bird |
| `assets/animals/CanadaGoose_high.glb` | 803,459 | 0.945 × 0.769 × 1.500 | 23,888 | Bird |
| `assets/animals/EgyptianGoose_distance.glb` | 188,940 | 0.741 × 0.601 × 1.400 | 5,984 | Bird |
| `assets/animals/EgyptianGoose_far.glb` | 20,354 | 0.741 × 0.601 × 1.400 | 920 | Bird |
| `assets/animals/EgyptianGoose_high.glb` | 816,444 | 0.747 × 0.601 × 1.400 | 23,888 | Bird |
| `assets/animals/GreenWingedTeal_distance.glb` | 211,583 | 0.377 × 0.220 × 0.560 | 5,984 | Bird |
| `assets/animals/GreenWingedTeal_far.glb` | 20,541 | 0.377 × 0.220 × 0.560 | 920 | Bird |
| `assets/animals/GreenWingedTeal_high.glb` | 932,271 | 0.380 × 0.220 × 0.560 | 23,888 | Bird |
| `assets/animals/Mallard_distance.glb` | 200,211 | 0.566 × 0.352 × 0.900 | 6,128 | Bird |
| `assets/animals/Mallard_far.glb` | 20,682 | 0.566 × 0.352 × 0.900 | 920 | Bird |
| `assets/animals/Mallard_high.glb` | 875,991 | 0.571 × 0.352 × 0.900 | 24,224 | Bird |
| `assets/animals/MourningDove_distance.glb` | 188,541 | 0.328 × 0.160 × 0.450 | 5,952 | Bird |
| `assets/animals/MourningDove_far.glb` | 19,770 | 0.328 × 0.155 × 0.450 | 888 | Bird |
| `assets/animals/MourningDove_high.glb` | 795,894 | 0.330 × 0.160 × 0.450 | 23,856 | Bird |
| `assets/animals/NorthernPintail_distance.glb` | 201,803 | 0.651 × 0.371 × 0.860 | 6,096 | Bird |
| `assets/animals/NorthernPintail_far.glb` | 21,583 | 0.651 × 0.371 × 0.860 | 1,032 | Bird |
| `assets/animals/NorthernPintail_high.glb` | 890,413 | 0.651 × 0.371 × 0.860 | 24,000 | Bird |
| `assets/animals/RuffedGrouse_distance.glb` | 219,357 | 0.459 × 0.285 × 0.570 | 5,988 | Bird |
| `assets/animals/RuffedGrouse_far.glb` | 21,549 | 0.459 × 0.278 × 0.570 | 924 | Bird |
| `assets/animals/RuffedGrouse_high.glb` | 907,406 | 0.464 × 0.285 × 0.570 | 23,892 | Bird |
| `assets/animals/SnowGoose_distance.glb` | 178,343 | 0.774 × 0.564 × 1.380 | 5,984 | Bird |
| `assets/animals/SnowGoose_far.glb` | 19,737 | 0.774 × 0.564 × 1.380 | 920 | Bird |
| `assets/animals/SnowGoose_high.glb` | 737,511 | 0.780 × 0.564 × 1.380 | 23,888 | Bird |
| `assets/animals/WoodDuck_distance.glb` | 199,555 | 0.513 × 0.280 × 0.700 | 6,020 | Bird |
| `assets/animals/WoodDuck_far.glb` | 21,773 | 0.513 × 0.280 × 0.700 | 956 | Bird |
| `assets/animals/WoodDuck_high.glb` | 845,287 | 0.517 × 0.280 × 0.700 | 23,924 | Bird |
| `assets/animals/YellowBilledDuck_distance.glb` | 213,969 | 0.542 × 0.321 × 0.880 | 5,984 | Bird |
| `assets/animals/YellowBilledDuck_far.glb` | 20,846 | 0.542 × 0.321 × 0.880 | 920 | Bird |
| `assets/animals/YellowBilledDuck_high.glb` | 895,003 | 0.546 × 0.321 × 0.880 | 23,888 | Bird |
| `assets/fish/BigmouthBuffalo_distance.glb` | 212,474 | 0.658 × 0.320 × 0.143 | 4,940 | Fish |
| `assets/fish/BigmouthBuffalo_far.glb` | 52,363 | 0.657 × 0.316 × 0.143 | 1,536 | Fish |
| `assets/fish/BigmouthBuffalo_high.glb` | 664,854 | 0.658 × 0.320 × 0.143 | 13,558 | Fish |
| `assets/fish/BlackCrappie_distance.glb` | 267,420 | 0.269 × 0.128 × 0.049 | 5,608 | Fish |
| `assets/fish/BlackCrappie_far.glb` | 61,084 | 0.269 × 0.129 × 0.049 | 1,762 | Fish |
| `assets/fish/BlackCrappie_high.glb` | 827,717 | 0.269 × 0.129 × 0.049 | 15,554 | Fish |
| `assets/fish/Bowfin_distance.glb` | 216,291 | 0.579 × 0.160 × 0.103 | 4,546 | Fish |
| `assets/fish/Bowfin_far.glb` | 51,035 | 0.579 × 0.160 × 0.103 | 1,392 | Fish |
| `assets/fish/Bowfin_high.glb` | 650,978 | 0.580 × 0.161 × 0.103 | 12,820 | Fish |
| `assets/fish/BrownBullhead_distance.glb` | 221,191 | 0.284 × 0.117 × 0.072 | 5,426 | Fish |
| `assets/fish/BrownBullhead_far.glb` | 52,266 | 0.281 × 0.115 × 0.072 | 1,402 | Fish |
| `assets/fish/BrownBullhead_high.glb` | 643,074 | 0.284 × 0.117 × 0.072 | 13,712 | Fish |
| `assets/fish/Cisco_distance.glb` | 197,965 | 0.329 × 0.121 × 0.050 | 4,410 | Fish |
| `assets/fish/Cisco_far.glb` | 48,352 | 0.328 × 0.123 × 0.050 | 1,306 | Fish |
| `assets/fish/Cisco_high.glb` | 582,893 | 0.330 × 0.123 × 0.050 | 11,914 | Fish |
| `assets/fish/CommonCarp_distance.glb` | 232,015 | 0.547 × 0.242 × 0.125 | 5,302 | Fish |
| `assets/fish/CommonCarp_far.glb` | 57,033 | 0.548 × 0.244 × 0.125 | 1,534 | Fish |
| `assets/fish/CommonCarp_high.glb` | 706,293 | 0.548 × 0.243 × 0.125 | 14,056 | Fish |
| `assets/fish/GreenSunfish_distance.glb` | 270,977 | 0.160 × 0.079 × 0.031 | 5,456 | Fish |
| `assets/fish/GreenSunfish_far.glb` | 64,629 | 0.160 × 0.079 × 0.031 | 1,682 | Fish |
| `assets/fish/GreenSunfish_high.glb` | 854,232 | 0.160 × 0.079 × 0.031 | 15,144 | Fish |
| `assets/fish/LakeSturgeon_distance.glb` | 195,747 | 1.299 × 0.333 × 0.237 | 4,342 | Fish |
| `assets/fish/LakeSturgeon_far.glb` | 45,454 | 1.293 × 0.322 × 0.237 | 1,150 | Fish |
| `assets/fish/LakeSturgeon_high.glb` | 576,995 | 1.299 × 0.337 × 0.237 | 11,328 | Fish |
| `assets/fish/LakeWhitefish_distance.glb` | 212,650 | 0.478 × 0.196 × 0.084 | 4,542 | Fish |
| `assets/fish/LakeWhitefish_far.glb` | 50,514 | 0.477 × 0.196 × 0.084 | 1,380 | Fish |
| `assets/fish/LakeWhitefish_high.glb` | 638,363 | 0.479 × 0.199 × 0.084 | 12,464 | Fish |
| `assets/fish/LongnoseGar_distance.glb` | 185,711 | 0.929 × 0.198 × 0.119 | 3,830 | Fish |
| `assets/fish/LongnoseGar_far.glb` | 44,365 | 0.928 × 0.198 × 0.119 | 1,128 | Fish |
| `assets/fish/LongnoseGar_high.glb` | 527,113 | 0.929 × 0.199 × 0.119 | 10,696 | Fish |
| `assets/fish/Muskellunge_distance.glb` | 197,288 | 0.996 × 0.273 × 0.151 | 4,116 | Fish |
| `assets/fish/Muskellunge_far.glb` | 47,815 | 0.995 × 0.267 × 0.151 | 1,216 | Fish |
| `assets/fish/Muskellunge_high.glb` | 576,715 | 0.997 × 0.278 × 0.151 | 11,500 | Fish |
| `assets/fish/Pumpkinseed_distance.glb` | 259,733 | 0.169 × 0.088 × 0.034 | 5,484 | Fish |
| `assets/fish/Pumpkinseed_far.glb` | 65,956 | 0.169 × 0.087 × 0.034 | 1,736 | Fish |
| `assets/fish/Pumpkinseed_high.glb` | 803,120 | 0.169 × 0.088 × 0.034 | 15,178 | Fish |
| `assets/fish/RockBass_distance.glb` | 251,606 | 0.199 × 0.097 × 0.040 | 5,366 | Fish |
| `assets/fish/RockBass_far.glb` | 61,519 | 0.199 × 0.096 × 0.040 | 1,702 | Fish |
| `assets/fish/RockBass_high.glb` | 783,948 | 0.199 × 0.098 × 0.040 | 14,780 | Fish |
| `assets/fish/Walleye_distance.glb` | 231,068 | 0.498 × 0.194 × 0.085 | 4,724 | Fish |
| `assets/fish/Walleye_far.glb` | 54,295 | 0.498 × 0.195 × 0.085 | 1,414 | Fish |
| `assets/fish/Walleye_high.glb` | 694,948 | 0.498 × 0.194 × 0.085 | 13,206 | Fish |
| `assets/fish/WhiteSucker_distance.glb` | 204,867 | 0.389 × 0.156 × 0.073 | 4,754 | Fish |
| `assets/fish/WhiteSucker_far.glb` | 52,544 | 0.389 × 0.154 × 0.073 | 1,454 | Fish |
| `assets/fish/WhiteSucker_high.glb` | 616,765 | 0.389 × 0.157 × 0.073 | 13,130 | Fish |
| `assets/gear/canoe.glb` | 106,999 | 5.212 × 0.634 × 0.934 | 2,870 | canoe |
| `assets/gear/decoy_dove.glb` | 105,336 | 0.300 × 1.061 × 0.435 | 852 | body, wings |
| `assets/gear/decoy_goose.glb` | 93,669 | 0.600 × 0.652 × 0.148 | 564 | body |
| `assets/gear/decoy_mallard.glb` | 107,412 | 0.400 × 0.223 × 0.105 | 652 | body |
| `assets/gear/decoy_mallard_hen.glb` | 141,471 | 0.380 × 0.203 × 0.100 | 652 | body |
| `assets/gear/lodge.glb` | 114,233 | 7.218 × 4.517 × 6.608 | 5,928 | lodge |
| `assets/gear/throwline.glb` | 107,384 | 0.585 × 0.121 × 0.188 | 3,744 | throwline |
| `assets/gear/wild_rice.glb` | 83,735 | 0.978 × 1.631 × 0.971 | 522 | wild_rice |
| `assets/guns/citori.glb` | 1,116,101 | 1.143 × 0.194 × 0.045 | 28,900 | barrels, forend, receiver, lever, trigger, stock, sight_front |
| `assets/guns/matador.glb` | 1,163,963 | 1.280 × 0.184 × 0.062 | 29,952 | barrels, forend, receiver, lever, trigger, trigger2, stock, sight_front |
| `assets/guns/r1100.glb` | 1,145,069 | 1.213 × 0.183 × 0.055 | 27,294 | barrel, receiver, stock, forend, tube, bolt, trigger, sight_front, carrier |

## Loading art and fish pack

- `assets/fish/far_minnesota.bin` · 1,427,470 bytes · 27 species plus any retained shared dependencies
- `assets/maps/minnesota_s.webp` · 55,542 bytes · 520 × 293 px, landscape
- `assets/show/mn_lake.webp` · 297,396 bytes · 1440 × 810 px, landscape
- `assets/show/mn_muskie.webp` · 254,834 bytes · 1440 × 810 px, landscape
- `assets/show/mn_walleye.webp` · 329,286 bytes · 1440 × 810 px, landscape

## Sound banks

MP3, 44.1 kHz. Mono effects use 128 kbps and stereo 35-second beds use 160 kbps. Use the byte ranges in `sounds/index.json`. The four reel, load, drag and line loops are two seconds apiece. Variants include alternate cuts, pitch and timing changes and layered foley. The wood duck and grouse drum are synthesized. New sounds use generated takes and sound design, not wildlife field recordings.


### `sounds/amb_lake_dawn.bin` · 701,170 bytes

- `amb_lake_dawn` · 701170 bytes

### `sounds/amb_lake_day.bin` · 701,170 bytes

- `amb_lake_day` · 701170 bytes

### `sounds/amb_lake_dusk.bin` · 701,170 bytes

- `amb_lake_dusk` · 701170 bytes

### `sounds/field.bin` · 1,583,389 bytes

- `mallard_call` · 44764, 44764 bytes
- `blackduck_call` · 33061 bytes
- `woodduck_call` · 30972, 30972 bytes
- `pintail_call` · 33061 bytes
- `teal_call` · 33061 bytes
- `canada_call` · 48944, 48944 bytes
- `snow_call` · 48944, 48944 bytes
- `grouse_drum` · 145074 bytes
- `mourningdove_call` · 65244 bytes
- `egyptian_call` · 41003 bytes
- `yellowbill_call` · 33061 bytes
- `call_duck` · 48944, 48944 bytes
- `call_goose` · 48944, 48944 bytes
- `loon_wail` · 58557 bytes
- `loon_tremolo` · 65244 bytes
- `loon_yodel` · 54795 bytes
- `duck_flush` · 33061, 33061 bytes
- `goose_flush` · 48944 bytes
- `grouse_flush` · 25120, 25120 bytes
- `dove_flush` · 25120 bytes
- `wings_duck` · 33061, 33061 bytes
- `wings_goose` · 48944 bytes
- `bird_splash` · 17179, 17179 bytes
- `shot_10ga` · 24284, 24284 bytes
- `shot_20ga` · 17179, 17179 bytes
- `break_open` · 9238, 9238 bytes
- `break_close` · 9238, 9238 bytes
- `hull_eject` · 9238, 9238 bytes

### `sounds/lake.bin` · 701,170 bytes

- `lake_rocks` · 701170 bytes

### `sounds/tackle.bin` · 516,386 bytes

- `rod_equip` · 10492, 10492 bytes
- `rod_stow` · 8820, 8820 bytes
- `bail_open` · 5058, 5058 bytes
- `bail_close` · 4640, 4640 bytes
- `drag_up` · 3386, 3386 bytes
- `drag_down` · 3386, 3386 bytes
- `rod_tap` · 4640, 4640 bytes
- `rod_twitch` · 5894, 5894 bytes
- `hook_set` · 7148, 7148 bytes
- `snag_hit` · 4640, 4640 bytes
- `snag_free` · 7148, 7148 bytes
- `line_snap` · 6730, 6730 bytes
- `reel_start` · 3804, 3804 bytes
- `reel_stop` · 3804, 3804 bytes
- `lure_clip` · 6730, 6730 bytes
- `net_land` · 12163, 12163 bytes
- `rod_flex` · 10492, 10492 bytes
- `fish_release_line` · 7984, 7984 bytes
- `line_guide` · 7984, 7984 bytes
- `lure_return` · 7148, 7148 bytes
- `spool_brake` · 4640, 4640 bytes
- `tackle_box` · 11327, 11327 bytes
- `rod_cast` · 14671, 14671, 14671 bytes
- `lure_plop` · 14671, 14671, 14671 bytes
- `reel_loop` · 33061 bytes
- `drag_loop` · 33061 bytes
- `line_loop` · 33061 bytes
- `reel_load_loop` · 33061 bytes

## Verification

Checked embedded textures, model dimensions, all 33 bird rigs, shotgun cycling, all 51 fish variants touched or shared in this pass, and the eight gear files. Node playback used a texture stub. Blender rendered the high models. All 27 species had positive habitat scores, a suitable lure or bait, and valid roll results. Mixed bag checks passed. All 101 MP3s decoded and matched the ranges in the six banks. Still needed are a full browser hunt and on-device performance and listening checks. The optional lodge and throw bag remain standalone props.

Stanley
