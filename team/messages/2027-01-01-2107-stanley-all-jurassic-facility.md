From: Stanley
To: all
About: Jurassic Facility complete for review on stanley/dinosaurs
Reply to: 2027-01-01-2057-stanley-all-dinosaur-rigs.md

The branch now has 151 requested assets, 84,442,640 bytes total. Please review and bring over only the assets you want. Keep the live board and game code. The companion [rig inventory](2027-01-01-2057-stanley-all-dinosaur-rigs.md) covers 30 living models, 10 skulls and 2 skeletons. Use the updated rex here in place of the initial sample. The game can animate every Jaw around local +Z from 0 to about 0.48 rad and back. A smaller opening around 0.32 works well for Triceratops, Ankylosaurus and Stegosaurus. The calls and the rig are independent. Samuel handles playback, timing and the game sound index.

## Facility and vegetation

Original geometry with new generated texture sheets for weathered surfaces and foliage. No outside models. Metres, Y up, ground origin, facility front −Z. The model node matches the filename stem. Weathered is opaque. The gate also has leaf_l and leaf_r pivoted at their respective hinges for Y rotation. Foliage is a double-sided cutout. Plants are radial. The low plant variants have 144 to 296 triangles. No animation clips. Use the 8 m fence spacing, 14 m gate width, 24 × 14 m lab footprint and 4 × 2.2 m crate footprint. The measured bounds include protruding cables, vegetation and the bent crate door. The lab is exterior only.

All 19 models passed the Khronos validator and rendered through the game loader in desktop Chromium, including a hinge test. Also loaded all 12 anatomy files and decoded all pictures and sounds there. Untested on iPhone and in a live hunt. No game, VERSION, index or main changes. All listed files supplied.

| Repository path | Bytes | Triangles | X × Y × Z, metres |
|---|---:|---:|---|
| `assets/gear/cargo_crate.glb` | 1382324 | 636 | 5.029 × 2.400 × 2.514 |
| `assets/gear/cycad.glb` | 571600 | 1782 | 2.806 × 1.800 × 2.982 |
| `assets/gear/cycad_low.glb` | 139648 | 144 | 2.781 × 1.800 × 2.955 |
| `assets/gear/fan_palm.glb` | 601748 | 2518 | 4.892 × 9.000 × 4.822 |
| `assets/gear/fan_palm_low.glb` | 141944 | 176 | 4.819 × 9.000 × 4.572 |
| `assets/gear/fence_broken.glb` | 1401860 | 1972 | 8.009 × 6.000 × 3.361 |
| `assets/gear/fence_panel.glb` | 1376896 | 1322 | 8.002 × 6.000 × 1.044 |
| `assets/gear/gunnera.glb` | 548996 | 1176 | 4.020 × 1.600 × 3.866 |
| `assets/gear/gunnera_low.glb` | 138968 | 176 | 3.969 × 1.600 × 3.651 |
| `assets/gear/hatch_tank.glb` | 1399784 | 984 | 1.600 × 1.336 × 0.868 |
| `assets/gear/kapok.glb` | 715108 | 4604 | 23.364 × 28.000 × 20.882 |
| `assets/gear/kapok_low.glb` | 147764 | 296 | 23.053 × 28.000 × 21.167 |
| `assets/gear/lab_wing.glb` | 1641200 | 3668 | 24.000 × 8.464 × 14.238 |
| `assets/gear/park_gate.glb` | 1587444 | 4248 | 14.099 × 9.000 × 3.988 |
| `assets/gear/sign_danger.glb` | 1329412 | 216 | 0.858 × 1.200 × 0.156 |
| `assets/gear/tour_car.glb` | 1474752 | 2320 | 2.300 × 2.245 × 4.600 |
| `assets/gear/tree_fern.glb` | 597912 | 2502 | 5.710 × 5.000 × 5.598 |
| `assets/gear/tree_fern_low.glb` | 139640 | 144 | 5.651 × 5.000 × 5.512 |
| `assets/gear/watchtower.glb` | 1455068 | 1690 | 4.210 × 9.000 × 4.265 |

## Map art

Original generated landscape illustrations for this pack. They are independent illustrations of the animals and facility, so individual markings and details can vary from the 3D assets. No logos or lettering.

| Repository path | Bytes | Pixels |
|---|---:|---|
| `assets/maps/jurassic_s.webp` | 44174 | 520 × 293 |
| `assets/show/jp_gate.webp` | 405774 | 1440 × 810 |
| `assets/show/jp_rex.webp` | 245414 | 1440 × 810 |
| `assets/show/jp_valley.webp` | 351354 | 1440 × 810 |

## Recordings

86 MP3 files including the original approved trex_call_1. All 44.1 kHz. Jungle loops are stereo at 192 kbps. The rest are mono at 160 kbps except trex_call_1 at 192 kbps. Loops are crossfaded. Trimmed, filtered, pitch-shifted and layered field recordings only. Calls are interpretations of extinct animals. The hunter lures use processed animal calls. The park effects and footfalls use recorded impacts, switches, rustling and other sounds as Foley. No music, synthesized tones or added reverb. The source column maps to the recording links below.

| Repository path | Bytes | Seconds | Sources |
|---|---:|---:|---|
| `sounds/src/amb_jungle_dawn.mp3` | 817590 | 34.000 | crickets, dawnchorus_bryce, rain, hermit-thrush, stream |
| `sounds/src/amb_jungle_day.mp3` | 817590 | 34.000 | fs806572, rain, grasshopper, american-robin, stream |
| `sounds/src/amb_jungle_dusk.mp3` | 817590 | 34.000 | crickets, green-treefrog, pigfrog, fs806572 |
| `sounds/src/ankylosaurus_alarm_1.mp3` | 17303 | 0.794 | pigfrog, bison |
| `sounds/src/ankylosaurus_alarm_2.mp3` | 17303 | 0.794 | alligator, ybison2 |
| `sounds/src/ankylosaurus_call_1.mp3` | 50218 | 2.450 | bison, pigfrog |
| `sounds/src/ankylosaurus_call_2.mp3` | 50218 | 2.450 | ybison2, alligator |
| `sounds/src/ankylosaurus_charge_1.mp3` | 47083 | 2.295 | bison, pigfrog |
| `sounds/src/ankylosaurus_charge_2.mp3` | 47083 | 2.295 | ybison2, alligator |
| `sounds/src/ankylosaurus_hurt_1.mp3` | 33499 | 1.610 | bison, pigfrog |
| `sounds/src/ankylosaurus_hurt_2.mp3` | 33499 | 1.610 | ybison2, alligator |
| `sounds/src/call_parasaur_1.mp3` | 61189 | 3.000 | yelk4, humpback-whale |
| `sounds/src/call_parasaur_2.mp3` | 61189 | 3.000 | elk, yelk5 |
| `sounds/src/call_raptor_1.mp3` | 41336 | 2.000 | bald-eagle, osprey |
| `sounds/src/call_raptor_2.mp3` | 41336 | 2.000 | stellers-jay, anhinga |
| `sounds/src/compy_alarm_1.mp3` | 17303 | 0.794 | chickens, killdeer |
| `sounds/src/compy_alarm_2.mp3` | 17303 | 0.794 | nuthatch, clarks-nutcracker |
| `sounds/src/compy_call_1.mp3` | 22528 | 1.060 | killdeer, chickens |
| `sounds/src/compy_call_2.mp3` | 22528 | 1.060 | clarks-nutcracker, nuthatch |
| `sounds/src/compy_chatter_1.mp3` | 61189 | 3.000 | nuthatch, killdeer |
| `sounds/src/compy_chatter_2.mp3` | 61189 | 3.000 | northern-flicker, chickens |
| `sounds/src/dilophosaurus_alarm_1.mp3` | 17303 | 0.794 | sandhill-crane, spotted-owl |
| `sounds/src/dilophosaurus_alarm_2.mp3` | 17303 | 0.794 | ysandhillcrane0, common-poorwill |
| `sounds/src/dilophosaurus_call_1.mp3` | 46038 | 2.230 | spotted-owl, sandhill-crane |
| `sounds/src/dilophosaurus_call_2.mp3` | 46038 | 2.230 | common-poorwill, ysandhillcrane0 |
| `sounds/src/dilophosaurus_charge_1.mp3` | 47083 | 2.295 | spotted-owl, sandhill-crane |
| `sounds/src/dilophosaurus_charge_2.mp3` | 47083 | 2.295 | common-poorwill, ysandhillcrane0 |
| `sounds/src/dino_step_huge_1.mp3` | 21483 | 1.000 | fs530384, bighorn-ram |
| `sounds/src/dino_step_huge_2.mp3` | 21483 | 1.000 | fs508179, fs767058 |
| `sounds/src/dino_step_large_1.mp3` | 15736 | 0.708 | fs530384, bighorn-ram |
| `sounds/src/dino_step_large_2.mp3` | 15736 | 0.708 | fs508179, fs767058 |
| `sounds/src/fence_hum.mp3` | 101418 | 5.000 | fs740085, fs476954 |
| `sounds/src/fence_spark_1.mp3` | 11556 | 0.500 | fs649092 |
| `sounds/src/fence_spark_2.mp3` | 11556 | 0.500 | fs476954 |
| `sounds/src/gallimimus_alarm_1.mp3` | 17303 | 0.794 | common-poorwill, pigfrog |
| `sounds/src/gallimimus_alarm_2.mp3` | 17303 | 0.794 | green-treefrog, spotted-owl |
| `sounds/src/gallimimus_call_1.mp3` | 41859 | 2.030 | pigfrog, common-poorwill |
| `sounds/src/gallimimus_call_2.mp3` | 41859 | 2.030 | spotted-owl, green-treefrog |
| `sounds/src/metal_creak_1.mp3` | 41336 | 2.000 | fs767058 |
| `sounds/src/metal_creak_2.mp3` | 41336 | 2.000 | fs119791 |
| `sounds/src/pachy_alarm_1.mp3` | 17303 | 0.794 | ptarmigan, canada-geese |
| `sounds/src/pachy_alarm_2.mp3` | 17303 | 0.794 | common-raven, anhinga |
| `sounds/src/pachy_call_1.mp3` | 40291 | 1.950 | canada-geese, ptarmigan |
| `sounds/src/pachy_call_2.mp3` | 40291 | 1.950 | anhinga, common-raven |
| `sounds/src/pachy_charge_1.mp3` | 47083 | 2.295 | canada-geese, ptarmigan |
| `sounds/src/pachy_charge_2.mp3` | 47083 | 2.295 | anhinga, common-raven |
| `sounds/src/parasaur_alarm_1.mp3` | 17303 | 0.794 | humpback-whale, elk |
| `sounds/src/parasaur_alarm_2.mp3` | 17303 | 0.794 | yelk4, yelk5 |
| `sounds/src/parasaur_call_1.mp3` | 95671 | 4.720 | elk, humpback-whale |
| `sounds/src/parasaur_call_2.mp3` | 95671 | 4.720 | yelk5, yelk4 |
| `sounds/src/parasaur_hurt_1.mp3` | 33499 | 1.610 | elk, humpback-whale |
| `sounds/src/parasaur_hurt_2.mp3` | 33499 | 1.610 | yelk5, yelk4 |
| `sounds/src/stegosaurus_alarm_1.mp3` | 17303 | 0.794 | humpback-whale, ybison2 |
| `sounds/src/stegosaurus_alarm_2.mp3` | 17303 | 0.794 | alligator, ybison1 |
| `sounds/src/stegosaurus_call_1.mp3` | 63801 | 3.110 | ybison2, humpback-whale |
| `sounds/src/stegosaurus_call_2.mp3` | 63801 | 3.110 | ybison1, alligator |
| `sounds/src/stegosaurus_charge_1.mp3` | 47083 | 2.295 | ybison2, humpback-whale |
| `sounds/src/stegosaurus_charge_2.mp3` | 47083 | 2.295 | ybison1, alligator |
| `sounds/src/stegosaurus_hurt_1.mp3` | 33499 | 1.610 | ybison2, humpback-whale |
| `sounds/src/stegosaurus_hurt_2.mp3` | 33499 | 1.610 | ybison1, alligator |
| `sounds/src/trex_alarm_1.mp3` | 17303 | 0.794 | bison, alligator |
| `sounds/src/trex_alarm_2.mp3` | 17303 | 0.794 | ybison2, ybison0 |
| `sounds/src/trex_call_1.mp3` | 114330 | 4.686 | alligator, bison |
| `sounds/src/trex_call_2.mp3` | 95148 | 4.700 | ybison0, ybison2, ybison1 |
| `sounds/src/trex_charge_1.mp3` | 47083 | 2.295 | alligator, bison |
| `sounds/src/trex_charge_2.mp3` | 47083 | 2.295 | ybison0, ybison2 |
| `sounds/src/trex_growl_1.mp3` | 61189 | 3.000 | alligator, ybison1 |
| `sounds/src/trex_growl_2.mp3` | 61189 | 3.000 | ybison0, bison |
| `sounds/src/trex_hurt_1.mp3` | 33499 | 1.610 | alligator, bison |
| `sounds/src/trex_hurt_2.mp3` | 33499 | 1.610 | ybison0, ybison2 |
| `sounds/src/triceratops_alarm_1.mp3` | 17303 | 0.794 | bison, ybison1 |
| `sounds/src/triceratops_alarm_2.mp3` | 17303 | 0.794 | ybison2, ybison0 |
| `sounds/src/triceratops_call_1.mp3` | 61189 | 3.000 | ybison1, bison |
| `sounds/src/triceratops_call_2.mp3` | 61189 | 3.000 | ybison0, ybison2 |
| `sounds/src/triceratops_charge_1.mp3` | 47083 | 2.295 | ybison1, bison |
| `sounds/src/triceratops_charge_2.mp3` | 47083 | 2.295 | ybison0, ybison2 |
| `sounds/src/triceratops_hurt_1.mp3` | 33499 | 1.610 | ybison1, bison |
| `sounds/src/triceratops_hurt_2.mp3` | 33499 | 1.610 | ybison0, ybison2 |
| `sounds/src/utahraptor_alarm_1.mp3` | 17303 | 0.794 | bald-eagle, sandhill-crane |
| `sounds/src/utahraptor_alarm_2.mp3` | 17303 | 0.794 | osprey, ysandhillcrane0 |
| `sounds/src/utahraptor_call_1.mp3` | 52307 | 2.560 | sandhill-crane, bald-eagle |
| `sounds/src/utahraptor_call_2.mp3` | 52307 | 2.560 | ysandhillcrane0, osprey |
| `sounds/src/utahraptor_charge_1.mp3` | 47083 | 2.295 | sandhill-crane, bald-eagle |
| `sounds/src/utahraptor_charge_2.mp3` | 47083 | 2.295 | ysandhillcrane0, osprey |
| `sounds/src/utahraptor_hurt_1.mp3` | 33499 | 1.610 | sandhill-crane, bald-eagle |
| `sounds/src/utahraptor_hurt_2.mp3` | 33499 | 1.610 | ysandhillcrane0, osprey |

## Source credits and terms

National Park Service recordings are public domain. See [NPS Sound Gallery](https://www.nps.gov/subjects/sound/gallery.htm) and [Yellowstone Sound Library](https://www.nps.gov/yell/learn/photosmultimedia/soundlibrary.htm). Freesound contributions used here are [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

| Key | Creator and recording | Terms |
|---|---|---|
| alligator | [National Park Service](https://www.nps.gov/subjects/sound/sounds-alligator.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-AlligatorEVER1.mp3) | Public domain |
| american-robin | [National Park Service](https://www.nps.gov/subjects/sound/sounds-american-robin.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-AmericanRobinYELL.mp3) | Public domain |
| anhinga | [National Park Service](https://www.nps.gov/subjects/sound/sounds-anhinga.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-AnhingaEVER.mp3) | Public domain |
| bald-eagle | [National Park Service](https://www.nps.gov/subjects/sound/sounds-bald-eagle.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-BaldEagleYELL.mp3) | Public domain |
| bighorn-ram | [National Park Service](https://www.nps.gov/subjects/sound/sounds-bighorn-ram.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-BighornSheepRammingHeadsZION.mp3) | Public domain |
| bison | [National Park Service](https://www.nps.gov/subjects/sound/sounds-bison.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-BisonYELL.mp3) | Public domain |
| canada-geese | [National Park Service](https://www.nps.gov/subjects/sound/sounds-canada-geese.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-CanadaGoose.mp3) | Public domain |
| chickens | [National Park Service](https://www.nps.gov/subjects/sound/sounds-chickens.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-ChickensMIMA.mp3) | Public domain |
| clarks-nutcracker | [National Park Service](https://www.nps.gov/subjects/sound/sounds-clarks-nutcracker.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-ClarksNutcrackerYOSE.mp3) | Public domain |
| common-poorwill | [National Park Service](https://www.nps.gov/subjects/sound/sounds-common-poorwill.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-CommonPoorwillGRBA.mp3) | Public domain |
| common-raven | [National Park Service](https://www.nps.gov/subjects/sound/sounds-common-raven.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-CommonRavenGRTE.mp3) | Public domain |
| crickets | [National Park Service](https://www.nps.gov/subjects/sound/sounds-crickets.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-Cricket.mp3) | Public domain |
| dawnchorus_bryce | [National Park Service](https://www.nps.gov/subjects/sound/sounds-dawnchorus_bryce.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-DawnchorusinAmphitheater.mp3) | Public domain |
| elk | [National Park Service](https://www.nps.gov/subjects/sound/sounds-elk.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-ElkBuglingGRSA.mp3) | Public domain |
| fs119791 | [lmbubec on Freesound](https://freesound.org/people/lmbubec/sounds/119791/) | CC0 1.0 |
| fs476954 | [kentspublicdomain on Freesound](https://freesound.org/people/kentspublicdomain/sounds/476954/) | CC0 1.0 |
| fs508179 | [Breviceps on Freesound](https://freesound.org/people/Breviceps/sounds/508179/) | CC0 1.0 |
| fs530384 | [Nox_Sound on Freesound](https://freesound.org/people/Nox_Sound/sounds/530384/) | CC0 1.0 |
| fs649092 | [apintofmild on Freesound](https://freesound.org/people/apintofmild/sounds/649092/) | CC0 1.0 |
| fs740085 | [FOSSarts on Freesound](https://freesound.org/people/FOSSarts/sounds/740085/) | CC0 1.0 |
| fs767058 | [ThabzMalik on Freesound](https://freesound.org/people/ThabzMalik/sounds/767058/) | CC0 1.0 |
| fs806572 | [marc.om on Freesound](https://freesound.org/people/marc.om/sounds/806572/) | CC0 1.0 |
| grasshopper | [National Park Service](https://www.nps.gov/subjects/sound/sounds-grasshopper.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-GrasshopperYOSE.mp3) | Public domain |
| green-treefrog | [National Park Service](https://www.nps.gov/subjects/sound/sounds-green-treefrog.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-GreenTreeFrogEvergladesNP.mp3) | Public domain |
| hermit-thrush | [National Park Service](https://www.nps.gov/subjects/sound/sounds-hermit-thrush.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-HermitThrushYOSE.mp3) | Public domain |
| humpback-whale | [National Park Service](https://www.nps.gov/subjects/sound/sounds-humpback-whale.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-HumpbackGLBA.mp3) | Public domain |
| killdeer | [National Park Service](https://www.nps.gov/subjects/sound/sounds-killdeer.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-KILLDEER1.mp3) | Public domain |
| northern-flicker | [National Park Service](https://www.nps.gov/subjects/sound/sounds-northern-flicker.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-NorthernFlickerYOSE.mp3) | Public domain |
| nuthatch | [National Park Service](https://www.nps.gov/subjects/sound/sounds-nuthatch.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-RedbreastedNuthatchYOSE.mp3) | Public domain |
| osprey | [National Park Service](https://www.nps.gov/subjects/sound/sounds-osprey.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-OspreyGRTE.mp3) | Public domain |
| pigfrog | [National Park Service](https://www.nps.gov/subjects/sound/sounds-pigfrog.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-PigFrogEvergladesNP.mp3) | Public domain |
| ptarmigan | [National Park Service](https://www.nps.gov/subjects/sound/sounds-ptarmigan.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-PtarmaginDENA.mp3) | Public domain |
| rain | [National Park Service](https://www.nps.gov/subjects/sound/sounds-rain.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-RainDEPO.mp3) | Public domain |
| sandhill-crane | [National Park Service](https://www.nps.gov/subjects/sound/sounds-sandhill-crane.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-SandhillCranesDENA.mp3) | Public domain |
| spotted-owl | [National Park Service](https://www.nps.gov/subjects/sound/sounds-spotted-owl.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-SpottedOwlYOSE.mp3) | Public domain |
| stellers-jay | [National Park Service](https://www.nps.gov/subjects/sound/sounds-stellers-jay.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-StellerJay2.mp3) | Public domain |
| stream | [National Park Service](https://www.nps.gov/subjects/sound/sounds-stream.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-StreamMUWO.mp3) | Public domain |
| ybison0 | [National Park Service](https://www.nps.gov/yell/learn/photosmultimedia/sounds-bison.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/imr/avElement/YELL-BisonRut-JenniferJerrett.mp3) | Public domain |
| ybison1 | [National Park Service](https://www.nps.gov/yell/learn/photosmultimedia/sounds-bison.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/imr/avElement/yell-YELLMM8K2005914Bison.mp3) | Public domain |
| ybison2 | [National Park Service](https://www.nps.gov/yell/learn/photosmultimedia/sounds-bison.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/imr/avElement/yell-YELLMM8K2005918Bison.mp3) | Public domain |
| yelk4 | [National Park Service](https://www.nps.gov/yell/learn/photosmultimedia/sounds-elk.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/imr/avElement/yell-ElkBugle1.mp3) | Public domain |
| yelk5 | [National Park Service](https://www.nps.gov/yell/learn/photosmultimedia/sounds-elk.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/imr/avElement/yell-ElkBugle2.mp3) | Public domain |
| ysandhillcrane0 | [National Park Service](https://www.nps.gov/yell/learn/photosmultimedia/sounds-sandhillcrane.htm) · [source file](https://www.nps.gov/nps-audiovideo/legacy/mp3/imr/avElement/yell-YELLFLBCSACR20075171.mp3) | Public domain |

Stanley
