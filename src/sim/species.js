// One table for everything that differs between animals. Plain data, shared by the simulation, the animals and the career.
// k = body scale against a whitetail, hide/fat/skull = thickness in metres, need = chest energy (J) that drops it on the spot,
// map = where it was first added, mixes = the other maps it lives on, each with its share of the animals there (mix is the share at home).
// res = seconds it can run on no blood, flow = share of blood volume pumped per second at rest.
import {DINO_SPECIES,DINO_CALLS,DINO_PLAN,MORE_CALLS,MORE_BAIT} from './dinos.js';
export const SPECIES={
  akmoose: {"n": "Alaska moose", "map": "alaska", "k": 2.02, "hide": 0.007, "fat": 0.008, "skull": 0.017, "need": 660, "res": 16, "flow": 0.08, "fee": 590, "tag": {"n": "Alaska moose permit", "p": 200, "q": 1}, "have": 0, "mix": 0.14, "down": 1.27, "charge": 19, "stand": 0.35, "hurtCharge": 1.5, "sound": "akmoose_call"},
  caribou: {"n": "Barren-ground caribou", "map": "alaska", "k": 1.28, "hide": 0.004, "fat": 0.004, "skull": 0.009, "need": 354, "res": 12, "flow": 0.09, "fee": 310, "tag": {"n": "Barren-ground caribou permit", "p": 100, "q": 1}, "have": 1, "mix": 0.2, "down": 1.09, "group": [2, 5]},
  dall: {"n": "Dall sheep", "map": "alaska", "k": 0.95, "hide": 0.0035, "fat": 0.003, "skull": 0.009, "need": 276, "res": 10, "flow": 0.105, "fee": 490, "tag": {"n": "Dall sheep permit", "p": 160, "q": 1}, "have": 1, "mix": 0.12, "down": 0.97, "group": [1, 3]},
  grizzly: {"n": "Grizzly bear", "map": "alaska", "k": 1.29, "hide": 0.007, "fat": 0.024, "skull": 0.014, "need": 568, "res": 14, "flow": 0.078, "fee": 560, "tag": {"n": "Grizzly bear permit", "p": 210, "q": 1}, "have": 0, "mix": 0.09, "down": 1.2, "charge": 20, "stand": 0.35, "hurtCharge": 1.5, "sound": "grizzly_charge"},
  wolf: {"n": "Gray wolf", "map": "alaska", "k": 0.83, "hide": 0.0025, "fat": 0.002, "skull": 0.005, "need": 150, "res": 9, "flow": 0.11, "fee": 155, "tag": {"n": "Gray wolf permit", "p": 65, "q": 1}, "have": 1, "mix": 0.11, "down": 0.85, "group": [1, 3]},
  arcticfox: {"n": "Arctic fox", "map": "alaska", "k": 0.31, "hide": 0.0014, "fat": 0.001, "skull": 0.002, "need": 24, "res": 6, "flow": 0.14, "fee": 74, "tag": {"n": "Arctic fox permit", "p": 24, "q": 2}, "have": 2, "mix": 0.12, "down": 0.65, "small": 1},
  ptarmigan: {"n": "Willow ptarmigan", "map": "alaska", "k": 0.222, "hide": 0.0007, "fat": 0, "skull": 0.0006, "need": 6, "res": 3.5, "flow": 0.17, "fee": 22, "tag": {"n": "Willow ptarmigan permit", "p": 14, "q": 6}, "have": 6, "mix": 0.15, "down": 0.51, "group": [4, 8], "small": 1, "bird": 1, "fly": [12, 17]},
  bison: {"n": "Plains bison", "map": "alaska", "k": 1.82, "hide": 0.012, "fat": 0.014, "skull": 0.023, "need": 940, "res": 18, "flow": 0.075, "fee": 810, "tag": {"n": "Plains bison permit", "p": 335, "q": 1}, "have": 0, "mix": 0.07, "down": 1.32, "charge": 24, "stand": 0.35, "hurtCharge": 1.5, "sound": "bison_bellow", "group": [2, 4]},

 deer:{n:'White-tailed buck',map:'maine',mixes:{texas:.24,minnesota:.46},k:1,hide:.0035,fat:.005,skull:.007,need:310,res:10.5,flow:.095,fee:125,tag:{n:'Whitetail tag',p:35},have:2,mix:.42,down:1.0},
 bear:{n:'Black bear',map:'maine',mixes:{alaska:.08,minnesota:.15},k:1.15,hide:.0055,fat:.022,skull:.012,need:440,res:13,flow:.078,fee:185,tag:{n:'Bear tag',p:55},have:1,mix:.14,charge:15,hurtCharge:1,sound:'huff',down:1.0},
 moose:{n:'Bull moose',map:'maine',k:1.95,hide:.0065,fat:.006,skull:.016,need:560,res:15,flow:.080,fee:430,tag:{n:'Moose permit',p:160},have:0,mix:.12,charge:19,stand:.45,sound:'bull',down:1.25},
 snowshoe:{n:'Snowshoe hare',map:'maine',mixes:{alaska:.14,minnesota:.16},k:.25,small:1,hide:.0009,fat:0,skull:.0011,need:9,res:4,flow:.16,fee:14,tag:{n:'Hare licence, 4 a day',p:12,q:4},have:4,mix:.15,down:.55},
 fox:{n:'Red fox',map:'maine',mixes:{alaska:.08,minnesota:.08},k:.43,small:1,hide:.0016,fat:.001,skull:.0022,need:34,res:6,flow:.13,fee:42,tag:{n:'Fox licence',p:18},have:1,mix:.07,down:.7},
 turkey:{n:'Wild turkey',map:'maine',mixes:{texas:.10,minnesota:.05},k:.42,small:1,bird:1,hide:.0010,fat:.001,skull:.0009,need:26,res:4.5,flow:.15,fee:55,tag:{n:'Turkey tag',p:20},have:1,mix:.10,group:[2,4],fly:[9,14],down:.6},
 coyote:{n:'Coyote',map:'maine',mixes:{texas:.06,alaska:.07,minnesota:.10},k:.62,small:1,hide:.0020,fat:.001,skull:.0034,need:75,res:7.5,flow:.12,fee:60,tag:{n:'Coyote licence, 2 a day',p:16,q:2},have:2,mix:.09,down:.75},
 kudu:{n:'Greater kudu bull',map:'savanna',k:1.5,hide:.0060,fat:.003,skull:.010,need:400,res:11.5,flow:.088,fee:460,tag:{n:'Kudu permit',p:190},have:1,mix:.30,group:[1,2],down:1.15},
 buffalo:{n:'Cape buffalo bull',map:'savanna',k:1.62,hide:.0150,fat:.006,skull:.030,need:1000,res:19,flow:.074,fee:980,tag:{n:'Buffalo permit',p:420},have:0,mix:.10,group:[2,4],charge:26,hurtCharge:2.4,stand:.3,sound:'bull',down:1.25},
 elephant:{n:'African elephant bull',map:'savanna',k:3.3,hide:.0270,fat:.010,skull:.055,need:9999,res:34,flow:.056,fee:3600,tag:{n:'Elephant permit',p:1900},have:0,mix:.09,charge:42,hurtCharge:1.7,stand:.35,sound:'bull',down:1.7},
 rhino:{n:'White rhino bull',map:'savanna',k:1.9,hide:.0230,fat:.010,skull:.046,need:2600,res:27,flow:.064,fee:2700,tag:{n:'Rhino permit',p:1500},have:0,mix:.05,group:[1,2],charge:30,hurtCharge:2,stand:.35,sound:'rhino_snort',down:1.5},
 duiker:{n:'Common duiker',map:'savanna',k:.57,small:1,hide:.0024,fat:.001,skull:.0045,need:90,res:8,flow:.11,fee:85,tag:{n:'Duiker tag',p:30},have:2,mix:.18,down:.8},
 scrub:{n:'Scrub hare',map:'savanna',k:.28,small:1,hide:.0010,fat:0,skull:.0012,need:12,res:4,flow:.16,fee:16,tag:{n:'Hare licence, 4 a day',p:12,q:4},have:4,mix:.13,down:.55},
 guinea:{n:'Helmeted guineafowl',map:'savanna',k:.22,small:1,bird:1,hide:.0007,fat:0,skull:.0006,need:7,res:3.5,flow:.17,fee:16,tag:{n:'Guineafowl licence, 5 a day',p:15,q:5},have:5,mix:.07,group:[5,8],fly:[10,14],down:.5},
 hog:{n:'Feral hog',map:'texas',k:.88,hide:.0085,fat:.014,skull:.014,need:420,res:13,flow:.080,fee:95,tag:{n:'Hog permit, 4 a day',p:24,q:4},have:4,mix:.26,group:[3,6],charge:11,hurtCharge:1.3,sound:'hog_grunt',down:.95},
 axis:{n:'Axis buck',map:'texas',k:1,hide:.0036,fat:.004,skull:.007,need:300,res:11,flow:.095,fee:240,tag:{n:'Axis permit',p:95},have:1,mix:.16,group:[1,3],down:1},
 pronghorn:{n:'Pronghorn buck',map:'texas',k:.91,hide:.0030,fat:.002,skull:.006,need:250,res:10.5,flow:.105,fee:230,tag:{n:'Pronghorn permit',p:90},have:1,mix:.09,group:[2,4],down:.95},
 javelina:{n:'Javelina',map:'texas',k:.54,small:1,hide:.0032,fat:.003,skull:.007,need:110,res:8.5,flow:.10,fee:85,tag:{n:'Javelina tag',p:30},have:2,mix:.15,group:[4,7],charge:6,sound:'javelina_chatter',down:.8},
 bobcat:{n:'Bobcat',map:'texas',mixes:{maine:.04,minnesota:.06},k:.54,small:1,hide:.0018,fat:.001,skull:.0034,need:60,res:7,flow:.125,fee:120,tag:{n:'Bobcat tag',p:38},have:1,mix:.05,down:.7},
 jackrabbit:{n:'Black-tailed jackrabbit',map:'texas',k:.29,small:1,hide:.0009,fat:0,skull:.0012,need:12,res:4,flow:.16,fee:14,tag:{n:'Jackrabbit licence, 5 a day',p:10,q:5},have:5,mix:.13,down:.55},
 bobwhite:{n:'Northern bobwhite',map:'texas',k:.14,small:1,bird:1,hide:.0005,fat:0,skull:.0004,need:2.6,res:3,flow:.18,fee:13,tag:{n:'Quail licence, 8 a day',p:15,q:8},have:8,mix:.08,group:[6,10],fly:[13,17],down:.45},
// Birds that live in flocks of their own, looked after in src/beast/fowl.js and not part of the herd. mix = share among the flocks here, mig = migratory bird rules, water = a duck or goose: no lead.
// The day's limit is the strictest of the maps it lives on, checked January 2027: Maine, Minnesota, Texas, Alaska and Limpopo. bagLaw() in law.js has each map's own
 mallard:{n:'Mallard',map:'maine',mixes:{alaska:.9,minnesota:1},k:.22,small:1,bird:1,flock:1,mig:1,water:1,hide:.0009,fat:0,skull:.0006,need:9,res:3.5,flow:.17,fee:24,tag:{n:'Mallard tag',p:14,q:4},have:4,mix:1,group:[6, 14],fly:[17, 22],down:.5},
 blackduck:{n:'American black duck',map:'maine',mixes:{minnesota:.2},k:.225,small:1,bird:1,flock:1,mig:1,water:1,hide:.0009,fat:0,skull:.0006,need:9,res:3.5,flow:.17,fee:28,tag:{n:'Black duck tag',p:12,q:2},have:2,mix:.5,group:[3, 7],fly:[17, 22],down:.5},
 woodduck:{n:'Wood duck',map:'maine',mixes:{minnesota:.7},k:.18,small:1,bird:1,flock:1,mig:1,water:1,hide:.0008,fat:0,skull:.0006,need:6.4,res:3.5,flow:.17,fee:26,tag:{n:'Wood duck tag',p:12,q:3},have:3,mix:.6,group:[3, 8],fly:[16, 21],down:.45},
 teal:{n:'Green-winged teal',map:'maine',mixes:{alaska:.7,texas:1,minnesota:.6},k:.145,small:1,bird:1,flock:1,mig:1,water:1,hide:.0007,fat:0,skull:.0006,need:4.2,res:3.5,flow:.17,fee:16,tag:{n:'Teal tag',p:10,q:4},have:4,mix:.6,group:[6, 16],fly:[20, 26],down:.42},
 canada:{n:'Canada goose',map:'maine',mixes:{alaska:.8,texas:.5,minnesota:1},k:.36,small:1,bird:1,flock:1,mig:1,water:1,goose:1,hide:.0012,fat:0,skull:.0006,need:19,res:3.5,flow:.17,fee:44,tag:{n:'Canada goose tag',p:20,q:2},have:2,mix:.9,group:[7, 15],fly:[16, 20],down:.6},
 pintail:{n:'Northern pintail',map:'alaska',mixes:{texas:.8},k:.22,small:1,bird:1,flock:1,mig:1,water:1,hide:.0009,fat:0,skull:.0006,need:8,res:3.5,flow:.17,fee:28,tag:{n:'Pintail tag',p:14,q:3},have:3,mix:.8,group:[5, 12],fly:[18, 24],down:.5},
 snow:{n:'Snow goose',map:'alaska',mixes:{texas:.9},k:.31,small:1,bird:1,flock:1,mig:1,water:1,goose:1,hide:.0011,fat:0,skull:.0006,need:14,res:3.5,flow:.17,fee:32,tag:{n:'Snow goose tag',p:16,q:5},have:5,mix:.7,group:[10, 18],fly:[17, 21],down:.55},
 egyptian:{n:'Egyptian goose',map:'savanna',k:.33,small:1,bird:1,flock:1,mig:1,water:1,goose:1,hide:.0011,fat:0,skull:.0006,need:12.5,res:3.5,flow:.17,fee:34,tag:{n:'Egyptian goose licence, 6 a day',p:16,q:6},have:4,mix:.7,group:[4, 9],fly:[15, 19],down:.55},
 yellowbill:{n:'Yellow-billed duck',map:'savanna',k:.21,small:1,bird:1,flock:1,mig:1,water:1,hide:.0009,fat:0,skull:.0006,need:8,res:3.5,flow:.17,fee:22,tag:{n:'Yellowbill licence, 4 a day',p:14,q:4},have:4,mix:.9,group:[5, 12],fly:[17, 22],down:.5},
 dove:{n:'Mourning dove',map:'texas',k:.11,small:1,bird:1,flock:1,mig:1,hide:.0004,fat:0,skull:.0006,need:2.3,res:3.5,flow:.17,fee:9,tag:{n:'Dove licence, 15 a day',p:15,q:15},have:15,mix:1,group:[5, 12],fly:[18, 25],down:.4},
 grouse:{n:'Ruffed grouse',map:'maine',mixes:{minnesota:.10},k:.20,small:1,bird:1,hide:.0007,fat:0,skull:.0005,need:6,res:3.5,flow:.17,fee:24,tag:{n:'Grouse licence, 4 birds',p:12,q:4},have:4,mix:.08,group:[1,2],fly:[14,18],down:.45},
// Jurassic facility: src/sim/dinos.js
 ...DINO_SPECIES};
// Antlers are counted in points, everything else is measured along the longest horn, beam or tusk
export const POINTS=/^(deer|moose)$/,CROWN={bison:'Horns',dall:'Curl',caribou:'Main beam',akmoose:'Palm',rhino:'Front horn',axis:'Main beam',pronghorn:'Horns',hog:'Tusks',elephant:'Tusks',kudu:'Horns',buffalo:'Horns'};
// Calls. sp = who comes, and how readily (1 = the usual), r = how far off it works (m), g and b = what it is good and bad at
export const CALLS={
 grunt:{n:'Grunt tube',p:25,r:150,sp:{deer:1},g:['Turns a buck you can already see'],b:['Short reach']},
 rattle:{n:'Rattling antlers',p:40,r:330,sp:{deer:.8},g:['Reaches deer you cannot see'],b:['Loud, puts other game on edge'],loud:1},
 cow:{n:'Cow moose call',p:45,r:480,sp:{moose:1,akmoose:1},g:['Carries a quarter mile'],b:['A bull can come in angry']},
 turkey:{n:'Turkey box call',p:22,r:260,sp:{turkey:1},g:['Toms gobble back, so you know where they are'],b:['Needs you to sit dead still after']},
 rabbit:{n:'Rabbit distress call',p:35,r:320,sp:{coyote:1,fox:1,bobcat:.7,arcticfox:1,wolf:.6,bear:.5,grizzly:.5},g:['Works on nearly every predator'],b:['They circle downwind to check']},
 howl:{n:'Howler',p:32,r:520,sp:{coyote:.8,wolf:.9},g:['Longest reach there is'],b:['Many answer and never come']},
 hog:{n:'Hog grunter',p:28,r:200,sp:{hog:1},g:['Keeps a sounder calm and coming'],b:['Hogs only']},
 javelina:{n:'Javelina squealer',p:24,r:220,sp:{javelina:1.25},g:['They come fast and close'],b:['They can come angry, popping their teeth']},
 axis:{n:'Axis buck call',p:34,r:300,sp:{axis:.8},g:['Bucks rut at any time of year'],b:['Does bark and give you away']},
 pronghorn:{n:'Pronghorn challenge call',p:30,r:260,sp:{pronghorn:.35},g:['Makes a buck stop and look'],b:['Their fights are in September. Few come this late']},
 quail:{n:'Quail whistle',p:12,r:240,sp:{bobwhite:1},g:['Finds a scattered covey'],b:['Quail only']},
 caribou:{n:'Caribou grunt call',p:30,r:220,sp:{caribou:.7},g:['Curious bulls walk over for a look'],b:['Weak in wind on open ground']},
 ptarmigan:{n:'Ptarmigan call',p:12,r:170,sp:{ptarmigan:.8},g:['A bird answers and shows itself'],b:['Short reach']},
 duiker:{n:'Duiker distress call',p:24,r:190,sp:{duiker:1.1},g:['They charge right in'],b:['You get seconds, not minutes']},
 buffalo:{n:'Buffalo calf bawl',p:48,r:300,sp:{buffalo:.7},g:['Stops a herd and brings it back'],b:['What comes is angry'],loud:1},
 guinea:{n:'Guineafowl call',p:12,r:200,sp:{guinea:.9},g:['Pulls a flock out of cover'],b:['Guineafowl only']},
 duck:{n:'Duck call',p:24,r:420,sp:{mallard:1,blackduck:.9,pintail:.7,teal:.6,woodduck:.35,yellowbill:.9},g:['Turns a passing flock and brings it round over your decoys'],b:['Too much of it and they leave']},
 goose:{n:'Goose call',p:32,r:620,sp:{canada:1,snow:.7,egyptian:.6},g:['Geese answer and swing toward you from a long way off'],b:['They look hard at what is calling']},
 ...DINO_CALLS};
for(const k in MORE_CALLS)Object.assign(CALLS[k].sp,MORE_CALLS[k]);
// Decoys. water: they float, so they go in shallow water. sp = who drops in to them, and how readily
export const DECOYS={
 duck:{n:'Duck decoys, one dozen',p:75,water:1,sp:{mallard:1,blackduck:.9,pintail:.85,teal:.85,woodduck:.5,yellowbill:.9,canada:.25,egyptian:.25},show:['mallard','mallard'],af:'yellowbill',g:['Ducks circle and land among them'],b:['Only in water to your waist']},
 goose:{n:'Goose decoys, eight shells',p:110,sp:{canada:1,snow:.85,egyptian:.8,mallard:.35},show:['canada','canada'],af:'egyptian',g:['Brings geese in to a field or a shore'],b:['Geese see you from far off, so get under cover']},
 dove:{n:'Dove decoys, half a dozen',p:25,sp:{dove:1},show:['dove','dove'],g:['Doves swing in for a look'],b:['Doves only']}};
// Bait. sp = who feeds on it and how strongly it pulls them, kg = how long it lasts
export const BAIT={
 corn:{n:'Corn, 50 lb bag',af:'Maize, 50 lb bag',p:14,last:3,sp:{hog:1,deer:.8,javelina:.85,axis:.7,turkey:.85,bobwhite:.6,guinea:.85,duiker:.4},g:['Cheap, and brings the most kinds of game'],b:['Birds and hogs clean it up fast']},
 sweet:{n:'Bear barrel, pastry and molasses',p:45,last:6,sp:{bear:1,grizzly:.9},g:['Nothing pulls bears harder','Lasts for days'],b:['Anything guarding it may charge you']},
 meat:{n:'Meat scraps',p:22,last:3,sp:{coyote:.9,fox:.9,arcticfox:1,wolf:.8,bobcat:.35,grizzly:.6,bear:.45},g:['The one bait for predators'],b:['They come late and wary']},
 salt:{n:'Salt block',p:16,last:12,sp:{buffalo:.8,kudu:.75,elephant:.55,rhino:.5,axis:.45,deer:.35,moose:.5,akmoose:.5,caribou:.4,dall:.7,bison:.55},g:['Lasts longest','The bait for big African game'],b:['Slow. Give it a day or two']}};
for(const k in MORE_BAIT)Object.assign(BAIT[k].sp,MORE_BAIT[k]);
// Places to sit. h = platform height (m)
export const STANDS={
 tree:{n:'Hang-on tree stand',p:145,g:['Animals seldom look up','Your scent passes over anything close'],b:['Needs a straight, bare trunk','You cannot move once you are up']},
 tripod:{n:'Tripod stand, 12 ft',p:190,h:3.6,g:['Goes up anywhere, no tree needed','See over grass and brush'],b:['You show against the sky if you fidget']},
 blind:{n:'Pop-up ground blind',p:130,h:0,g:['Hides you completely while you move and aim','Holds in some of your sound and scent'],b:['Low view','Shoot through the windows only']}};
// What to use on each animal when nothing calls it in
export const PLAN={kudu:'No call works on kudu. Sit over salt or water.',elephant:'No call. Find tracks or sit near water.',rhino:'No call. Stay downwind and stalk slowly.',dall:'No call. Climb above them and stalk down.',bison:'No call. Stalk from downwind.',snowshoe:'No call. Walk slowly and look for an eye.',scrub:'No call. Walk slowly through short grass.',jackrabbit:'No call. Walk the edges and watch for ears.',pronghorn:'Use folds in the ground, or sit in a blind.',grouse:'No call. Walk the edges slowly and be ready when it flushes.',dove:'No call. Sit near water or open ground and let them fly over, or put out decoys.',...DINO_PLAN};
// What a hunt is called and how it is described
export const MAPS={maine:{n:'Maine woods',s:'Maine',go:'Head into the woods',back:'Back to the woods',t:'Maine, the second week of October. Whitetail, bear, moose, coyote, turkey, fox, hare and a few bobcats. Ducks and geese on the water, grouse along the edges.',d:'Hardwoods, a bog and a cold lake. Close shots in thick cover.',camp:'Walk back to camp',lost:'You left an animal in the woods.'},savanna:{n:'African savanna',s:'Africa',go:'Head into the bush',back:'Back to the bush',t:'Southern Africa, late in the dry season. Elephant, rhino, buffalo, kudu, duiker, hare and guineafowl. Ducks and geese on the waterholes.',d:'Gold grass, acacia and rock. Long views, and some of it charges.',camp:'Walk back to camp',lost:'You left an animal in the bush.'},texas:{n:'Texas brush country',s:'Texas',go:'Head into the brush',back:'Back to the brush',t:'South Texas, late November. Whitetail, hogs, axis, pronghorn, javelina, turkey, coyote, bobcat, jackrabbit, quail and doves. Geese, teal and pintail on the tanks.',d:'Mesquite, live oak and prickly pear, cut by long straight senderos. Shots from ten steps to four hundred yards.',camp:'Walk back to camp',lost:'You left an animal in the brush.'},alaska:{n:'Alaska Range',s:'Alaska',go:'Head into the valley',back:'Back to the valley',t:'The Alaska Range, early September. Moose, caribou, Dall sheep, grizzly, black bear, wolf, bison, coyote, two kinds of fox, hare and ptarmigan. Ducks and geese gather on the ponds.',d:'Red tundra, gold birch and a gravel salmon river under the snow line. Sheep live high. Some of it charges.',camp:'Walk back to camp',lost:'You left an animal in the valley.'},minnesota:{n:'Minnesota lake country',s:'Minnesota',go:'Head into the woods',back:'Back to the woods',t:'Northeast Minnesota, mid-October. A big lake full of islands, with walleye, pike, muskie, bass and panfish. Whitetail, black bear, bobcat, coyote, fox, hare, turkey and grouse in the woods. Ducks in the rice and geese on the bays.',d:'Rock and pine shores, islands, weedy bays and reefs. The fishing map, with close shots in the timber.',camp:'Walk back to camp',lost:'You left an animal in the woods.'},jurassic:{n:'Jurassic facility',s:'the facility',go:'Head into the park',back:'Back to the park',t:'A tropical island, ten years after its dinosaur park failed. The animals got out of their pens, bred, and took over the jungle around them. You are here to bring the numbers down.',d:'Jungle, fern flats and ruins inside a volcano’s old walls. Close shots in the trees, long ones over the flats, and a lot of it charges.',camp:'Walk back to camp',lost:'You left an animal in the jungle.'}};
export const onMap=(k,m)=>SPECIES[k].map===m||!!SPECIES[k].mixes?.[m],ofMap=m=>Object.keys(SPECIES).filter(k=>onMap(k,m));
export const mixOf=(k,m)=>SPECIES[k].mixes?.[m]??SPECIES[k].mix;
const GEL={k:1,hide:.0035,fat:.005,skull:.007,need:9e9,res:10,flow:.09};
export const sp=s=>SPECIES[s]||GEL;
