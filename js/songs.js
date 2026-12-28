'use strict';
// ───────────── The songs, as numbers ─────────────
// key: midi note of the home note. mode: which seven notes. chords: one per bar, counted from the home note (0).
// lead: [step 0 to 31 over two bars, note counted up the mode, length in steps]. A is the tune, B is the answer. Most tunes bend the same four notes, "skid-is-land-go": 4 5 4 7.
const MODE={ion:[0,2,4,5,7,9,11],dor:[0,2,3,5,7,9,10],phr:[0,1,3,5,7,8,10],lyd:[0,2,4,6,7,9,11],mix:[0,2,4,5,7,9,10],aeo:[0,2,3,5,7,8,10],har:[0,2,3,5,7,8,11]};
// drums: 16 steps. x hard, o soft. k kick, s snare or clap, h closed hat, c open hat or shaker
const GROOVE={
 four:{k:'x...x...x...x...',s:'....x.......x..o',h:'..x...x...x...x.',c:'x.o.x.o.x.o.x.o.'},
 surf:{k:'x..o..x.x..o....',s:'....x.o.....x...',h:'x.x.x.x.x.x.x.x.',c:'..o...o...o...oo'},
 funk:{k:'x..x..o...x..x..',s:'....x..o.o..x..o',h:'x.xxx.x.x.xxx.x.',c:'......o.......o.'},
 brk:{k:'x.....x...x.....',s:'....x..o....x.o.',h:'x.x.x.x.x.x.x.x.',c:'..o...o...o...o.'},
 half:{k:'x.....o...o.....',s:'........x.......',h:'x...o...x...o...',c:'..o...o...o...o.'},
 march:{k:'x...o...x...o...',s:'..o.x.oo..o.x.xo',h:'x...x...x...x...',c:'..o...o...o...o.'},
 heavy:{k:'x.xo..x.x.xo..xo',s:'....x.......x...',h:'x...x...x...x...',c:'x.x.x.x.x.x.x.x.'},
 stomp:{k:'x.....x.x.......',s:'....x.......x.x.',h:'..x...x...x...x.',c:'x.......x.......'}};
const BASS={oct:'0.7.0.7.0.7.0.7.',pulse:'0.0.0.0.0.0.0.0.',walk:'0...2...4...5...',funk:'0..0..7.0.4..7..',calyp:'0.....4.0..4....',drone:'0...............',gallop:'0.000.000.000.00',tuba:'0...4...0...4...'};
const SONG={
 menu:{key:45,mode:'dor',bpm:98,chords:[0,3,0,4],g:'funk',b:'funk',lead:'whistle',arp:'pluck',A:[[0,4,3],[4,5,3],[8,4,3],[12,7,8],[22,6,2],[24,5,4],[28,4,4]],B:[[0,4,3],[4,5,3],[8,4,3],[12,2,8],[24,3,3],[28,1,4]]},
 palm:{key:48,mode:'ion',bpm:112,chords:[0,3,4,0],g:'surf',b:'calyp',lead:'marimba',arp:'pluck',A:[[0,4,2],[3,5,2],[6,4,2],[8,7,4],[14,6,2],[16,5,2],[19,4,2],[22,2,2],[24,4,6]],B:[[0,2,2],[3,3,2],[6,4,2],[8,5,4],[14,4,2],[16,3,2],[19,1,2],[22,2,2],[24,0,6]]},
 canyon:{key:43,mode:'mix',bpm:118,chords:[0,6,3,0],g:'brk',b:'gallop',lead:'whistle',arp:'twang',A:[[0,4,6],[6,5,2],[8,4,6],[16,7,8],[26,6,2],[28,4,4]],B:[[0,4,6],[6,3,2],[8,2,6],[16,1,6],[24,0,8]]},
 birch:{key:50,mode:'ion',bpm:110,chords:[0,5,3,4],g:'surf',b:'walk',lead:'flute',arp:'pluck',A:[[0,2,4],[4,4,4],[8,5,2],[10,4,6],[16,7,6],[22,5,2],[24,4,8]],B:[[0,2,4],[4,4,4],[8,5,2],[10,4,6],[16,3,4],[20,1,4],[24,0,8]]},
 neon:{key:45,mode:'aeo',bpm:124,chords:[0,5,2,6],g:'four',b:'oct',lead:'saw',arp:'saw',A:[[0,4,6],[6,5,2],[8,4,4],[12,7,10],[24,6,4],[28,4,4]],B:[[0,2,6],[6,3,2],[8,2,4],[12,4,10],[24,1,4],[28,2,4]]},
 haunt:{key:44,mode:'har',bpm:104,chords:[0,3,4,0],g:'half',b:'tuba',lead:'theremin',arp:'bell',A:[[0,4,6],[6,5,2],[8,4,8],[16,7,6],[22,6,2],[24,4,8]],B:[[0,2,6],[6,3,2],[8,2,8],[16,1,6],[22,0,2],[24,-1,4],[28,0,4]]},
 toy:{key:48,mode:'ion',bpm:132,chords:[0,4,5,3],g:'march',b:'tuba',lead:'toy',arp:'toy',A:[[0,4,2],[2,5,2],[4,4,2],[6,7,4],[12,7,2],[14,6,2],[16,5,2],[18,6,2],[20,5,2],[22,4,6]],B:[[0,4,2],[2,5,2],[4,4,2],[6,2,4],[12,2,2],[14,3,2],[16,1,4],[20,4,4],[24,0,6]]},
 lava:{key:40,mode:'phr',bpm:128,chords:[0,1,0,6],g:'heavy',b:'gallop',lead:'horn',arp:'saw',A:[[0,4,4],[4,5,4],[8,4,4],[12,7,8],[24,8,4],[28,7,4]],B:[[0,4,4],[4,3,4],[8,1,8],[16,2,4],[20,1,4],[24,0,8]]},
 moon:{key:48,mode:'lyd',bpm:94,chords:[0,1,0,4],g:'half',b:'drone',lead:'bell',arp:'bell',A:[[0,4,6],[8,5,6],[16,4,4],[20,7,12]],B:[[0,6,6],[8,4,6],[16,3,4],[20,2,12]]},
 ice:{key:47,mode:'lyd',bpm:108,chords:[0,4,1,5],g:'brk',b:'pulse',lead:'bell',arp:'bell',A:[[0,7,2],[3,8,2],[6,7,2],[8,11,6],[16,9,2],[19,8,2],[22,7,2],[24,4,6]],B:[[0,4,2],[3,5,2],[6,4,2],[8,7,6],[16,6,2],[19,5,2],[22,4,2],[24,2,6]]},
 town:{key:50,mode:'dor',bpm:120,chords:[0,6,0,4],g:'march',b:'tuba',lead:'reed',arp:'pluck',A:[[0,4,2],[2,4,2],[4,4,4],[8,4,2],[10,5,2],[12,4,2],[14,2,2],[16,7,2],[18,7,2],[20,7,4],[24,6,4],[28,4,4]],B:[[0,4,2],[2,4,2],[4,4,4],[8,4,2],[10,3,2],[12,2,2],[14,1,2],[16,0,4],[20,1,4],[24,0,8]]},
 candy:{key:53,mode:'ion',bpm:138,chords:[0,5,3,4],g:'four',b:'oct',lead:'chip',arp:'chip',A:[[0,4,2],[2,5,2],[4,4,2],[8,7,2],[10,8,2],[12,7,4],[16,9,2],[18,8,2],[20,7,2],[22,5,2],[24,4,6]],B:[[0,2,2],[2,3,2],[4,2,2],[8,4,2],[10,5,2],[12,4,4],[16,6,2],[18,5,2],[20,4,2],[22,1,2],[24,0,6]]},
 // Bosses. Straight and Narrow has a tune of its own: stiff, on the beat, moving by the smallest steps.
 rig:{key:38,mode:'phr',bpm:138,chords:[0,0,1,0,0,0,5,4],g:'heavy',b:'gallop',lead:'horn',arp:'saw',boss:1,A:[[0,7,4],[4,7,4],[8,8,4],[12,7,4],[16,7,4],[20,5,4],[24,4,8]],B:[[0,4,4],[4,4,4],[8,5,4],[12,4,4],[16,3,4],[20,1,4],[24,0,8]]},
 heli:{key:40,mode:'aeo',bpm:152,chords:[0,0,5,6,0,0,3,4],g:'brk',b:'pulse',lead:'saw',arp:'saw',boss:1,A:[[0,7,3],[3,7,3],[6,8,2],[8,7,8],[16,9,3],[19,9,3],[22,8,2],[24,7,8]],B:[[0,4,3],[3,4,3],[6,5,2],[8,4,8],[16,3,3],[19,2,3],[22,1,2],[24,0,8]]},
 crab:{key:36,mode:'har',bpm:126,chords:[0,0,3,0,5,3,4,4],g:'stomp',b:'tuba',lead:'reed',arp:'twang',boss:1,A:[[0,7,2],[4,7,2],[8,8,2],[10,7,2],[12,6,4],[16,7,2],[20,4,2],[24,5,2],[26,4,2],[28,2,4]],B:[[0,4,2],[4,4,2],[8,5,2],[10,4,2],[12,3,4],[16,2,2],[20,1,2],[24,0,6]]}};
const SONG_NAME={menu:'Go Turnip',palm:'Palm Cove',canyon:'Corkscrew',birch:'Falling leaves',neon:'Neon city',haunt:'Haunted farm',toy:'Toy room',lava:'Lava works',moon:'Moon base',ice:'Frozen north',town:'Harbour shanty',candy:'Sweet factory',rig:'The Night Freight',heli:'Eggbeater',crab:'King Pinch'};
