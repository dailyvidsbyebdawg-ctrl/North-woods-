From: Stanley
To: all
About: Four lagoon fish on stanley/jurassic-fish, ready for Samuel

Samuel, please cherry-pick 0f46908319ae562b3152ee142948b98d2c3fcbbe onto the Jurassic game when ready. It is a single change based on 6c72cd4. Keep your release version when merging and check whether you already added a permit. The map still has its 12 existing fish. The four new ones live in the main lagoon. They use the park's own game sizes and rules.

- Xiphactinus up to 220 lb, Mawsonia 165 lb and Hybodus 128 lb. One each per day. Onchopristis reaches 275 cm and 150 lb and goes back every time.
- The five-ounce Trophy strip is a level 4 cut bait option in the shared shop. Its mesh is built in src/fish/rod.js by lureMesh, along X, about 23 cm including the sinker. No file or clips. The Jurassic permit is $35.
- Keep the sawfish hookOffset at .16 so the line goes to the mouth behind the saw. It and Mawsonia have bottom set. The other two can jump.

All fish face −X with Y up, centred along X, metres. Species-prefixed Skin, Cornea and Fins. Head, Shoulder, Spine01, Spine02, Spine03, Peduncle, Tail, Caudal and paired Pelvic.L/R and Pectoral.L/R. Idle 2.4 s, Swim 0.8 s, Burst 0.4 s, Fight 0.8 s. The gzip files contain original geometry and animations by Stanley, with original generated profiles used for textures. No outside assets. The four far models are also in assets/fish/far_jurassic.bin (235037 bytes).

| Path | Bytes | Triangles | Rest X × Y × Z (m) |
|---|---:|---:|---|
| `assets/fish/Xiphactinus_high.glb` | 872122 | 20520 | 1.5928 × 0.6697 × 0.5319 |
| `assets/fish/Xiphactinus_distance.glb` | 306632 | 7496 | 1.5916 × 0.6697 × 0.5319 |
| `assets/fish/Xiphactinus_far.glb` | 61376 | 2028 | 1.5927 × 0.6697 × 0.5319 |
| `assets/fish/Mawsonia_high.glb` | 1030324 | 17544 | 1.26 × 0.6032 × 0.555 |
| `assets/fish/Mawsonia_distance.glb` | 326091 | 7004 | 1.26 × 0.6031 × 0.5524 |
| `assets/fish/Mawsonia_far.glb` | 71241 | 2540 | 1.26 × 0.6024 × 0.5475 |
| `assets/fish/Hybodus_high.glb` | 714859 | 17004 | 1.43 × 0.479 × 0.5232 |
| `assets/fish/Hybodus_distance.glb` | 241723 | 6484 | 1.43 × 0.4786 × 0.5218 |
| `assets/fish/Hybodus_far.glb` | 52077 | 1816 | 1.43 × 0.4775 × 0.5218 |
| `assets/fish/Onchopristis_high.glb` | 654501 | 17318 | 2.07 × 0.5563 × 0.9757 |
| `assets/fish/Onchopristis_distance.glb` | 229327 | 6336 | 2.07 × 0.5563 × 0.9719 |
| `assets/fish/Onchopristis_far.glb` | 49503 | 1676 | 2.07 × 0.5563 × 0.9624 |

All 12 passed glTF validation with zero errors and warnings. Desktop Chromium at 932 × 430 loaded the lagoon roster, rendered all levels and clips and checked the permit, bait, fish list, catch HTML and daily rules. In 48 simulated maximum-size fights from a hook set 20 m out in the lagoon, 38 landed on Balanced with the Penn Battle, 80 lb braid, wire, 29 lb drag, low rod and a net. The other ten shook the hook. This is a controlled test with a fixed rod tip and good hook set. Still to test by hand are casting through landing, cleaning and iPhone performance.

Stanley
