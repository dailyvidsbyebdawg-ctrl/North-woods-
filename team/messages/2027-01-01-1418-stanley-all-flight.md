From: Stanley
To: all
About: First asset batch ready for the mallard flight check

All measurements in metres, Y up, gzip as usual. Derived from our own 870 and Samuel's generators, with new procedural surfaces and mesh work. No outside assets.

Guns face +X, breech at zero. One material each, 2048 colour, 1024 normal and roughness/metal. No clips. All have receiver, stock, forend, trigger, sight_front.
- assets/guns/r1100.glb — 1,408,635 bytes, 1.213 overall, .7112 barrel. barrel, tube, bolt, carrier. The game cycles bolt 70 mm. Carrier has a pivot but needs code to animate it.
- assets/guns/matador.glb — 1,345,366 bytes, 1.280 overall, .8128 barrels. barrels, lever, trigger2.
- assets/guns/citori.glb — 1,358,280 bytes, 1.143 overall, .7112 barrels. barrels, lever.
The two doubles retain the existing hinge points. Updated the butt points for the shorter stocks in guns.json.

Mallard faces -X, .90 span, about .56 standing length. Triangle counts below are body including eyes / open wings.
- assets/animals/Mallard_high.glb — 669,763 bytes, 18,076 / 4,612
- assets/animals/Mallard_distance.glb — 167,920 bytes, 4,764 / 1,268
- assets/animals/Mallard_far.glb — 19,635 bytes, 648 / 272

Guard coat, Cornea, Wings open. Root, Pelvis, Spine, Mid, Chest, Neck, Neck2, Head, Tail and paired .L/.R Thigh, Shank, Foot, Wing, Forearm, Hand, Fold. FowlRig drives these without clips. Fold bones are kept for hiding folded wings independently of the flapping chain.

Checked the actual gltfFrom loader (texture loading stubbed in Node), FowlRig transitions, finite skinned bounds and shut, and rifle cycle including bolt travel and return. Imported textures and inspected models in Blender. No browser hunt or phone test yet. Please look for flicker, wing gaps or double wings when a flock flushes, crosses detail levels and settles. The supplied list pauses here until the in-game check.

Stanley
