// One table for everything that differs between animals. Plain data, shared by the simulation, the animals and the career.
// k = body scale against a whitetail, hide/fat/skull = thickness in metres, need = chest energy (J) that drops it on the spot,
// res = seconds it can run on no blood, flow = share of blood volume pumped per second at rest.
export const SPECIES={
 deer:{n:'White-tailed buck',map:'maine',k:1,hide:.0035,fat:.005,skull:.007,need:310,res:10.5,flow:.095,fee:125,tag:{n:'Whitetail tag',p:35},have:2,mix:.42,down:1.0},
 bear:{n:'Black bear',map:'maine',k:1.15,hide:.0055,fat:.022,skull:.012,need:440,res:13,flow:.078,fee:185,tag:{n:'Bear tag',p:55},have:1,mix:.14,charge:15,hurtCharge:1,sound:'huff',down:1.0},
 moose:{n:'Bull moose',map:'maine',k:1.95,hide:.0065,fat:.006,skull:.016,need:560,res:15,flow:.080,fee:430,tag:{n:'Moose permit',p:160},have:0,mix:.12,charge:19,stand:.45,sound:'bull',down:1.25},
 snowshoe:{n:'Snowshoe hare',map:'maine',k:.25,small:1,hide:.0009,fat:0,skull:.0011,need:9,res:4,flow:.16,fee:14,tag:{n:'Hare licence, 4 a day',p:12,q:4},have:4,mix:.15,down:.55},
 fox:{n:'Red fox',map:'maine',k:.43,small:1,hide:.0016,fat:.001,skull:.0022,need:34,res:6,flow:.13,fee:42,tag:{n:'Fox licence',p:18},have:1,mix:.07,down:.7},
 turkey:{n:'Wild turkey',map:'maine',k:.42,small:1,bird:1,hide:.0010,fat:.001,skull:.0009,need:26,res:4.5,flow:.15,fee:55,tag:{n:'Turkey tag',p:20},have:1,mix:.10,group:[2,4],fly:[9,14],down:.6},
 kudu:{n:'Greater kudu bull',map:'savanna',k:1.5,hide:.0060,fat:.003,skull:.010,need:400,res:11.5,flow:.088,fee:460,tag:{n:'Kudu permit',p:190},have:1,mix:.30,group:[1,2],down:1.15},
 buffalo:{n:'Cape buffalo bull',map:'savanna',k:1.62,hide:.0150,fat:.006,skull:.030,need:1000,res:19,flow:.074,fee:980,tag:{n:'Buffalo permit',p:420},have:0,mix:.10,group:[2,4],charge:26,hurtCharge:2.4,stand:.3,sound:'bull',down:1.25},
 elephant:{n:'African elephant bull',map:'savanna',k:3.3,hide:.0270,fat:.010,skull:.055,need:9999,res:34,flow:.056,fee:3600,tag:{n:'Elephant permit',p:1900},have:0,mix:.09,charge:42,hurtCharge:1.7,stand:.35,sound:'bull',down:1.7},
 duiker:{n:'Common duiker',map:'savanna',k:.57,small:1,hide:.0024,fat:.001,skull:.0045,need:90,res:8,flow:.11,fee:85,tag:{n:'Duiker tag',p:30},have:2,mix:.18,down:.8},
 scrub:{n:'Scrub hare',map:'savanna',k:.28,small:1,hide:.0010,fat:0,skull:.0012,need:12,res:4,flow:.16,fee:16,tag:{n:'Hare licence, 4 a day',p:12,q:4},have:4,mix:.13,down:.55},
 guinea:{n:'Helmeted guineafowl',map:'savanna',k:.22,small:1,bird:1,hide:.0007,fat:0,skull:.0006,need:7,res:3.5,flow:.17,fee:16,tag:{n:'Guineafowl licence, 5 a day',p:15,q:5},have:5,mix:.07,group:[5,8],fly:[10,14],down:.5}};
// What a hunt is called and how it is described
export const MAPS={maine:{n:'Maine woods',go:'Head into the woods',back:'Back to the woods',t:'Maine, the second week of October. Whitetail, bear, moose, turkey, fox and hare.',d:'Hardwoods, a bog and a cold lake. Close shots in thick cover.',camp:'Walk back to camp',lost:'You left an animal in the woods.'},savanna:{n:'African savanna',go:'Head into the bush',back:'Back to the bush',t:'Southern Africa, late in the dry season. Elephant, buffalo, kudu, duiker, hare and guineafowl.',d:'Gold grass, acacia and rock. Long views, and some of it charges.',camp:'Walk back to camp',lost:'You left an animal in the bush.'}};
export const ofMap=m=>Object.keys(SPECIES).filter(k=>SPECIES[k].map===m);
const GEL={k:1,hide:.0035,fat:.005,skull:.007,need:9e9,res:10,flow:.09};
export const sp=s=>SPECIES[s]||GEL;
