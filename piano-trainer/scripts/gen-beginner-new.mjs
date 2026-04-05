import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '../public/midi');
mkdirSync(OUT, { recursive: true });

const NOTE = {
  C3:48,Cs3:49,D3:50,Ds3:51,E3:52,F3:53,Fs3:54,G3:55,Gs3:56,A3:57,As3:58,B3:59,
  C4:60,Cs4:61,D4:62,Ds4:63,E4:64,F4:65,Fs4:66,G4:67,Gs4:68,A4:69,As4:70,B4:71,
  C5:72,Cs5:73,D5:74,Ds5:75,E5:76,F5:77,Fs5:78,G5:79,Gs5:80,A5:81,As5:82,B5:83,
};
const TICKS_PER_BEAT = 480;
const WHOLE   = TICKS_PER_BEAT * 4;
const HALF    = TICKS_PER_BEAT * 2;
const QUARTER = TICKS_PER_BEAT;
const EIGHTH  = TICKS_PER_BEAT / 2;

function varLen(v){const b=[];b.push(v&0x7f);v>>=7;while(v>0){b.unshift((v&0x7f)|0x80);v>>=7;}return b;}
function uint32BE(v){return[(v>>24)&0xff,(v>>16)&0xff,(v>>8)&0xff,v&0xff];}
function uint16BE(v){return[(v>>8)&0xff,v&0xff];}

function saveBpm(filename, noteSeq, bpm=120) {
  const events=[];
  const us=Math.round(60_000_000/bpm);
  events.push(...[0x00,0xFF,0x51,0x03,...uint32BE(us).slice(1)]);
  for(const{note,duration}of noteSeq){
    events.push(...varLen(0),0x90,note,80);
    events.push(...varLen(duration),0x80,note,0);
  }
  events.push(0x00,0xFF,0x2F,0x00);
  const len=events.length;
  const track=[0x4D,0x54,0x72,0x6B,...uint32BE(len),...events];
  const header=[0x4D,0x54,0x68,0x64,0x00,0x00,0x00,0x06,0x00,0x00,0x00,0x01,...uint16BE(480)];
  writeFileSync(join(OUT,filename),Buffer.from([...header,...track]));
  console.log(`  wrote ${filename} (${noteSeq.length} notes)`);
}

const N=NOTE, Q=QUARTER, H=HALF, W=WHOLE, E=EIGHTH;

// Row Row Row Your Boat
saveBpm('row-row-row-your-boat.mid',[
  {note:N.C4,duration:Q},{note:N.C4,duration:Q},{note:N.C4,duration:Q*3/2},{note:N.D4,duration:Q/2},
  {note:N.E4,duration:H},{note:N.E4,duration:Q*3/2},{note:N.D4,duration:Q/2},
  {note:N.E4,duration:Q*3/2},{note:N.F4,duration:Q/2},{note:N.G4,duration:H},
  {note:N.C5,duration:E},{note:N.C5,duration:E},{note:N.C5,duration:E},
  {note:N.G4,duration:E},{note:N.G4,duration:E},{note:N.G4,duration:E},
  {note:N.E4,duration:E},{note:N.E4,duration:E},{note:N.E4,duration:E},
  {note:N.C4,duration:E},{note:N.C4,duration:E},{note:N.C4,duration:E},
  {note:N.G4,duration:Q*3/2},{note:N.F4,duration:Q/2},{note:N.E4,duration:Q*3/2},{note:N.D4,duration:Q/2},
  {note:N.C4,duration:H},
]);

// Old MacDonald Had a Farm
saveBpm('old-macdonald.mid',[
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.D4,duration:Q},
  {note:N.E4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:H},
  {note:N.B4,duration:Q},{note:N.B4,duration:Q},{note:N.A4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:W},
  {note:N.D4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},
  {note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:H},
  {note:N.D4,duration:E},{note:N.D4,duration:E},{note:N.G4,duration:Q},
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.D4,duration:Q},
  {note:N.E4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:H},
]);

// Baa Baa Black Sheep
saveBpm('baa-baa-black-sheep.mid',[
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.D5,duration:Q},{note:N.D5,duration:Q},
  {note:N.E5,duration:Q},{note:N.E5,duration:Q},{note:N.E5,duration:Q},{note:N.D5,duration:Q},
  {note:N.C5,duration:Q},{note:N.C5,duration:Q},{note:N.B4,duration:Q},{note:N.B4,duration:Q},
  {note:N.A4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:H},
  {note:N.D5,duration:Q},{note:N.D5,duration:Q},{note:N.C5,duration:Q},{note:N.C5,duration:Q},
  {note:N.B4,duration:Q},{note:N.B4,duration:Q},{note:N.A4,duration:H},
  {note:N.D5,duration:Q},{note:N.D5,duration:Q},{note:N.C5,duration:Q},{note:N.C5,duration:Q},
  {note:N.B4,duration:Q},{note:N.B4,duration:Q},{note:N.A4,duration:H},
]);

// Are You Sleeping (Frere Jacques)
saveBpm('are-you-sleeping.mid',[
  {note:N.C4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.C4,duration:Q},
  {note:N.C4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.C4,duration:Q},
  {note:N.E4,duration:Q},{note:N.F4,duration:Q},{note:N.G4,duration:H},
  {note:N.E4,duration:Q},{note:N.F4,duration:Q},{note:N.G4,duration:H},
  {note:N.G4,duration:E},{note:N.A4,duration:E},{note:N.G4,duration:E},{note:N.F4,duration:E},{note:N.E4,duration:Q},{note:N.C4,duration:Q},
  {note:N.G4,duration:E},{note:N.A4,duration:E},{note:N.G4,duration:E},{note:N.F4,duration:E},{note:N.E4,duration:Q},{note:N.C4,duration:Q},
  {note:N.C4,duration:Q},{note:N.G3,duration:Q},{note:N.C4,duration:H},
  {note:N.C4,duration:Q},{note:N.G3,duration:Q},{note:N.C4,duration:H},
]);

// Yankee Doodle
saveBpm('yankee-doodle.mid',[
  {note:N.C4,duration:Q},{note:N.C4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.C4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:H},
  {note:N.C4,duration:Q},{note:N.C4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.C4,duration:H},{note:N.B3,duration:H},
  {note:N.C4,duration:Q},{note:N.C4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.F4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:Q},{note:N.C4,duration:Q},
  {note:N.E4,duration:Q},{note:N.E4,duration:Q},{note:N.F4,duration:Q},{note:N.G4,duration:Q},
  {note:N.G4,duration:H},{note:N.G4,duration:H},
  {note:N.G4,duration:E},{note:N.F4,duration:E},{note:N.E4,duration:Q},{note:N.F4,duration:Q},
  {note:N.G4,duration:H},{note:N.C4,duration:Q},{note:N.D4,duration:Q},
  {note:N.E4,duration:H},{note:N.D4,duration:H},
  {note:N.C4,duration:W},
]);

// This Old Man
saveBpm('this-old-man.mid',[
  {note:N.E4,duration:Q},{note:N.E4,duration:Q},{note:N.E4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:Q},
  {note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.E4,duration:H},{note:N.C4,duration:Q},
  {note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.F4,duration:Q},
  {note:N.G4,duration:H},{note:N.G4,duration:Q},
  {note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.F4,duration:Q},
  {note:N.E4,duration:H},{note:N.C4,duration:Q},
  {note:N.D4,duration:Q},{note:N.D4,duration:Q},{note:N.D4,duration:Q},
  {note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:Q},
  {note:N.C4,duration:H},{note:N.G3,duration:Q},
  {note:N.C4,duration:Q},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.F4,duration:Q},
  {note:N.E4,duration:H},
]);

// Pop Goes the Weasel
saveBpm('pop-goes-the-weasel.mid',[
  {note:N.C4,duration:Q},{note:N.F4,duration:Q},{note:N.F4,duration:Q},
  {note:N.G4,duration:Q},{note:N.F4,duration:Q},{note:N.E4,duration:Q},
  {note:N.D4,duration:Q},{note:N.C4,duration:Q},{note:N.G4,duration:Q},
  {note:N.E4,duration:H},{note:N.E4,duration:Q},
  {note:N.C4,duration:Q},{note:N.F4,duration:Q},{note:N.F4,duration:Q},
  {note:N.G4,duration:Q},{note:N.F4,duration:Q},{note:N.E4,duration:Q},
  {note:N.D4,duration:Q},{note:N.C4,duration:Q},{note:N.C5,duration:Q},
  {note:N.A4,duration:H},{note:N.A4,duration:Q},
  {note:N.Gs4,duration:Q},{note:N.A4,duration:Q},{note:N.C5,duration:Q},
  {note:N.B4,duration:Q},{note:N.C5,duration:H},
]);

// Oh Susanna
saveBpm('oh-susanna.mid',[
  {note:N.C4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:H},
  {note:N.E4,duration:Q},{note:N.C4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.E4,duration:Q},{note:N.D4,duration:Q},{note:N.C4,duration:H},
  {note:N.C4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:H},
  {note:N.E4,duration:Q},{note:N.C4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.D4,duration:H},{note:N.C4,duration:H},
  {note:N.F4,duration:Q},{note:N.F4,duration:Q},{note:N.A4,duration:H},
  {note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.A4,duration:H},
  {note:N.G4,duration:Q},{note:N.E4,duration:Q},{note:N.C4,duration:Q},{note:N.D4,duration:Q},
  {note:N.E4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:H},
  {note:N.C4,duration:W},
]);

// Camptown Races
saveBpm('camptown-races.mid',[
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:H},
  {note:N.E4,duration:Q},{note:N.E4,duration:Q},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.D4,duration:W},
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.A4,duration:H},
  {note:N.B4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.E4,duration:Q},
  {note:N.G4,duration:W},
  {note:N.E4,duration:H},{note:N.E4,duration:Q},{note:N.E4,duration:Q},
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.D4,duration:H},
  {note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.E4,duration:Q},
  {note:N.G4,duration:W},
]);

// You Are My Sunshine
saveBpm('you-are-my-sunshine.mid',[
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:Q},{note:N.E4,duration:Q},
  {note:N.C4,duration:H},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.D4,duration:W},
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:Q},{note:N.E4,duration:Q},
  {note:N.C4,duration:H},{note:N.D4,duration:Q},{note:N.C4,duration:Q},
  {note:N.C4,duration:W},
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.A4,duration:H},{note:N.A4,duration:Q},{note:N.B4,duration:Q},
  {note:N.C5,duration:H},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.G4,duration:W},
]);

// Home on the Range
saveBpm('home-on-the-range.mid',[
  {note:N.G3,duration:Q},{note:N.C4,duration:H},{note:N.E4,duration:Q},
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.F4,duration:H},
  {note:N.E4,duration:Q},{note:N.C4,duration:H},{note:N.E4,duration:Q},
  {note:N.D4,duration:W},
  {note:N.D4,duration:Q},{note:N.E4,duration:H},{note:N.D4,duration:Q},
  {note:N.C4,duration:H},{note:N.A3,duration:Q},{note:N.G3,duration:Q},
  {note:N.C4,duration:Q},{note:N.C4,duration:Q},{note:N.E4,duration:H},
  {note:N.G4,duration:W},
  {note:N.G4,duration:Q},{note:N.A4,duration:H},{note:N.F4,duration:Q},
  {note:N.E4,duration:H},{note:N.C4,duration:Q},{note:N.E4,duration:Q},
  {note:N.G4,duration:Q},{note:N.F4,duration:H},{note:N.E4,duration:Q},
  {note:N.C4,duration:W},
]);

// Oh My Darling Clementine
saveBpm('oh-my-darling-clementine.mid',[
  {note:N.C4,duration:Q},{note:N.C4,duration:Q},{note:N.C4,duration:Q},
  {note:N.E4,duration:H},{note:N.G4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:Q},
  {note:N.C4,duration:W},
  {note:N.D4,duration:Q},{note:N.D4,duration:Q},{note:N.D4,duration:Q},
  {note:N.F4,duration:H},{note:N.A4,duration:Q},
  {note:N.A4,duration:H},{note:N.F4,duration:Q},
  {note:N.A4,duration:H},{note:N.F4,duration:Q},
  {note:N.D4,duration:W},
  {note:N.C4,duration:Q},{note:N.C4,duration:Q},{note:N.E4,duration:Q},
  {note:N.G4,duration:H},{note:N.A4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:Q},
  {note:N.E4,duration:H},{note:N.D4,duration:Q},
  {note:N.C4,duration:W},
]);

// She'll Be Coming Round the Mountain
saveBpm('shell-be-coming.mid',[
  {note:N.C4,duration:Q},{note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:Q},{note:N.E4,duration:Q},
  {note:N.G4,duration:W},
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.A4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.B4,duration:H},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.G4,duration:Q},{note:N.E4,duration:Q},{note:N.C4,duration:H},
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.E4,duration:Q},
  {note:N.C4,duration:W},
]);

// Silent Night
saveBpm('silent-night.mid',[
  {note:N.G4,duration:Q*3/2},{note:N.A4,duration:E},{note:N.G4,duration:H},
  {note:N.E4,duration:H},{note:N.E4,duration:Q},
  {note:N.D4,duration:H},{note:N.D4,duration:Q},
  {note:N.F4,duration:Q*3/2},{note:N.D4,duration:E},{note:N.B3,duration:H},{note:N.B3,duration:Q},
  {note:N.C4,duration:Q*3/2},{note:N.E4,duration:E},{note:N.C4,duration:H},
  {note:N.G3,duration:H},{note:N.G3,duration:Q},
  {note:N.A3,duration:Q*3/2},{note:N.C4,duration:E},{note:N.A3,duration:H},{note:N.A3,duration:Q},
  {note:N.F4,duration:H},{note:N.F4,duration:Q},
  {note:N.D4,duration:W},
  {note:N.G4,duration:Q*3/2},{note:N.B4,duration:E},{note:N.G4,duration:H},
  {note:N.E4,duration:H},{note:N.E4,duration:Q},
  {note:N.C4,duration:W},
]);

// Joy to the World
saveBpm('joy-to-the-world.mid',[
  {note:N.C5,duration:H},{note:N.B4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:H},{note:N.F4,duration:Q},{note:N.E4,duration:Q},
  {note:N.D4,duration:H},{note:N.C4,duration:H},
  {note:N.G4,duration:Q*3/2},{note:N.F4,duration:E},{note:N.E4,duration:Q},{note:N.D4,duration:Q},
  {note:N.C4,duration:W},
  {note:N.C4,duration:Q},{note:N.C4,duration:Q},{note:N.B3,duration:Q*3/2},{note:N.C4,duration:E},
  {note:N.B3,duration:Q},{note:N.A3,duration:Q},{note:N.G3,duration:H},
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.F4,duration:H},
  {note:N.E4,duration:H},{note:N.D4,duration:H},
  {note:N.C4,duration:W},
]);

// O Christmas Tree
saveBpm('o-christmas-tree.mid',[
  {note:N.F4,duration:Q},
  {note:N.C4,duration:Q},{note:N.F4,duration:Q},{note:N.F4,duration:Q},
  {note:N.F4,duration:Q},{note:N.G4,duration:Q},{note:N.As4,duration:Q},{note:N.A4,duration:Q},
  {note:N.F4,duration:H},{note:N.F4,duration:Q},{note:N.F4,duration:Q},
  {note:N.G4,duration:Q},{note:N.As4,duration:Q},{note:N.A4,duration:Q},{note:N.F4,duration:Q},
  {note:N.C5,duration:Q},{note:N.C5,duration:Q},{note:N.As4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:H},{note:N.G4,duration:Q},{note:N.G4,duration:Q},
  {note:N.C5,duration:Q},{note:N.C5,duration:Q},{note:N.As4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:H},{note:N.F4,duration:H},
]);

// Deck the Halls
saveBpm('deck-the-halls.mid',[
  {note:N.C5,duration:Q},{note:N.B4,duration:E},{note:N.A4,duration:E},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.B4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.B4,duration:Q},
  {note:N.C5,duration:H},{note:N.D5,duration:Q},{note:N.E5,duration:Q},
  {note:N.G4,duration:H},{note:N.G4,duration:H},
  {note:N.C5,duration:Q},{note:N.B4,duration:E},{note:N.A4,duration:E},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.B4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.B4,duration:Q},
  {note:N.C5,duration:H},{note:N.D5,duration:Q},{note:N.E5,duration:Q},
  {note:N.C5,duration:W},
  {note:N.A4,duration:H},{note:N.B4,duration:Q},{note:N.C5,duration:Q},
  {note:N.D5,duration:H},{note:N.B4,duration:H},
  {note:N.C5,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:W},
]);

// We Wish You a Merry Christmas
saveBpm('we-wish-you-merry-christmas.mid',[
  {note:N.C4,duration:Q},
  {note:N.F4,duration:Q},{note:N.F4,duration:Q},{note:N.G4,duration:Q},{note:N.F4,duration:Q},
  {note:N.E4,duration:Q},{note:N.D4,duration:Q},{note:N.D4,duration:Q},{note:N.D4,duration:Q},
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:Q},{note:N.E4,duration:Q},{note:N.C4,duration:Q},{note:N.C4,duration:Q},
  {note:N.A4,duration:Q},{note:N.A4,duration:Q},{note:N.As4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:Q},{note:N.F4,duration:Q},{note:N.C5,duration:Q},{note:N.C4,duration:Q},
  {note:N.D4,duration:Q},{note:N.F4,duration:Q},{note:N.E4,duration:Q},{note:N.C4,duration:Q},
  {note:N.F4,duration:W},
]);

// The First Noel
saveBpm('the-first-noel.mid',[
  {note:N.D4,duration:Q},
  {note:N.E4,duration:H},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.F4,duration:H},{note:N.A4,duration:H},
  {note:N.G4,duration:H},{note:N.F4,duration:H},
  {note:N.E4,duration:H},{note:N.D4,duration:Q},{note:N.D4,duration:Q},
  {note:N.C4,duration:H},{note:N.E4,duration:H},
  {note:N.D4,duration:W},
  {note:N.E4,duration:H},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.F4,duration:H},{note:N.A4,duration:H},
  {note:N.G4,duration:H},{note:N.F4,duration:H},
  {note:N.E4,duration:H},{note:N.D4,duration:H},
  {note:N.C4,duration:W},
]);

// Auld Lang Syne
saveBpm('auld-lang-syne.mid',[
  {note:N.C4,duration:Q},
  {note:N.F4,duration:H},{note:N.F4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:H},{note:N.F4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.F4,duration:H},
  {note:N.F4,duration:H},{note:N.C4,duration:Q},{note:N.C4,duration:Q},
  {note:N.As4,duration:H},{note:N.As4,duration:Q},{note:N.C5,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:Q},{note:N.F4,duration:Q},
  {note:N.G4,duration:W},
  {note:N.F4,duration:H},{note:N.F4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:H},{note:N.F4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.F4,duration:H},
  {note:N.F4,duration:W},
]);

// Greensleeves (A natural minor)
saveBpm('greensleeves.mid',[
  {note:N.A3,duration:Q},
  {note:N.C4,duration:H},{note:N.D4,duration:Q},
  {note:N.E4,duration:Q*3/2},{note:N.F4,duration:E},{note:N.E4,duration:H},
  {note:N.D4,duration:Q},{note:N.B3,duration:H},{note:N.B3,duration:Q},
  {note:N.G3,duration:H},{note:N.A3,duration:Q},
  {note:N.Cs4,duration:Q*3/2},{note:N.D4,duration:E},{note:N.E4,duration:H},
  {note:N.E4,duration:Q},{note:N.A3,duration:H},{note:N.A3,duration:Q},
  {note:N.C4,duration:H},{note:N.D4,duration:Q},
  {note:N.E4,duration:Q*3/2},{note:N.F4,duration:E},{note:N.E4,duration:H},
  {note:N.D4,duration:Q},{note:N.B3,duration:H},{note:N.B3,duration:Q},
  {note:N.G3,duration:H},{note:N.A3,duration:Q},
  {note:N.E4,duration:Q*3/2},{note:N.Ds4,duration:E},{note:N.E4,duration:H},
  {note:N.A3,duration:W},
]);

// Scarborough Fair
saveBpm('scarborough-fair.mid',[
  {note:N.A3,duration:H},
  {note:N.C4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:H},{note:N.D4,duration:Q},
  {note:N.C4,duration:Q},{note:N.E4,duration:H},{note:N.D4,duration:H},
  {note:N.A3,duration:H},{note:N.B3,duration:Q},
  {note:N.C4,duration:Q},{note:N.D4,duration:H},{note:N.E4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:Q},{note:N.D4,duration:Q},
  {note:N.C4,duration:H},{note:N.A3,duration:H},
  {note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.F4,duration:Q},{note:N.E4,duration:Q},
  {note:N.D4,duration:H},{note:N.C4,duration:Q},{note:N.D4,duration:Q},
  {note:N.E4,duration:H},{note:N.A3,duration:H},
]);

// He's Got the Whole World
saveBpm('hes-got-the-whole-world.mid',[
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:H},
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:W},
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.B4,duration:H},{note:N.A4,duration:H},
  {note:N.G4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.G4,duration:W},
]);

// Skip to My Lou
saveBpm('skip-to-my-lou.mid',[
  {note:N.E4,duration:Q},{note:N.E4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:Q},
  {note:N.D4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.E4,duration:H},{note:N.D4,duration:H},
  {note:N.G4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:Q},{note:N.C4,duration:Q},
  {note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:Q},{note:N.G4,duration:Q},
  {note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.E4,duration:H},{note:N.D4,duration:H},
]);

// Down in the Valley
saveBpm('down-in-the-valley.mid',[
  {note:N.E4,duration:H},{note:N.E4,duration:Q},
  {note:N.G4,duration:Q*3/2},{note:N.G4,duration:E},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.A4,duration:Q},
  {note:N.G4,duration:H},{note:N.G4,duration:Q},
  {note:N.E4,duration:Q*3/2},{note:N.E4,duration:E},{note:N.G4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:Q},
  {note:N.D4,duration:H},{note:N.D4,duration:Q},
  {note:N.D4,duration:H},{note:N.E4,duration:Q},
  {note:N.G4,duration:Q*3/2},{note:N.G4,duration:E},{note:N.G4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:Q},
  {note:N.E4,duration:W},
]);

// Red River Valley
saveBpm('red-river-valley.mid',[
  {note:N.G4,duration:Q},
  {note:N.C4,duration:H},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.G4,duration:H},{note:N.F4,duration:Q},{note:N.E4,duration:Q},
  {note:N.D4,duration:H},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.F4,duration:Q*3/2},{note:N.E4,duration:E},{note:N.D4,duration:H},
  {note:N.C4,duration:H},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:Q},{note:N.C4,duration:Q},
  {note:N.D4,duration:H},{note:N.F4,duration:H},
  {note:N.E4,duration:W},
]);

// My Bonnie Lies Over the Ocean
saveBpm('my-bonnie.mid',[
  {note:N.G3,duration:Q},
  {note:N.C4,duration:H},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:Q},{note:N.E4,duration:Q},
  {note:N.G4,duration:H},{note:N.D4,duration:Q},{note:N.D4,duration:Q},
  {note:N.C4,duration:W},
  {note:N.C4,duration:H},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.B4,duration:H},{note:N.G4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:W},
  {note:N.A4,duration:H},{note:N.F4,duration:Q},{note:N.D4,duration:Q},
  {note:N.E4,duration:H},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.F4,duration:Q},{note:N.E4,duration:Q},
  {note:N.C4,duration:W},
]);

// Good Night Ladies
saveBpm('good-night-ladies.mid',[
  {note:N.E4,duration:H},{note:N.E4,duration:Q},
  {note:N.F4,duration:H},{note:N.E4,duration:Q},
  {note:N.D4,duration:H},{note:N.D4,duration:Q},
  {note:N.C4,duration:W},
  {note:N.G4,duration:H},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:Q},
  {note:N.E4,duration:H},{note:N.E4,duration:Q},
  {note:N.D4,duration:W},
  {note:N.G4,duration:H},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:Q},
  {note:N.E4,duration:H},{note:N.D4,duration:Q},
  {note:N.C4,duration:W},
]);

// This Land Is Your Land
saveBpm('this-land-is-your-land.mid',[
  {note:N.G4,duration:Q},{note:N.E4,duration:Q},{note:N.C4,duration:Q},{note:N.D4,duration:Q},
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.E4,duration:Q},{note:N.D4,duration:Q},{note:N.C4,duration:Q},{note:N.D4,duration:Q},
  {note:N.C4,duration:W},
  {note:N.G4,duration:Q},{note:N.E4,duration:Q},{note:N.C4,duration:Q},{note:N.D4,duration:Q},
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.E4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:Q},
  {note:N.E4,duration:W},
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.E4,duration:Q},{note:N.C4,duration:Q},
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:Q},{note:N.C4,duration:Q},
  {note:N.C4,duration:W},
]);

// Michael Row the Boat Ashore
saveBpm('michael-row-the-boat.mid',[
  {note:N.C4,duration:H},
  {note:N.E4,duration:H},{note:N.E4,duration:Q},{note:N.F4,duration:Q},
  {note:N.E4,duration:H},{note:N.D4,duration:H},
  {note:N.C4,duration:W},
  {note:N.C4,duration:H},
  {note:N.E4,duration:H},{note:N.F4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:H},
  {note:N.E4,duration:W},
  {note:N.E4,duration:H},{note:N.F4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:H},
  {note:N.F4,duration:H},{note:N.G4,duration:Q},{note:N.F4,duration:Q},
  {note:N.E4,duration:W},
]);

// Write metadata
const songs = [
  {id:'row-row-row-your-boat',title:'Row Row Row Your Boat',artist:'Traditional',difficulty:'beginner',midiFile:'row-row-row-your-boat.mid',trackIndex:0,durationSeconds:22,noteCount:27,bpm:120,order:14},
  {id:'old-macdonald',title:'Old MacDonald Had a Farm',artist:'Traditional',difficulty:'beginner',midiFile:'old-macdonald.mid',trackIndex:0,durationSeconds:24,noteCount:29,bpm:120,order:15},
  {id:'baa-baa-black-sheep',title:'Baa Baa Black Sheep',artist:'Traditional',difficulty:'beginner',midiFile:'baa-baa-black-sheep.mid',trackIndex:0,durationSeconds:22,noteCount:28,bpm:120,order:16},
  {id:'are-you-sleeping',title:'Are You Sleeping (Frère Jacques)',artist:'Traditional',difficulty:'beginner',midiFile:'are-you-sleeping.mid',trackIndex:0,durationSeconds:26,noteCount:32,bpm:120,order:17},
  {id:'yankee-doodle',title:'Yankee Doodle',artist:'Traditional',difficulty:'beginner',midiFile:'yankee-doodle.mid',trackIndex:0,durationSeconds:28,noteCount:32,bpm:120,order:18},
  {id:'this-old-man',title:'This Old Man',artist:'Traditional',difficulty:'beginner',midiFile:'this-old-man.mid',trackIndex:0,durationSeconds:30,noteCount:34,bpm:120,order:19},
  {id:'pop-goes-the-weasel',title:'Pop Goes the Weasel',artist:'Traditional',difficulty:'beginner',midiFile:'pop-goes-the-weasel.mid',trackIndex:0,durationSeconds:24,noteCount:27,bpm:120,order:20},
  {id:'oh-susanna',title:'Oh Susanna',artist:'Stephen Foster',difficulty:'beginner',midiFile:'oh-susanna.mid',trackIndex:0,durationSeconds:34,noteCount:41,bpm:120,order:21},
  {id:'camptown-races',title:'Camptown Races',artist:'Stephen Foster',difficulty:'beginner',midiFile:'camptown-races.mid',trackIndex:0,durationSeconds:32,noteCount:32,bpm:120,order:22},
  {id:'you-are-my-sunshine',title:'You Are My Sunshine',artist:'Traditional',difficulty:'beginner',midiFile:'you-are-my-sunshine.mid',trackIndex:0,durationSeconds:32,noteCount:32,bpm:120,order:23},
  {id:'home-on-the-range',title:'Home on the Range',artist:'Traditional',difficulty:'beginner',midiFile:'home-on-the-range.mid',trackIndex:0,durationSeconds:34,noteCount:32,bpm:120,order:24},
  {id:'oh-my-darling-clementine',title:'Oh My Darling Clementine',artist:'Traditional',difficulty:'beginner',midiFile:'oh-my-darling-clementine.mid',trackIndex:0,durationSeconds:34,noteCount:33,bpm:120,order:25},
  {id:'shell-be-coming',title:"She'll Be Coming Round the Mountain",artist:'Traditional',difficulty:'beginner',midiFile:'shell-be-coming.mid',trackIndex:0,durationSeconds:28,noteCount:29,bpm:120,order:26},
  {id:'silent-night',title:'Silent Night',artist:'Franz Gruber',difficulty:'beginner',midiFile:'silent-night.mid',trackIndex:0,durationSeconds:38,noteCount:30,bpm:120,order:27},
  {id:'joy-to-the-world',title:'Joy to the World',artist:'Traditional',difficulty:'beginner',midiFile:'joy-to-the-world.mid',trackIndex:0,durationSeconds:32,noteCount:28,bpm:120,order:28},
  {id:'o-christmas-tree',title:'O Christmas Tree',artist:'Traditional',difficulty:'beginner',midiFile:'o-christmas-tree.mid',trackIndex:0,durationSeconds:26,noteCount:28,bpm:120,order:29},
  {id:'deck-the-halls',title:'Deck the Halls',artist:'Traditional',difficulty:'beginner',midiFile:'deck-the-halls.mid',trackIndex:0,durationSeconds:32,noteCount:36,bpm:120,order:30},
  {id:'we-wish-you-merry-christmas',title:'We Wish You a Merry Christmas',artist:'Traditional',difficulty:'beginner',midiFile:'we-wish-you-merry-christmas.mid',trackIndex:0,durationSeconds:28,noteCount:29,bpm:120,order:31},
  {id:'the-first-noel',title:'The First Noel',artist:'Traditional',difficulty:'beginner',midiFile:'the-first-noel.mid',trackIndex:0,durationSeconds:34,noteCount:33,bpm:120,order:32},
  {id:'auld-lang-syne',title:'Auld Lang Syne',artist:'Traditional',difficulty:'beginner',midiFile:'auld-lang-syne.mid',trackIndex:0,durationSeconds:32,noteCount:32,bpm:120,order:33},
  {id:'greensleeves',title:'Greensleeves',artist:'Traditional',difficulty:'beginner',midiFile:'greensleeves.mid',trackIndex:0,durationSeconds:36,noteCount:32,bpm:120,order:34},
  {id:'scarborough-fair',title:'Scarborough Fair',artist:'Traditional',difficulty:'beginner',midiFile:'scarborough-fair.mid',trackIndex:0,durationSeconds:30,noteCount:27,bpm:120,order:35},
  {id:'hes-got-the-whole-world',title:"He's Got the Whole World",artist:'Traditional',difficulty:'beginner',midiFile:'hes-got-the-whole-world.mid',trackIndex:0,durationSeconds:20,noteCount:20,bpm:120,order:36},
  {id:'skip-to-my-lou',title:'Skip to My Lou',artist:'Traditional',difficulty:'beginner',midiFile:'skip-to-my-lou.mid',trackIndex:0,durationSeconds:26,noteCount:28,bpm:120,order:37},
  {id:'down-in-the-valley',title:'Down in the Valley',artist:'Traditional',difficulty:'beginner',midiFile:'down-in-the-valley.mid',trackIndex:0,durationSeconds:28,noteCount:27,bpm:120,order:38},
  {id:'red-river-valley',title:'Red River Valley',artist:'Traditional',difficulty:'beginner',midiFile:'red-river-valley.mid',trackIndex:0,durationSeconds:30,noteCount:27,bpm:120,order:39},
  {id:'my-bonnie',title:'My Bonnie Lies Over the Ocean',artist:'Traditional',difficulty:'beginner',midiFile:'my-bonnie.mid',trackIndex:0,durationSeconds:34,noteCount:33,bpm:120,order:40},
  {id:'good-night-ladies',title:'Good Night Ladies',artist:'Traditional',difficulty:'beginner',midiFile:'good-night-ladies.mid',trackIndex:0,durationSeconds:26,noteCount:24,bpm:120,order:41},
  {id:'this-land-is-your-land',title:'This Land Is Your Land',artist:'Woody Guthrie',difficulty:'beginner',midiFile:'this-land-is-your-land.mid',trackIndex:0,durationSeconds:32,noteCount:36,bpm:120,order:42},
  {id:'michael-row-the-boat',title:'Michael Row the Boat Ashore',artist:'Traditional',difficulty:'beginner',midiFile:'michael-row-the-boat.mid',trackIndex:0,durationSeconds:28,noteCount:24,bpm:120,order:43},
];
writeFileSync(join(__dirname,'songs-beginner-new.json'),JSON.stringify(songs,null,2));
console.log(`\nWrote songs-beginner-new.json (${songs.length} songs)\nDone.`);
