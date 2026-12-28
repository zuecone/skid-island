'use strict';
// ───────────── Tuning: change these to change how the game feels ─────────────
const TUNE={top:41,accel:27,brake:46,turn:2.35,grip:8.5,driftGrip:3.1,driftTurn:1.28,gravity:30,boost:24,boostTime:1.1,chargeRate:.95};
const ROAD=7.2;
const WX=[
 {name:'Sun',grip:1,sky:0x9fe0e6,sea:0x4fd0c4,grass:0x7fa83c,leaf:[0x3f9a48,0x59b04a,0x2f8550],sun:.6,amb:.52,sunC:0xfff0cf},
 {name:'Rain',grip:.66,sky:0x7d99a3,sea:0x5fb8b4,grass:0x8f8a3e,leaf:[0xd9772b,0xc4482c,0xe0a030],sun:.32,amb:.66,sunC:0xdfeaf0},
 {name:'Snow',grip:.46,sky:0xc7dfea,sea:0x7fc4c8,grass:0xf2f6f8,leaf:[0x3d7a68,0x4d8b78,0xdfeef0],sun:.5,amb:.76,sunC:0xffeee0},
 {name:'Night',grip:.95,sky:0x0a1730,sea:0x174a66,grass:0x4a7a45,leaf:[0x2c6a50,0x35785a,0x245a48],sun:.3,amb:.46,sunC:0x9fc0ff}];
const COLORS=[0xf2543d,0xffc93c,0x2f9bff,0x3ecf8e,0xb06cf0,0xffffff,0xff8fc0,0x333a44];
const COLOR_NAMES=['Red','Yellow','Blue','Green','Purple','White','Pink','Black'];
const NAMES=['You','Brakes McCoy','Old Salt','Turnip','Vesna','Doc Gravel','Pogo','Lady Clutch'];
const LEVELS=[['Easy',.84],['Fair',.96],['Fierce',1.05]];
// Car bodies: cross-sections along the length [z, half width, sill, shoulder, top]; front is +z.
const KINDS=[
 {name:'Hatch',paint:0,L:[-2.02,2.06],wb:[1.32,-1.3],body:[[-2.02,.8,.5,.86,.92],[-1.9,.95,.36,1,1.08],[-1.3,1.02,.32,1.05,1.14],[0,.98,.3,1.02,1.13],[1,1,.32,.98,1.08],[1.75,.96,.34,.88,.95],[2,.84,.4,.72,.76],[2.06,.7,.46,.62,.66]],
  cab:[[-1.86,.84],[.82,.86],[-1.5,.66],[.1,.66],1.72],scoop:1},
 {name:'Coupe',paint:1,gold:1,L:[-2.15,2.25],wb:[1.42,-1.35],body:[[-2.15,.84,.5,.92,.97],[-1.95,.98,.34,1.02,1.1],[-1.35,1.06,.28,1.04,1.12],[-.2,.96,.26,.92,1],[1,1,.28,.82,.92],[1.75,.98,.28,.7,.78],[2.15,.82,.32,.54,.58],[2.25,.64,.36,.46,.48]],
  cab:[[-1.75,.76],[1.02,.82],[-.95,.6],[-.02,.58],1.5],wing:1},
 {name:'Muscle',paint:2,L:[-2.3,2.3],wb:[1.45,-1.42],body:[[-2.3,.88,.5,.94,.99],[-2.1,.98,.36,1.02,1.08],[-1.4,1.06,.32,1.06,1.12],[-.4,1,.3,1,1.08],[.9,1.02,.32,1.01,1.1],[1.9,1,.34,.95,1.03],[2.24,.94,.38,.86,.92],[2.3,.86,.44,.8,.84]],
  cab:[[-1.55,.82],[.62,.84],[-.95,.66],[-.02,.64],1.6],blower:1},
 {name:'Pickup',paint:3,w:.54,L:[-2.35,2.2],wb:[1.38,-1.42],body:[[-2.35,.92,.56,1.08,1.1],[-2.2,1,.46,1.16,1.18],[-1.4,1.05,.42,1.16,1.18],[0,1,.4,1.14,1.2],[.9,1.02,.42,1.12,1.22],[1.8,.99,.44,1.04,1.12],[2.12,.92,.48,.92,.97],[2.2,.82,.54,.82,.85]],
  cab:[[-.72,.86],[1,.86],[-.55,.7],[.42,.68],1.98],bed:1},
 {name:'Buggy',paint:3,w:.62,tr:.98,lights:1,L:[-1.9,2],wb:[1.4,-1.35],body:[[-1.9,.6,.6,.95,1],[-1.6,.8,.5,1.1,1.16],[-.8,.86,.42,1.08,1.14],[.4,.84,.42,1,1.08],[1.2,.74,.46,.9,.98],[1.8,.6,.52,.76,.8],[2,.48,.58,.68,.7]],
  cab:[[-1.1,.66],[.66,.66],[-.9,.56],[.2,.54],1.85]},
 {name:'Van',paint:0,cone:1,L:[-2.2,2.1],wb:[1.3,-1.3],body:[[-2.2,.92,.5,1.9,2.02],[-2.05,1,.4,2,2.14],[-1.2,1.04,.36,2,2.16],[.5,1.02,.36,1.96,2.12],[1.2,1,.36,1.3,1.42],[1.9,.95,.38,1.05,1.12],[2.1,.85,.44,.9,.94]],
  cab:[[.3,.9],[1.3,.86],[.36,.84],[.66,.82],2.2]},
 {name:'Micro',paint:2,w:.42,tr:.78,L:[-1.5,1.55],wb:[1,-.98],body:[[-1.5,.72,.5,.95,1],[-1.4,.82,.36,1.05,1.1],[-.9,.88,.32,1.06,1.12],[.3,.86,.32,1.03,1.1],[1,.86,.33,.95,1.02],[1.42,.78,.38,.8,.85],[1.55,.66,.44,.7,.74]],
  cab:[[-1.35,.76],[.85,.76],[-1.15,.64],[.35,.62],1.85]},
 {name:'Wedge',paint:1,gold:1,wing:1,L:[-2.2,2.4],wb:[1.5,-1.4],body:[[-2.2,.86,.42,.86,.9],[-2,1,.3,.95,1],[-1.3,1.06,.26,.96,1.02],[0,1,.24,.86,.94],[1,1,.24,.66,.76],[1.9,.96,.25,.48,.55],[2.3,.84,.28,.36,.4],[2.4,.7,.3,.34,.36]],
  cab:[[-1.5,.78],[1.3,.8],[-.8,.56],[.1,.54],1.34]},
 {name:'Hot rod',paint:2,w:.55,tr:.96,blower:1,L:[-2,2.3],wb:[1.75,-1.25],body:[[-2,.8,.46,1,1.06],[-1.8,.92,.36,1.1,1.16],[-.9,.94,.34,1.08,1.16],[0,.8,.36,1,1.08],[.6,.6,.4,.98,1.06],[1.8,.5,.42,.92,.98],[2.2,.46,.46,.84,.88],[2.3,.42,.5,.8,.84]],
  cab:[[-1.6,.76],[.05,.72],[-1.35,.66],[-.3,.62],1.62]}];
// Aiming, in radians and seconds. cone: how far off the nose guns reach. wide: the same while drifting or boosting.
const AIM={cone:.6,wide:1.15,range:46,lock:.75,driftLock:2,grace:.35,keep:.5,dmg:1.6,mark:.08};
// Camera distance for close, normal and far
const ZOOM=[.85,1.24,1.55];
// Seconds before weapons work at the start of an event. Your own first drift boost arms your guns sooner.
const ARM={brawl:6,hunt:3,getaway:3,swarm:1.2,boss:3};
// Boss fights. Three numbers are for the three phases. warn: seconds an attack is marked before it lands. pause: between attacks.
// open: seconds the boss is wide open after its sequence. soft and hard: how much your hits count while it attacks and while it is open. first: the same, until it has shown all its moves once in this part.
// wall: how fast a wall of shots comes at you (road points a second). wide: half the width of the road. safe: seconds you cannot be hit again.
// sweep: seconds between lanes going off. near: how far into a bad lane you can be and still get away with it.
const BOSS={warn:[1.55,1.4,1.25],pause:[.5,.42,.35],open:[3.4,3,2.7],soft:.7,first:.3,hard:1.75,wall:[8,9,10],wide:9.4,dmg:15,safe:1.2,sweep:.85,near:1.1};
// Bosses raise a shield at these parts of their health. Only charged shots, boosts and specials do full damage to it.
const SHIELD={at:[.67,.34],size:.13,cold:.12,max:15,surge:15};
// Laps: about this many seconds of racing, so short tracks get more laps. [seconds, fewest, most]
const LAPS={sprint:[112,3,5],brawl:[112,3,5],getaway:[80,2,4],trial:[95,3,4]};
// Knockout: seconds before the first car goes, before the second, how much shorter each wait gets, and the shortest wait
const KO=[26,17,1,12];
// Toughening up. win and boss: health added for the rest of the run after a passed event or a beaten boss (it is filled in too).
// try: bolts for any run you did not give up, so even an early wreck pays towards the next upgrade
const TOUGH={win:5,boss:15,try:14};
// The version people see. Big.new things.fixes. See CHANGELOG.md, and tools/version.sh to go back to an old one.
const VERSION='0.19.0';
const BUILD=17;
const TRAFFIC=0x9aa3aa; // cars that are only in the way are plain grey, so they never look like racers // raise this with every balance change, so play data can be compared
