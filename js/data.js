'use strict';
// ───────────── Everything you can find, earn or unlock ─────────────
const RARITY=[['Common','#7d8f96',60],['Rare','#2f7fd8',28],['Epic','#a24be0',10],['Legendary','#e08a00',3]];

// front: fires only at what is in front of the car. The others work all round. price: bolts to own it for good.
// bars: damage, speed and range out of 10, for the Armoury. legend: only turns up in runs once you own it. lv is the driver level that adds them to the pool. evo: a part that supercharges them at level 4.
const WEAPONS={
 pepper:{name:'Pepper gun',lv:1,rar:0,cd:.3,range:42,dmg:11,text:'Two quick barrels. Steady and reliable.',price:80,bars:[4, 8, 6],front:1,evo:['trigger','Chilli storm']},
 scatter:{name:'Scatter horn',lv:1,rar:0,cd:.95,range:24,dmg:9,text:'A wide blast at close range. Knocks cars about.',price:120,bars:[7, 5, 3],front:1,evo:['bigshot','Foghorn']},
 rocket:{name:'Bottle rockets',lv:1,rar:1,cd:1.7,range:55,dmg:32,text:'Homing rockets that explode.',price:240,bars:[7, 4, 9],front:1,evo:['fuse','Fireworks finale']},
 mines:{name:'Mine layer',lv:2,rar:0,cd:1.5,range:99,dmg:44,text:'Drops mines behind you.',price:120,bars:[8, 4, 2],evo:['fuse','Carpet of doom']},
 saw:{name:'Saw halo',lv:3,rar:1,cd:0,range:6,dmg:13,text:'Blades circle your car.',price:220,bars:[6, 8, 1],evo:['spikes','Lawn mower']},
 flame:{name:'Tail burner',lv:4,rar:1,cd:.11,range:0,dmg:20,text:'Drifts and boosts leave fire behind you.',price:220,bars:[6, 7, 2],evo:['hot','Dragon tail']},
 arc:{name:'Arc coil',lv:6,rar:1,cd:1.05,range:26,dmg:15,text:'Lightning jumps between enemies.',price:260,bars:[5, 6, 5],evo:['charger','Thunderhead']},
 hubcap:{name:'Hubcap toss',lv:8,rar:1,cd:1.3,range:42,dmg:24,text:'A disc that cuts through everything, then comes back.',price:240,bars:[6, 5, 7],front:1,evo:['trigger','Frisbee night']},
 rail:{name:'Rail lance',lv:10,rar:2,cd:2,range:60,dmg:78,text:'A beam that goes through everything ahead. Fires at once when you boost.',price:380,bars:[9, 2, 10],evo:['charger','Sunbeam']},
 bees:{name:'Bee box',lv:12,rar:2,cd:1.9,range:60,dmg:9,text:'Angry bees hunt on their own.',price:380,bars:[6, 6, 9],evo:['magnet','The whole hive']},
 corn:{name:'Popcorn gatling',lv:1,rar:2,legend:1,cd:.075,range:46,dmg:6.2,text:'Six barrels that spin up while you hold your aim, then never stop.',price:500,bars:[8,10,6],front:1,evo:['trigger','Blockbuster']},
 bertha:{name:'Big Bertha',lv:1,rar:2,legend:1,cd:1.6,range:58,dmg:120,text:'One huge shell. Whatever it hits flies off the road.',price:800,bars:[10,2,8],front:1,evo:['bigshot','Even Bigger Bertha']},
 ray:{name:'Sun cannon',lv:1,rar:2,legend:1,cd:2.4,range:56,dmg:11.5,text:'Lock on, and it burns a line of light through everything ahead.',price:1200,bars:[10,7,9],front:1,evo:['charger','High noon']}};

// Parts change how the car drives and fights. S is the stat sheet.
const PARTS=[
 ['trigger','Hair trigger',0,1,'Weapons fire 18% faster.',S=>S.rate*=1.18,4],
 ['bigshot','Bigger barrels',0,1,'Weapons do 18% more damage.',S=>S.dmg*=1.18,4],
 ['armour','Biscuit-tin armour',0,1,'12 more armour. It takes the hits first, and is refitted before every event.',S=>S.plate+=12,4],
 ['tank','Extra bumper',0,1,'25 more health.',S=>{S.maxhp+=25;S.heal+=25},4],
 ['engine','Bored-out engine',0,1,'Top speed up 4%.',S=>S.top*=1.04,4],
 ['tyres','Soft tyres',0,1,'More grip, most of all in rain and snow.',S=>{S.grip*=1.08;S.wet+=.2},3],
 ['charger','Drift charger',0,1,'Drifts charge 25% faster.',S=>S.chargeRate*=1.25,3],
 ['magnet','Scrap magnet',0,1,'Pick up scrap from further away and earn 15% more.',S=>{S.magnet+=5;S.scrap*=1.15},3],
 ['spikes','Wheel spikes',0,2,'Ramming does 60% more damage.',S=>S.ram*=1.6,3],
 ['gears','Short gears',0,2,'Quicker off the line and out of bends.',S=>S.accel*=1.2,3],
 ['rack','Quick steering rack',0,3,'Turns 8% sharper.',S=>S.turn*=1.08,2],
 ['flask','Flask of tea',0,3,'Recover 1 health every 3 seconds.',S=>S.regen+=.34,3],
 ['scope','Long scope',0,4,'Weapons reach 20% further.',S=>S.range*=1.2,3],
 ['nitro','Second bottle',1,2,'Boosts last 40% longer.',S=>S.boostTime*=1.4,2],
 ['fuse','Short fuse',1,3,'Explosions are 35% bigger.',S=>S.splash*=1.35,3],
 ['oil','Oily drifts',1,2,'Long drifts leave oil that spins out anyone behind you.',S=>S.oil=1,1],
 ['hot','Hot tyres',1,3,'Your skid marks burn enemies.',S=>S.hot+=1,2],
 ['thump','Landing shock',1,4,'Landing a jump sends out a shockwave.',S=>S.thump+=1,3],
 ['start','Jump start',1,3,'Start every race with a full boost.',S=>S.nitroStart=1,1],
 ['draft','Slipstream',1,4,'Driving close behind another car makes you faster.',S=>S.draft=1,1],
 ['crit','Lucky dice',1,5,'12% more chance of a double-damage hit.',S=>S.crit+=.12,3],
 ['pierce','Sharp tips',1,5,'Shots pass through one more enemy.',S=>S.pierce+=1,2],
 ['thorns','Porcupine paint',1,6,'Anything that touches you takes damage.',S=>S.thorns+=18,2],
 ['ice','Ice studs',1,6,'Snow and rain no longer cost you grip.',S=>S.wet=1,1],
 ['feather','Feather springs',1,7,'Fall slower, and jump further.',S=>S.gravity*=.72,1],
 ['bulk','Coupon book',1,7,'Pit stops cost 25% less.',S=>S.shop*=.75,2],
 ['twin','Double tap',2,5,'Guns fire one extra shot.',S=>S.multi+=1,2],
 ['ghost','Ghost gear',2,6,'While boosting, you pass through cars and take no contact damage.',S=>S.ghost=1,1],
 ['vamp','Hungry engine',2,8,'Wrecks heal you for 2.',S=>S.vamp+=2,2],
 ['rage','Red mist',2,8,'Below 40% health, weapons do 60% more damage.',S=>S.rage+=.6,1],
 ['overdrive','Overdrive',2,9,'A charged drift now doubles your fire rate.',S=>S.over+=.5,1],
 ['fourth','Fourth slot',2,10,'Carry one more weapon.',S=>S.slots+=1,1],
 ['special','Big red button',2,11,'Your special charges 60% faster.',S=>S.spRate*=1.6,1],
 ['spare','Spare car',3,7,'Come back once with half health.',S=>S.revive+=1,1],
 ['glass','Glass cannon',3,12,'Double damage, but half health.',S=>{S.dmg*=2;S.maxhp*=.5},1],
 ['time','Pocket watch',3,14,'Enemy shots are 35% slower.',S=>S.slow*=.65,1],
 ['gold','Golden spanner',3,15,'Every part you own counts a little more: all stats up 8%.',S=>{S.dmg*=1.08;S.rate*=1.08;S.top*=1.03;S.accel*=1.08;S.armour*=.92},2],
 ['chaos','Mystery crate',3,16,'Gain three random common parts.',null,3]
].map(p=>({id:p[0],name:p[1],rar:p[2],lv:p[3],text:p[4],fn:p[5],max:p[6]}));
const PART=Object.fromEntries(PARTS.map(p=>[p.id,p]));

const SPECIALS={
 nova:['Shock nova','A blast that hurts and spins everything near you.'],
 barrage:['Barrage','Ten rockets at once.'],
 shield:['Bubble','Nothing can hurt you for 4 seconds.'],
 ram:['Battering ram','3 seconds of boost. Everything you hit takes huge damage.'],
 swap:['Tea break','Repair 20 health and clear enemy shots.']};

// Cars: how you play. cost is in bolts; need is a condition instead.
const CARS=[
 {id:'scout',name:'Scout',body:0,gun:'pepper',sp:'nova',cost:0,text:'Does everything well enough.',m:{}},
 {id:'needle',name:'Needle',body:1,gun:'pepper',sp:'shield',cost:120,text:'Fast and fragile.',m:{top:1.07,accel:1.1,hp:-25}},
 {id:'brute',name:'Brute',body:2,gun:'scatter',sp:'ram',cost:160,text:'Made for ramming.',m:{ram:1.8,hp:20,plate:10,turn:.95}},
 {id:'mule',name:'Mule',body:3,gun:'mines',sp:'swap',cost:160,text:'Tough, and earns more scrap.',m:{hp:35,plate:8,top:.97,scrap:1.25}},
 {id:'hopper',name:'Hopper',body:4,gun:'rocket',sp:'barrage',cost:240,text:'Floats over jumps. Dirt never slows it.',m:{gravity:.8,dirt:1,thump:1}},
 {id:'softie',name:'Mr Softie',body:5,gun:'saw',sp:'nova',cost:280,text:'A very heavy ice cream van.',m:{hp:60,plate:12,top:.94,accel:.92,ram:1.4}},
 {id:'bean',name:'Bean',body:6,gun:'arc',sp:'swap',cost:320,text:'Tiny, nimble and hard to hit.',m:{turn:1.12,accel:1.15,hp:-20,size:.75}},
 {id:'comet',name:'Comet',body:7,gun:'flame',sp:'ram',cost:420,text:'Lives for the boost.',m:{boostTime:1.35,chargeRate:1.2,hp:-10}},
 {id:'grandad',name:'Grandad',body:8,gun:'rail',sp:'barrage',cost:420,text:'Old engine, very loud guns.',m:{dmg:1.25,grip:.9,top:1.03}},
 {id:'sarge',name:'Sarge',body:2,cop:1,gun:'hubcap',sp:'shield',need:['getaways',3,'Win 3 getaways'],text:'You stole a police car.',m:{hp:15,plate:10,top:1.04,rate:1.1}}];
const carById=id=>CARS.find(c=>c.id===id)||CARS[0];

// Workshop: permanent upgrades bought with bolts
const PERKS=[
 ['hull','Thicker panels','12 more health, for good.',7,15,(S,l)=>S.maxhp+=12*l,1.4],
 ['plate','Body plating','6 more armour, refitted before every event.',6,18,(S,l)=>S.plate+=6*l,1.4],
 ['guns','Oiled guns','Weapons do 5% more damage.',5,35,(S,l)=>S.dmg*=1+.05*l],
 ['tune','Fine tuning','Top speed and pull up 1.5%.',4,40,(S,l)=>{S.top*=1+.015*l;S.accel*=1+.015*l}],
 ['purse','Pocket money','Start each run with 30 scrap.',4,30,()=>{}],
 ['reroll','Fussy driver','One more reroll per run.',3,45,()=>{}],
 ['choice','Bigger toolbox','One more part to choose from.',1,150,()=>{}],
 ['luck','Four-leaf clover','Rare parts turn up more often.',4,50,(S,l)=>S.luck+=.35*l],
 ['patch','Pit crew','Repair 4 health after every race.',4,40,()=>{}],
 ['maps','Route planner','One more event to choose from.',1,130,()=>{}],
 ['bolts','Bolt collector','Earn 10% more bolts.',5,40,()=>{}]
].map(p=>({id:p[0],name:p[1],text:p[2],max:p[3],cost:p[4],fn:p[5],up:p[6]||1.6}));

// Heat: harder runs after your first win. Each level adds to the ones before it.
const HEAT=['Normal','Enemies have 15% more health','Rivals are faster','Enemies hit 15% harder','Pit stops cost 25% more','Enemies have 30% more health','One less part to choose from','Bosses attack more often','Start with 20 less health','Enemies hit 30% harder','Everything at once: good luck'];

// How each track is unlocked: [stat, amount, words]
const TRACK_LOCK={palm:null,birch:null,cork:['races',4,'Finish 4 events'],neon:['bosses',1,'Beat your first boss'],pumpkin:['swarms',2,'Survive 2 swarms'],toy:['wins',6,'Win 6 events'],cinder:['bosses',4,'Beat 4 bosses'],moon:['runsWon',1,'Win a whole run'],hop:['tricks',5,'Land 5 tricks'],knot:['bosses',2,'Beat 2 bosses'],goat:['races',15,'Finish 15 events'],marble:['wins',12,'Win 12 events'],bowl:['races',8,'Finish 8 events'],alley:['level',3,'Reach driver level 3'],tide:['bosses',1,'Beat your first boss'],frost:['wins',4,'Win 4 events'],eight:['races',12,'Finish 12 events'],sweet:['swarms',4,'Survive 4 swarms'],signal:['getaways',2,'Win 2 getaways'],fork:['bosses',3,'Beat 3 bosses'],gen:['level',4,'Reach driver level 4']};

// Challenges: [id, name, words, stat, goal, bolts]
const CHALLENGES=[
 ['c1','First blood','Finish an event','races',1,15],['c2','Regular','Finish 25 events','races',25,60],['c3','Podium','Win 5 events','wins',5,30],['c4','Champion','Win 30 events','wins',30,120],
 ['c5','Pest control','Wreck 100 enemies','kills',100,30],['c6','Exterminator','Wreck 1,500 enemies','kills',1500,150],['c7','Sideways','Drift for 2 minutes','drift',120,30],['c8','Never straight','Drift for 20 minutes','drift',1200,120],
 ['c9','Frequent flyer','Spend 60 seconds in the air','air',60,40],['c10','Big game','Beat 3 bosses','bosses',3,60],['c11','Boss of bosses','Beat 15 bosses','bosses',15,150],['c12','Untouched','Win an event without taking damage','flawless',1,40],
 ['c13','Ghost driver','Win 10 events without taking damage','flawless',10,150],['c14','Made it','Win a run','runsWon',1,100],['c15','Again!','Win 5 runs','runsWon',5,200],['c16','Bumper cars','Wreck 50 enemies by ramming','ramKills',50,50],
 ['c17','Magpie','Collect 2,000 scrap','scrap',2000,60],['c18','Mad scientist','Supercharge a weapon','evos',1,60],['c19','Great escape','Win 5 getaways','getaways',5,60],['c20','Beekeeper','Survive 8 swarms','swarms',8,70],
 ['c21','Show off','Score 3 stars in 3 drift shows','drift3',3,60],['c22','Daredevil','Win 10 danger events','danger',10,90],['c23','Collector','Own 6 cars','carsOwned',6,100],['c24','Turn up the heat','Win a run on heat 5','heatWon',5,250],
 ['c25','Star student','Earn 12 track stars','stars',12,80],['c26','Star pupil','Earn 24 track stars','stars',24,300],['c27','Explorer','Race 15 uncharted tracks','uncharted',15,90],['c29','Stunt driver','Land 25 tricks','tricks',25,60],['c30','Showtime','Land 200 tricks','tricks',200,150],['c28','Daily driver','Finish 5 daily runs','dailies',5,100]];

// What each driver level gives, besides the weapons and parts listed above
const levelNeed=l=>60+l*35;
const TWISTS={
 mirror:['Mirrored','The track is flipped.'],fog:['Fog','You can only see what is close.'],traffic:['Rush hour','Slow traffic is in the way.'],minefield:['Minefield','Mines are scattered on the road.'],slick:['Oil spill','Much less grip.'],
 floaty:['Low gravity','Jumps go on and on.'],fragile:['Glass road','Everyone takes double damage.'],payday:['Payday','Twice the scrap.'],turbo:['Turbo day','Boosts last twice as long.'],crowd:['Crowded','More of everything that wants to stop you.']};

// How hard the game is. need: the place you must finish in to pass a race.
const DIFF=[{name:'Relaxed',text:'Finish in the top 4. The car gets a little repair after every event. Fewer bolts.',hp:1,dmg:1.1,skill:.06,need:4,heal:8,bolts:.75,more:1},
 {name:'Normal',text:'Finish in the top 3. Enemies hit harder and nothing repairs itself.',hp:1.15,dmg:1.3,skill:.13,need:3,heal:0,bolts:1,more:1.2},
 {name:'Brutal',text:'Finish in the top 2. For people who like losing. More bolts.',hp:1.35,dmg:1.65,skill:.18,need:2,heal:0,bolts:1.5,more:1.4}];

// What every boss does, always in this order, once round per phase and then again. X is a lane that gets hit, a dot is safe.
// lane: marked lanes blow up. wall: a wall of shots with a gap. sweep: all three lanes, one after another. quake: a wave over the whole road that you boost through.
const BOSS_PLAN={
 rig:[[['Exhaust','lane','X.X'],['Exhaust','lane','.X.'],['Crates','wall','X.X']],
  [['Crates','wall','.XX'],['Crates','wall','XX.'],['Exhaust','lane','X.X'],['Jackknife','sweep','123']],
  [['Jackknife','sweep','123'],['Crates','wall','X.X'],['Exhaust','lane','.XX'],['Exhaust','lane','XX.'],['Jackknife','sweep','321']]],
 heli:[[['Bombs','lane','XX.'],['Bombs','lane','.XX'],['Gun run','sweep','123']],
  [['Gun run','sweep','321'],['Bullet curtain','wall','X.X'],['Bombs','lane','X.X'],['Bombs','lane','.X.']],
  [['Bullet curtain','wall','.XX'],['Gun run','sweep','123'],['Bombs','lane','X.X'],['Bullet curtain','wall','XX.'],['Gun run','sweep','321']]],
 crab:[[['Pinch','lane','X..'],['Pinch','lane','..X'],['Stomp','quake','XXX']],
  [['Pinch','lane','X.X'],['Bubbles','wall','XX.'],['Stomp','quake','XXX'],['Pinch','lane','.X.']],
  [['Bubbles','wall','.XX'],['Pinch','lane','XX.'],['Stomp','quake','XXX'],['Bubbles','wall','X.X'],['Stomp','quake','XXX']]]};
const MOVE_HELP={lane:'Pink lanes blow up. Follow the yellow arrows.',wall:'Drive through the gap.',sweep:'One by one. Slip into the first after it blows.',quake:'Take the yellow pad and boost through.'};
