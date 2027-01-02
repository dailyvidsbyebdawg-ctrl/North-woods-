// The dinosaurs of the Jurassic facility. Everything that sets them apart is in this one table, and the files that need a part of it read it from here.
// Plain data, no imports, so that the simulation, the animals and the menus can all use it.
// jaw: how far the mouth of the model has to turn to be shut. s: species entry (see species.js). p: body (see traits.mjs), measured from the model. gait: G and Z tables in animate.js. sense, home, climb, alarm: ai.js
// tone: how much to brighten the model's colors so it shows in the shade of the jungle. s.min: always at least this many on the map. tailer: fights with its tail. biped: walks on its hind legs, arms tucked. step: footfall sound and how far apart in metres. rally: packmates join a charge. dine: comes to look when it hears a shot
const D={
 trex:{tone:1.5,s:{n:'Tyrannosaurus',k:3.6,hide:.026,fat:.012,skull:.050,need:5200,res:22,flow:.062,fee:4200,tag:{n:'Tyrannosaurus cull order',p:1700},have:0,mix:.045,min:3,charge:42,hurtCharge:2.2,stand:.35,sound:'trex_call',down:1.7},
  p:['Tyrannosaurus',3.832,9.3,1.381,4.71,18,30,14],lb:[17600,12000,21500],coats:{natural:60,umber:22,slate:18},
  biped:1,hip:3.75,k:2.5,v:3.4,walk:1.18,run:2.15,lie:1.25,die:1.7,head:.37,jaw:-.10,tip:.30,
  sense:{nose:330,eye:120,ear:1.15,flee:[7.5,10.5],walk:1.55,graze:.35,sit:.45,water:.35},home:/Rex|Hadrosaur|Triceratops/,climb:.7,dine:.34,
  step:['dino_step_huge',2.2],print:[10,.92],call:['trex_growl',620],chg:['trex_growl','trex_charge','The Tyrannosaurus is coming.','The Tyrannosaurus picked you up and threw you.'],warn:.12,
  dust:[.24,.19,.13],xp:760,takes:3900,scale:[['tan',.44,.36,.25,'Pale belly scales'],['brown',.22,.16,.10,'Pebbled brown scales'],['dark',.10,.08,.06,'Dark back scales']],w:'The heart sits low, just behind the arms, with two feet of meat in front of it. Use a heavy rifle and bullets that hold together.'},
 utahraptor:{tone:1.25,s:{n:'Utahraptor',k:1.45,hide:.007,fat:.003,skull:.011,need:620,res:12,flow:.092,fee:420,tag:{n:'Utahraptor cull order, 2 a day',p:140,q:2},have:1,mix:.13,group:[3,5],charge:24,hurtCharge:1.6,sound:'utahraptor_call',down:1.15},
  p:['Utahraptor',1.662,4.3,.503,2.151,6,16,3],lb:[800,560,1020],coats:{natural:56,smoke:24,russet:20},
  biped:1,hip:1.5,k:1.3,v:2.6,walk:1.10,run:2.35,lie:.50,die:1.15,head:.30,tip:.25,
  sense:{nose:210,eye:165,ear:1.3,flee:[10,13.5],walk:1.35,graze:.55,sit:.2},home:/Raptor|Gallimimus|Hadrosaur/,climb:1.1,rally:1,dine:.10,
  print:[10,.26],call:['utahraptor_call',420],chg:['utahraptor_alarm','utahraptor_charge','Raptors are coming.','The raptor took you off your feet.'],warn:.05,
  dust:[.34,.26,.18],xp:170,takes:1450,scale:[['cream',.66,.58,.46,'Pale downy belly feathers'],['brown',.34,.24,.15,'Barred brown feathers'],['dark',.13,.10,.08,'Long dark neck feathers']],w:'They hunt in packs. When one comes, look left and right for the others.'},
 dilophosaurus:{tone:1.25,s:{n:'Dilophosaurus',k:1.4,hide:.006,fat:.003,skull:.009,need:560,res:12,flow:.092,fee:330,tag:{n:'Dilophosaurus cull order',p:110},have:1,mix:.12,group:[1,2],charge:14,hurtCharge:1.2,sound:'dilophosaurus_call',down:1.15},
  p:['Dilophosaurus',1.628,5.1,.46,2.173,7,18,3],lb:[880,620,1120],coats:{natural:60,slate:22,tawny:18},
  biped:1,hip:1.55,k:1.3,v:2.6,walk:1.12,run:2.3,lie:.50,die:1.15,head:.33,tip:.25,
  sense:{nose:230,eye:125,ear:1.15,flee:[9.5,12.5],walk:1.25,graze:.6,sit:.3,water:.55},home:/Dilophosaurus|swamp|Hadrosaur/i,climb:1,
  print:[10,.27],call:['dilophosaurus_call',360],chg:['dilophosaurus_alarm','dilophosaurus_charge','The Dilophosaurus is coming.','The Dilophosaurus knocked you down.'],warn:-.08,
  dust:[.28,.30,.20],xp:150,takes:1400,scale:[['tan',.56,.52,.36,'Pale belly scales'],['green',.20,.24,.14,'Small green scales'],['dark',.10,.12,.08,'Dark back scales']],w:'It hoots before it shows itself. Look near water, in the thick stuff.'},
 gallimimus:{tone:1.05,s:{n:'Gallimimus',k:1.45,hide:.005,fat:.003,skull:.006,need:460,res:11,flow:.10,fee:260,tag:{n:'Gallimimus cull order, 2 a day',p:85,q:2},have:2,mix:.15,group:[5,9],down:1.1},
  p:['Gallimimus',1.915,4.3,.5,2.721,6,18,3],lb:[970,680,1230],coats:{natural:58,sand:22,ash:20},
  biped:1,hip:1.85,k:1.3,v:3.0,walk:1.08,run:2.55,lie:.55,die:1.1,head:.15,tip:.25,
  sense:{nose:130,eye:235,ear:1,flee:[14.5,18],walk:1.2,graze:1.25,sit:.3},home:/Gallimimus|Triceratops|Hadrosaur/,climb:.95,
  print:[10,.24],call:['gallimimus_call',330],dust:[.55,.48,.36],xp:120,takes:1100,scale:[['white',.80,.75,.64,'White downy feathers'],['brown',.46,.37,.25,'Sandy feathers'],['grey',.34,.30,.25,'Grey back feathers']],w:'Fast, with eyes like binoculars. Sit still by a lane and let the flock come past.'},
 compy:{tone:1.2,s:{n:'Compsognathus',k:.34,small:1,hide:.0010,fat:0,skull:.0011,need:11,res:4,flow:.16,fee:18,tag:{n:'Compsognathus cull order, 6 a day',p:12,q:6},have:6,mix:.13,group:[6,12],down:.55},
  p:['Compsognathus',.335,.82,.082,.427,2,8,1],lb:[6.6,4.6,8.6],coats:{natural:60,bark:20,honey:20},
  biped:1,hip:.3,k:.28,v:.95,walk:1.15,run:2.7,lie:.10,die:.5,head:.28,tip:.25,
  sense:{nose:70,eye:55,ear:.8,flee:[6.5,9],walk:.75,graze:.95,sit:.25},home:/Visitor|Compy|Gallimimus|swamp/i,
  print:[10,.055],call:['compy_chatter',170],dust:[.36,.38,.22],xp:24,takes:60,scale:[['tan',.60,.58,.38,'Tiny pale scales'],['green',.24,.30,.13,'Tiny green scales'],['dark',.12,.15,.07,'Tiny dark scales']],w:'Chicken sized and noisy. A .22 or birdshot is plenty.'},
 parasaur:{tone:1.25,s:{n:'Parasaurolophus',k:2.5,hide:.012,fat:.009,skull:.014,need:1500,res:16,flow:.078,fee:820,tag:{n:'Parasaurolophus cull order',p:290},have:1,mix:.13,group:[3,6],down:1.4},
  p:['Parasaurolophus',2.729,6.4,1.241,3.364,10,28,4],lb:[6600,4700,8300],coats:{natural:58,ochre:20,smoky:22},
  biped:1,hip:2.55,k:1.9,v:3.0,walk:1.12,run:2.15,lie:.85,die:1.45,head:.33,tip:.25,lean:1,
  sense:{nose:240,eye:170,ear:1.3,flee:[8.5,11.5],walk:1.25,graze:1.0,sit:.45,water:.4},home:/Hadrosaur|Gallimimus|Triceratops/,climb:.75,
  step:['dino_step_large',1.9],print:[10,.55],call:['parasaur_call',900],dust:[.40,.34,.22],xp:250,takes:2500,scale:[['tan',.58,.50,.34,'Pale belly scales'],['brown',.34,.27,.16,'Striped brown scales'],['dark',.17,.13,.08,'Dark back scales']],w:'You will hear the herd horn from a long way off. Follow it.'},
 triceratops:{tone:1.4,s:{n:'Triceratops',k:2.75,hide:.028,fat:.011,skull:.060,need:4200,res:24,flow:.060,fee:2300,tag:{n:'Triceratops cull order',p:920},have:0,mix:.10,group:[2,4],charge:28,hurtCharge:2.2,stand:.35,sound:'triceratops_call',down:1.5},
  p:['Triceratops',2.72,5.5,1.762,2.82,14,32,6],lb:[14000,9800,17500],coats:{natural:58,slate:24,clay:18},
  quad:'rhino',hip:2.75,k:2.4,v:[2.5,7.5],lie:1.0,die:1.6,head:.42,tip:.18,
  sense:{nose:220,eye:70,ear:.95,flee:[7,9.5],walk:1.0,graze:.65,sit:.5,water:.3},home:/Triceratops/,climb:.55,
  step:['dino_step_large',1.7],print:[11,.44],call:['triceratops_call',480],chg:['triceratops_alarm','triceratops_charge','The Triceratops is coming.','The Triceratops put you over its back.'],warn:.28,
  dust:[.40,.32,.23],xp:540,takes:3900,scale:[['tan',.52,.43,.31,'Pale belly scales'],['brown',.32,.25,.17,'Thick brown scales'],['dark',.15,.12,.09,'Horny back plates']],w:'The frill and skull stop most bullets. Wait until it turns side on.'},
 stegosaurus:{tone:1.3,s:{n:'Stegosaurus',k:2.5,hide:.020,fat:.010,skull:.018,need:2600,res:20,flow:.066,fee:1500,tag:{n:'Stegosaurus cull order',p:560},have:0,mix:.09,group:[1,3],charge:16,hurtCharge:1.6,stand:.4,sound:'stegosaurus_call',down:1.45},
  p:['Stegosaurus',2.78,5.5,1.322,2.78,12,30,5],lb:[9900,7000,12400],coats:{natural:58,umber:22,slate:20},
  quad:'elephant',tailer:1,hip:2.5,k:2.2,v:[2.2,99],lie:.95,die:1.5,head:.16,tip:.16,
  sense:{nose:210,eye:55,ear:.8,flee:[5,6.8],walk:.9,graze:.45,sit:.55,water:.3},home:/Stegosaurus/,climb:.5,
  step:['dino_step_large',1.6],print:[11,.36],call:['stegosaurus_call',380],chg:['stegosaurus_alarm','stegosaurus_charge','The Stegosaurus is swinging round.','The tail spikes caught you.'],warn:.1,
  dust:[.36,.32,.20],xp:400,takes:3400,scale:[['tan',.50,.45,.30,'Pale belly scales'],['brown',.30,.26,.15,'Rough olive scales'],['dark',.30,.13,.07,'Flakes of back plate']],w:'The chest hangs low between the front legs. Hold well below the plates, and stay away from the tail.'},
 ankylosaurus:{tone:1.35,s:{n:'Ankylosaurus',k:2.0,hide:.036,fat:.012,skull:.055,need:3600,res:23,flow:.060,fee:1900,tag:{n:'Ankylosaurus cull order',p:740},have:0,mix:.075,charge:14,hurtCharge:1.3,stand:.5,sound:'ankylosaurus_call',down:1.3},
  p:['Ankylosaurus',1.667,5.6,2.008,1.75,14,34,6],lb:[12000,8600,15000],coats:{natural:58,granite:22,clay:20},
  quad:'elephant',tailer:1,hip:1.45,k:1.8,v:[1.5,99],lie:.62,die:1.25,head:.35,tip:.25,
  sense:{nose:260,eye:45,ear:.75,flee:[4.2,5.6],walk:.75,graze:.55,sit:.5,water:.45},home:/Ankylosaurus/,climb:.5,
  step:['dino_step_large',1.4],print:[11,.34],call:['ankylosaurus_call',300],chg:['ankylosaurus_alarm','ankylosaurus_charge','The Ankylosaurus is swinging its club.','The tail club broke your stride, and a good deal more.'],warn:.1,
  dust:[.38,.33,.25],xp:480,takes:3800,scale:[['tan',.50,.43,.31,'Pale belly scales'],['brown',.30,.25,.18,'Thick side scales'],['dark',.20,.17,.13,'Chips of bone armor']],w:'Armor on top, soft underneath. Shoot low on the side, behind the front leg.'},
 pachy:{tone:1.2,s:{n:'Pachycephalosaurus',k:1.35,hide:.006,fat:.004,skull:.090,need:520,res:12,flow:.092,fee:300,tag:{n:'Pachycephalosaurus cull order',p:100},have:1,mix:.13,group:[2,4],charge:16,hurtCharge:1.4,sound:'pachy_call',down:1.1},
  p:['Pachycephalosaurus',1.495,3.4,.601,1.975,6,18,3],lb:[1000,700,1260],coats:{natural:58,copper:22,stone:20},
  biped:1,hip:1.4,k:1.2,v:2.4,walk:1.10,run:2.2,lie:.48,die:1.05,head:.24,tip:.25,
  sense:{nose:180,eye:145,ear:1.1,flee:[9,12],walk:1.05,graze:1.15,sit:.35},home:/Pachy|Stegosaurus/,climb:1.5,
  print:[10,.22],call:['pachy_call',330],chg:['pachy_alarm','pachy_charge','It is putting its head down.','The Pachycephalosaurus rammed you flat.'],warn:.55,ram:.95,
  dust:[.46,.36,.24],xp:130,takes:1250,scale:[['tan',.62,.52,.37,'Pale belly scales'],['brown',.40,.28,.17,'Rusty scales'],['dark',.20,.14,.09,'Dark back scales']],w:'That dome is nine inches of solid bone. Never shoot for the brain from the front.'}};
export const DINO=D,isDino=k=>Object.hasOwn(D,k),DINOS=Object.keys(D);
// one column of the table, as a plain object by species: pick('chg'), pick(d=>d.sense)
export const pick=f=>Object.fromEntries(DINOS.map(k=>[k,typeof f==='function'?f(D[k],k):D[k][f]]).filter(([,v])=>v!==undefined));
export const DINO_SPECIES=pick(d=>({map:'jurassic',...d.s}));
export const DINO_CALLS={
 parasaur:{n:'Parasaurolophus horn',p:60,r:600,sp:{parasaur:1,trex:.35},g:['Brings a herd from half a mile away'],b:['A Tyrannosaurus knows that sound too'],loud:1},
 raptor:{n:'Raptor resonating chamber',p:55,r:380,sp:{utahraptor:1,dilophosaurus:.6},g:['The pack comes to see who is talking'],b:['The pack comes to see who is talking']}};
// who else answers calls and baits that were there before
export const MORE_CALLS={rabbit:{compy:.9,utahraptor:.4,dilophosaurus:.7,trex:.2}},MORE_BAIT={meat:{trex:.75,utahraptor:.7,dilophosaurus:.75,compy:.9},corn:{gallimimus:.7,pachy:.7,parasaur:.55},salt:{triceratops:.75,stegosaurus:.65,parasaur:.6,ankylosaurus:.55}};
export const DINO_PLAN={triceratops:'No call. Sit over salt, or stalk from downwind and wait for a side-on shot.',stegosaurus:'No call. It sees poorly. Stalk slowly with the wind in your face.',ankylosaurus:'No call. Look near water and salt, and aim low.',gallimimus:'No call. Sit by an open lane, or put out corn.',pachy:'No call. Look along the ridge, or put out corn.'};
const job=(t,d,sp,k,r)=>()=>({t,d,sp,k,r});
export const DINO_JOBS=[job('Pest control','Take a Compsognathus.','compy',{},60),job('Underfoot','Take a Compsognathus inside 30 yards.','compy',{max:30},80),job('Clever girl','Take a Utahraptor.','utahraptor',{},260),job('Before it starts','Take a Utahraptor with one shot.','utahraptor',{one:1},340),job('Swamp singer','Take a Dilophosaurus.','dilophosaurus',{},210),job('Flocking this way','Take a Gallimimus.','gallimimus',{},170),job('Runaway','Take a Gallimimus past 150 yards.','gallimimus',{min:150},270),job('Hard headed','Take a Pachycephalosaurus through both lungs.','pachy',{zone:/Both lungs/},250),job('Too many mouths','Take a Parasaurolophus.','parasaur',{},430),job('Broken fence line','Take a Triceratops.','triceratops',{},900),job('Plates on the road','Take a Stegosaurus.','stegosaurus',{},680),job('Armored column','Take an Ankylosaurus.','ankylosaurus',{},780),job('The big one','Take the Tyrannosaurus.','trex',{},1800),job('King for a day','Take a Tyrannosaurus with one shot.','trex',{one:1},2600)];
