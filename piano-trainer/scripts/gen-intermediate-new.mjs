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

// The Entertainer (Joplin) - key of C, BPM 100
saveBpm('the-entertainer.mid',[
  {note:N.D5,duration:E},{note:N.C5,duration:E},
  {note:N.B4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:E},{note:N.B4,duration:E},
  {note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.E4,duration:Q},
  {note:N.D4,duration:E},{note:N.C4,duration:E},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.C4,duration:H},
  {note:N.D5,duration:E},{note:N.C5,duration:E},
  {note:N.B4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:E},{note:N.B4,duration:E},
  {note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.E4,duration:Q},
  {note:N.D4,duration:E},{note:N.C4,duration:E},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.C4,duration:H},
  {note:N.E4,duration:Q},{note:N.F4,duration:Q},{note:N.Fs4,duration:Q},{note:N.G4,duration:Q},
  {note:N.C5,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:Q},{note:N.G4,duration:Q},{note:N.F4,duration:Q},{note:N.E4,duration:Q},
  {note:N.D4,duration:H},
  {note:N.G4,duration:E},{note:N.Fs4,duration:E},{note:N.F4,duration:Q},{note:N.E4,duration:Q},
  {note:N.Gs4,duration:Q},{note:N.A4,duration:Q},{note:N.C5,duration:Q},
  {note:N.A4,duration:Q},{note:N.C5,duration:Q},{note:N.D5,duration:H},
],100);

// Gymnopédie No. 1 (Satie) — theme, BPM 72
saveBpm('gymnopedie-no-1.mid',[
  {note:N.Fs5,duration:H},{note:N.E5,duration:H},
  {note:N.D5,duration:H},{note:N.A4,duration:H},
  {note:N.B4,duration:H},{note:N.E4,duration:H},
  {note:N.Fs4,duration:W},
  {note:N.Fs5,duration:H},{note:N.E5,duration:H},
  {note:N.D5,duration:H},{note:N.A4,duration:H},
  {note:N.B4,duration:H},{note:N.E4,duration:H},
  {note:N.D4,duration:W},
  {note:N.A4,duration:H},{note:N.G4,duration:H},
  {note:N.Fs4,duration:H},{note:N.E4,duration:H},
  {note:N.D4,duration:H},{note:N.Cs4,duration:H},
  {note:N.B3,duration:W},
],72);

// Clair de Lune — opening theme, BPM 66
saveBpm('clair-de-lune-theme.mid',[
  {note:N.G4,duration:H},{note:N.Fs4,duration:Q},{note:N.G4,duration:Q},
  {note:N.Ds4,duration:H},{note:N.C4,duration:H},
  {note:N.As3,duration:Q},{note:N.C4,duration:Q},{note:N.Ds4,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:W},
  {note:N.As4,duration:H},{note:N.As4,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:H},{note:N.Ds4,duration:H},
  {note:N.C4,duration:Q},{note:N.Ds4,duration:Q},{note:N.F4,duration:Q},{note:N.As4,duration:Q},
  {note:N.G4,duration:W},
],66);

// Arabesque — Burgmüller Op.100 No.2, BPM 132
saveBpm('arabesque-burgmuller.mid',[
  {note:N.E4,duration:E},{note:N.Fs4,duration:E},{note:N.E4,duration:E},{note:N.Fs4,duration:E},
  {note:N.E4,duration:E},{note:N.B4,duration:E},{note:N.D5,duration:E},{note:N.C5,duration:E},
  {note:N.A4,duration:Q},{note:N.E4,duration:E},{note:N.Fs4,duration:E},{note:N.E4,duration:E},{note:N.Fs4,duration:E},
  {note:N.E4,duration:E},{note:N.A4,duration:E},{note:N.C5,duration:E},{note:N.B4,duration:E},
  {note:N.G4,duration:Q},{note:N.E5,duration:E},{note:N.Fs5,duration:E},{note:N.E5,duration:E},{note:N.Fs5,duration:E},
  {note:N.E5,duration:E},{note:N.B4,duration:E},{note:N.D5,duration:E},{note:N.C5,duration:E},
  {note:N.A4,duration:Q},{note:N.E4,duration:E},{note:N.A4,duration:E},{note:N.C5,duration:E},{note:N.B4,duration:E},
  {note:N.A4,duration:H},
  {note:N.E4,duration:E},{note:N.Fs4,duration:E},{note:N.E4,duration:E},{note:N.Fs4,duration:E},
  {note:N.E4,duration:E},{note:N.B4,duration:E},{note:N.D5,duration:E},{note:N.C5,duration:E},
  {note:N.A4,duration:Q},{note:N.E4,duration:E},{note:N.Fs4,duration:E},{note:N.E4,duration:E},{note:N.Fs4,duration:E},
  {note:N.E4,duration:E},{note:N.A4,duration:E},{note:N.C5,duration:E},{note:N.B4,duration:E},
  {note:N.A4,duration:W},
],132);

// Canon in D — Pachelbel melody, BPM 100
saveBpm('canon-in-d-melody.mid',[
  {note:N.Fs5,duration:Q},{note:N.E5,duration:Q},{note:N.D5,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.B4,duration:Q},{note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.D5,duration:Q},{note:N.Cs5,duration:Q},{note:N.B4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:Q},{note:N.Fs4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.B4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.E4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.G4,duration:Q},{note:N.Fs4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:Q},
  {note:N.Cs4,duration:Q},{note:N.B3,duration:Q},{note:N.Cs4,duration:Q},{note:N.D4,duration:Q},
  {note:N.Fs5,duration:E},{note:N.G5,duration:E},{note:N.Fs5,duration:E},{note:N.E5,duration:E},{note:N.D5,duration:Q},{note:N.E5,duration:Q},
  {note:N.Fs5,duration:H},{note:N.D5,duration:H},
  {note:N.E5,duration:E},{note:N.Fs5,duration:E},{note:N.E5,duration:E},{note:N.D5,duration:E},{note:N.Cs5,duration:Q},{note:N.D5,duration:Q},
  {note:N.E5,duration:W},
],100);

// Jesu, Joy of Man's Desiring, BPM 96
saveBpm('jesu-joy.mid',[
  {note:N.G4,duration:E},{note:N.A4,duration:E},{note:N.B4,duration:E},
  {note:N.C5,duration:E},{note:N.B4,duration:E},{note:N.A4,duration:E},
  {note:N.B4,duration:E},{note:N.D5,duration:E},{note:N.C5,duration:E},
  {note:N.B4,duration:E},{note:N.A4,duration:E},{note:N.G4,duration:E},
  {note:N.A4,duration:E},{note:N.B4,duration:E},{note:N.A4,duration:E},
  {note:N.G4,duration:E},{note:N.Fs4,duration:E},{note:N.G4,duration:E},
  {note:N.A4,duration:E},{note:N.G4,duration:E},{note:N.Fs4,duration:E},
  {note:N.E4,duration:Q},{note:N.Fs4,duration:E},{note:N.G4,duration:E},
  {note:N.A4,duration:E},{note:N.B4,duration:E},{note:N.C5,duration:E},
  {note:N.D5,duration:E},{note:N.C5,duration:E},{note:N.B4,duration:E},
  {note:N.C5,duration:E},{note:N.A4,duration:E},{note:N.B4,duration:E},
  {note:N.G4,duration:Q},{note:N.A4,duration:E},{note:N.G4,duration:E},
  {note:N.Fs4,duration:E},{note:N.E4,duration:E},{note:N.Fs4,duration:E},
  {note:N.G4,duration:E},{note:N.A4,duration:E},{note:N.B4,duration:E},
  {note:N.G4,duration:Q},{note:N.D4,duration:H},
],96);

// Air on the G String (Bach), BPM 60
saveBpm('air-on-g-string.mid',[
  {note:N.D5,duration:Q},{note:N.C5,duration:H},{note:N.B4,duration:Q},
  {note:N.As4,duration:H},{note:N.A4,duration:H},
  {note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.C5,duration:Q},
  {note:N.D5,duration:W},
  {note:N.D5,duration:Q},{note:N.C5,duration:H},{note:N.B4,duration:Q},
  {note:N.As4,duration:H},{note:N.A4,duration:H},
  {note:N.G4,duration:H},{note:N.Fs4,duration:H},
  {note:N.G4,duration:W},
  {note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.Fs4,duration:Q},{note:N.E4,duration:Q},
  {note:N.Fs4,duration:H},{note:N.D4,duration:H},
  {note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.D5,duration:W},
],60);

// Ave Maria (Schubert), BPM 60
saveBpm('ave-maria-schubert.mid',[
  {note:N.A4,duration:H},{note:N.B4,duration:Q},{note:N.A4,duration:Q},
  {note:N.C5,duration:H},{note:N.B4,duration:H},
  {note:N.E4,duration:H},{note:N.Fs4,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.A4,duration:W},
  {note:N.Cs5,duration:H},{note:N.D5,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.E5,duration:H},{note:N.D5,duration:H},
  {note:N.Fs4,duration:H},{note:N.Gs4,duration:Q},{note:N.A4,duration:Q},
  {note:N.B4,duration:W},
  {note:N.Gs4,duration:H},{note:N.A4,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.Fs4,duration:H},{note:N.E4,duration:H},
  {note:N.D4,duration:H},{note:N.E4,duration:H},
  {note:N.A3,duration:W},
],60);

// Barcarolle (Offenbach), BPM 80
saveBpm('barcarolle-offenbach.mid',[
  {note:N.As4,duration:Q},{note:N.G4,duration:H},
  {note:N.G4,duration:Q},{note:N.F4,duration:H},
  {note:N.F4,duration:Q},{note:N.D4,duration:H},
  {note:N.D4,duration:Q},{note:N.C4,duration:H},
  {note:N.As3,duration:Q},{note:N.C4,duration:Q},{note:N.D4,duration:Q},
  {note:N.F4,duration:Q},{note:N.E4,duration:H},
  {note:N.D4,duration:Q},{note:N.C4,duration:H},
  {note:N.As3,duration:W},
  {note:N.As4,duration:Q},{note:N.G4,duration:H},
  {note:N.G4,duration:Q},{note:N.F4,duration:H},
  {note:N.F4,duration:Q},{note:N.D4,duration:H},
  {note:N.D4,duration:Q},{note:N.C4,duration:H},
  {note:N.F4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.As4,duration:Q},{note:N.A4,duration:H},
  {note:N.G4,duration:Q},{note:N.F4,duration:H},
  {note:N.F4,duration:W},
],80);

// The Swan (Saint-Saëns), BPM 66
saveBpm('the-swan-saint-saens.mid',[
  {note:N.E5,duration:H},{note:N.D5,duration:Q},{note:N.E5,duration:Q},
  {note:N.Cs5,duration:W},
  {note:N.A4,duration:H},{note:N.B4,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.D5,duration:W},
  {note:N.B4,duration:H},{note:N.Cs5,duration:Q},{note:N.D5,duration:Q},
  {note:N.E5,duration:H},{note:N.Cs5,duration:H},
  {note:N.A4,duration:H},{note:N.B4,duration:H},
  {note:N.A4,duration:W},
  {note:N.Fs4,duration:H},{note:N.Gs4,duration:Q},{note:N.A4,duration:Q},
  {note:N.B4,duration:H},{note:N.Cs5,duration:H},
  {note:N.D5,duration:H},{note:N.Cs5,duration:Q},{note:N.B4,duration:Q},
  {note:N.A4,duration:W},
],66);

// Waltz in A minor (Chopin), BPM 132
saveBpm('waltz-a-minor-chopin.mid',[
  {note:N.E5,duration:Q},{note:N.D5,duration:Q},{note:N.C5,duration:Q},
  {note:N.B4,duration:Q},{note:N.A4,duration:H},
  {note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.C5,duration:Q},
  {note:N.D5,duration:Q},{note:N.E5,duration:H},
  {note:N.E5,duration:Q},{note:N.F5,duration:Q},{note:N.E5,duration:Q},
  {note:N.D5,duration:Q},{note:N.C5,duration:H},
  {note:N.C5,duration:Q},{note:N.B4,duration:Q},{note:N.C5,duration:Q},
  {note:N.A4,duration:H},{note:N.A4,duration:Q},
  {note:N.E5,duration:Q},{note:N.D5,duration:Q},{note:N.C5,duration:Q},
  {note:N.B4,duration:Q},{note:N.A4,duration:H},
  {note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.F4,duration:Q},
  {note:N.E4,duration:Q},{note:N.A4,duration:H},
],132);

// Prelude Op. 28 No. 4 (Chopin) — melody, BPM 60
saveBpm('prelude-op28-no4.mid',[
  {note:N.B4,duration:H},{note:N.As4,duration:H},
  {note:N.A4,duration:H},{note:N.Gs4,duration:H},
  {note:N.G4,duration:W},
  {note:N.Fs4,duration:H},{note:N.F4,duration:H},
  {note:N.E4,duration:H},{note:N.Ds4,duration:H},
  {note:N.D4,duration:W},
  {note:N.Cs4,duration:H},{note:N.B3,duration:H},
  {note:N.C4,duration:W},
  {note:N.B3,duration:H},{note:N.As3,duration:H},
  {note:N.A3,duration:H},{note:N.Gs3,duration:H},
  {note:N.G3,duration:W},
],60);

// Sonatina Op. 36 No. 1 (Clementi), BPM 120
saveBpm('sonatina-clementi.mid',[
  {note:N.C4,duration:Q},{note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.E4,duration:Q},
  {note:N.F4,duration:Q},{note:N.D4,duration:Q},{note:N.G4,duration:Q},{note:N.D4,duration:Q},
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.C5,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:Q},{note:N.F4,duration:Q},{note:N.D4,duration:Q},{note:N.F4,duration:Q},
  {note:N.G4,duration:Q},{note:N.E4,duration:Q},{note:N.C4,duration:Q},{note:N.E4,duration:Q},
  {note:N.D4,duration:Q},{note:N.B3,duration:Q},{note:N.G3,duration:Q},{note:N.B3,duration:Q},
  {note:N.C4,duration:H},{note:N.G3,duration:H},
  {note:N.C4,duration:W},
  {note:N.G5,duration:Q},{note:N.F5,duration:Q},{note:N.E5,duration:Q},{note:N.D5,duration:Q},
  {note:N.C5,duration:H},{note:N.G4,duration:H},
  {note:N.E5,duration:Q},{note:N.D5,duration:Q},{note:N.C5,duration:Q},{note:N.B4,duration:Q},
  {note:N.C5,duration:W},
],120);

// Country Dance (Beethoven), BPM 120
saveBpm('country-dance-beethoven.mid',[
  {note:N.C4,duration:E},{note:N.D4,duration:E},{note:N.E4,duration:Q},{note:N.F4,duration:Q},
  {note:N.G4,duration:H},{note:N.G4,duration:Q},
  {note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:Q},{note:N.E4,duration:H},
  {note:N.C4,duration:E},{note:N.D4,duration:E},{note:N.E4,duration:Q},{note:N.F4,duration:Q},
  {note:N.G4,duration:H},{note:N.G4,duration:Q},
  {note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.F4,duration:Q},
  {note:N.E4,duration:H},{note:N.C4,duration:Q},
  {note:N.F4,duration:E},{note:N.G4,duration:E},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.G4,duration:H},{note:N.G4,duration:Q},
  {note:N.C5,duration:Q},{note:N.B4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:W},
],120);

// Romance in F (Beethoven), BPM 80
saveBpm('romance-beethoven.mid',[
  {note:N.A4,duration:H},{note:N.C5,duration:Q},{note:N.A4,duration:Q},
  {note:N.F5,duration:H},{note:N.E5,duration:Q},{note:N.D5,duration:Q},
  {note:N.C5,duration:H},{note:N.A4,duration:H},
  {note:N.G4,duration:H},{note:N.F4,duration:H},
  {note:N.F4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.Bf4,duration:Q},
  {note:N.C5,duration:H},{note:N.A4,duration:H},
  {note:N.Bf4,duration:H},{note:N.G4,duration:H},
  {note:N.F4,duration:W},
  {note:N.A4,duration:H},{note:N.C5,duration:Q},{note:N.A4,duration:Q},
  {note:N.D5,duration:H},{note:N.C5,duration:Q},{note:N.Bf4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:H},
  {note:N.F4,duration:W},
],80);

// German Dance (Schubert), BPM 120
saveBpm('german-dance-schubert.mid',[
  {note:N.D4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},
  {note:N.G4,duration:Q},{note:N.Fs4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.G4,duration:H},{note:N.D4,duration:Q},
  {note:N.D4,duration:Q},{note:N.A4,duration:Q},{note:N.A4,duration:Q},
  {note:N.A4,duration:Q},{note:N.Gs4,duration:Q},{note:N.A4,duration:Q},
  {note:N.B4,duration:Q},{note:N.A4,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.A4,duration:H},{note:N.D4,duration:Q},
  {note:N.D4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},
  {note:N.Fs4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.B4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.G4,duration:W},
],120);

// Sweet Dreams (Schumann), BPM 72
saveBpm('sweet-dreams-schumann.mid',[
  {note:N.E4,duration:Q},{note:N.G4,duration:H},
  {note:N.G4,duration:Q},{note:N.Fs4,duration:H},
  {note:N.Fs4,duration:Q},{note:N.E4,duration:H},
  {note:N.E4,duration:Q},{note:N.D4,duration:H},
  {note:N.D4,duration:Q},{note:N.C4,duration:H},
  {note:N.C4,duration:Q},{note:N.E4,duration:H},
  {note:N.G4,duration:Q},{note:N.G4,duration:H},
  {note:N.G4,duration:W},
  {note:N.A4,duration:Q},{note:N.G4,duration:H},
  {note:N.Fs4,duration:Q},{note:N.E4,duration:H},
  {note:N.D4,duration:Q},{note:N.E4,duration:H},
  {note:N.Fs4,duration:Q},{note:N.G4,duration:H},
  {note:N.E4,duration:Q},{note:N.D4,duration:H},
  {note:N.C4,duration:W},
],72);

// The Wild Horseman (Schumann), BPM 120
saveBpm('wild-horseman-schumann.mid',[
  {note:N.A4,duration:E},{note:N.A4,duration:Q},{note:N.A4,duration:E},{note:N.A4,duration:Q},
  {note:N.A4,duration:E},{note:N.C5,duration:Q},{note:N.A4,duration:E},{note:N.C5,duration:Q},
  {note:N.A4,duration:H},{note:N.A4,duration:H},
  {note:N.G4,duration:E},{note:N.G4,duration:Q},{note:N.G4,duration:E},{note:N.G4,duration:Q},
  {note:N.G4,duration:E},{note:N.B4,duration:Q},{note:N.G4,duration:E},{note:N.B4,duration:Q},
  {note:N.G4,duration:H},{note:N.G4,duration:H},
  {note:N.A4,duration:E},{note:N.A4,duration:Q},{note:N.A4,duration:E},{note:N.A4,duration:Q},
  {note:N.A4,duration:E},{note:N.C5,duration:Q},{note:N.A4,duration:E},{note:N.C5,duration:Q},
  {note:N.B4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.A4,duration:W},
],120);

// Spinning Song (Ellmenreich), BPM 132
saveBpm('spinning-song.mid',[
  {note:N.A4,duration:E},{note:N.B4,duration:E},{note:N.Cs5,duration:E},{note:N.D5,duration:E},
  {note:N.E5,duration:Q},{note:N.E5,duration:Q},
  {note:N.D5,duration:E},{note:N.Cs5,duration:E},{note:N.D5,duration:E},{note:N.E5,duration:E},
  {note:N.A4,duration:H},
  {note:N.A4,duration:E},{note:N.B4,duration:E},{note:N.Cs5,duration:E},{note:N.D5,duration:E},
  {note:N.E5,duration:Q},{note:N.E5,duration:Q},
  {note:N.D5,duration:E},{note:N.Cs5,duration:E},{note:N.B4,duration:E},{note:N.A4,duration:E},
  {note:N.A4,duration:H},
  {note:N.E5,duration:E},{note:N.Fs5,duration:E},{note:N.E5,duration:E},{note:N.D5,duration:E},
  {note:N.Cs5,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.B4,duration:E},{note:N.Cs5,duration:E},{note:N.B4,duration:E},{note:N.A4,duration:E},
  {note:N.A4,duration:H},
  {note:N.A4,duration:E},{note:N.B4,duration:E},{note:N.Cs5,duration:E},{note:N.D5,duration:E},
  {note:N.E5,duration:Q},{note:N.E5,duration:Q},
  {note:N.D5,duration:E},{note:N.Cs5,duration:E},{note:N.B4,duration:E},{note:N.A4,duration:E},
  {note:N.A4,duration:W},
],132);

// Sonatina in G (Beethoven), BPM 120
saveBpm('sonatina-g-beethoven.mid',[
  {note:N.G4,duration:Q},{note:N.C5,duration:Q},{note:N.B4,duration:Q},{note:N.C5,duration:Q},
  {note:N.D5,duration:H},{note:N.G4,duration:H},
  {note:N.E5,duration:Q},{note:N.D5,duration:Q},{note:N.C5,duration:Q},{note:N.B4,duration:Q},
  {note:N.C5,duration:W},
  {note:N.G4,duration:Q},{note:N.C5,duration:Q},{note:N.B4,duration:Q},{note:N.C5,duration:Q},
  {note:N.D5,duration:H},{note:N.G4,duration:H},
  {note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.C5,duration:Q},{note:N.D5,duration:Q},
  {note:N.G4,duration:W},
  {note:N.D5,duration:E},{note:N.E5,duration:E},{note:N.D5,duration:E},{note:N.C5,duration:E},{note:N.B4,duration:Q},{note:N.C5,duration:Q},
  {note:N.D5,duration:H},{note:N.B4,duration:H},
  {note:N.C5,duration:E},{note:N.D5,duration:E},{note:N.C5,duration:E},{note:N.B4,duration:E},{note:N.A4,duration:Q},{note:N.B4,duration:Q},
  {note:N.C5,duration:W},
],120);

// Hark the Herald Angels Sing, BPM 100
saveBpm('hark-herald-angels.mid',[
  {note:N.G4,duration:H},{note:N.G4,duration:Q},{note:N.G4,duration:Q},
  {note:N.Fs4,duration:H},{note:N.E4,duration:H},
  {note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.Fs4,duration:Q},{note:N.G4,duration:Q},
  {note:N.G4,duration:H},{note:N.D4,duration:H},
  {note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.D5,duration:H},
  {note:N.D5,duration:Q},{note:N.C5,duration:Q},{note:N.B4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:W},
  {note:N.B4,duration:Q},{note:N.B4,duration:Q},{note:N.A4,duration:H},
  {note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:H},
  {note:N.D5,duration:Q},{note:N.D5,duration:Q},{note:N.C5,duration:H},
  {note:N.B4,duration:H},{note:N.G4,duration:H},
],100);

// O Holy Night (simplified), BPM 66
saveBpm('o-holy-night.mid',[
  {note:N.C4,duration:Q},{note:N.E4,duration:H},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:Q},{note:N.E4,duration:Q},
  {note:N.F4,duration:W},
  {note:N.D4,duration:W},
  {note:N.C4,duration:Q},{note:N.E4,duration:H},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.C5,duration:W},
  {note:N.B4,duration:H},{note:N.G4,duration:H},
  {note:N.G4,duration:Q},{note:N.E4,duration:H},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:Q},{note:N.F4,duration:Q},
  {note:N.E4,duration:W},
],66);

// What Child Is This, BPM 90
saveBpm('what-child-is-this.mid',[
  {note:N.E4,duration:Q},
  {note:N.G4,duration:H},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.Fs4,duration:H},{note:N.E4,duration:Q},{note:N.D4,duration:Q},
  {note:N.E4,duration:H},{note:N.D4,duration:Q},{note:N.C4,duration:Q},
  {note:N.B3,duration:W},
  {note:N.D4,duration:Q},{note:N.F4,duration:H},{note:N.G4,duration:Q},
  {note:N.Fs4,duration:H},{note:N.E4,duration:Q},{note:N.D4,duration:Q},
  {note:N.E4,duration:H},{note:N.G4,duration:Q},{note:N.B4,duration:Q},
  {note:N.G4,duration:W},
  {note:N.B4,duration:H},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.Fs4,duration:H},{note:N.E4,duration:H},
  {note:N.D4,duration:Q},{note:N.F4,duration:Q},{note:N.A4,duration:Q},{note:N.C5,duration:Q},
  {note:N.B4,duration:W},
],90);

// We Three Kings, BPM 90
saveBpm('we-three-kings.mid',[
  {note:N.B4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:H},
  {note:N.E4,duration:Q},{note:N.Fs4,duration:Q},{note:N.G4,duration:H},
  {note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.B4,duration:H},
  {note:N.B4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:H},
  {note:N.D5,duration:Q},{note:N.D5,duration:Q},{note:N.D5,duration:H},
  {note:N.E5,duration:Q},{note:N.D5,duration:Q},{note:N.C5,duration:H},
  {note:N.B4,duration:Q},{note:N.C5,duration:Q},{note:N.B4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:W},
],90);

// Good King Wenceslas, BPM 100
saveBpm('good-king-wenceslas.mid',[
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.E4,duration:H},
  {note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.Fs4,duration:Q},{note:N.G4,duration:Q},{note:N.D4,duration:H},
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.E4,duration:H},
  {note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.Fs4,duration:Q},{note:N.D4,duration:Q},
  {note:N.G4,duration:W},
],100);

// God Rest Ye Merry Gentlemen, BPM 100
saveBpm('god-rest-ye-merry.mid',[
  {note:N.D4,duration:Q},{note:N.D4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:Q},{note:N.E4,duration:Q},{note:N.F4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:Q},{note:N.D4,duration:H},{note:N.C4,duration:Q},
  {note:N.B3,duration:Q},{note:N.C4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},
  {note:N.F4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:H},
  {note:N.G4,duration:Q},{note:N.F4,duration:Q},{note:N.E4,duration:Q},{note:N.D4,duration:Q},
  {note:N.D4,duration:W},
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.B4,duration:H},
  {note:N.C5,duration:Q},{note:N.B4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.D4,duration:W},
],100);

// Angels We Have Heard on High, BPM 100
saveBpm('angels-we-have-heard.mid',[
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:Q},{note:N.E4,duration:H},{note:N.E4,duration:Q},
  {note:N.E4,duration:Q},{note:N.F4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:W},
  {note:N.G4,duration:E},{note:N.A4,duration:E},{note:N.G4,duration:E},{note:N.F4,duration:E},
  {note:N.E4,duration:E},{note:N.F4,duration:E},{note:N.G4,duration:E},{note:N.A4,duration:E},
  {note:N.G4,duration:H},{note:N.G4,duration:Q},{note:N.G4,duration:Q},
  {note:N.C5,duration:Q},{note:N.D5,duration:Q},{note:N.E5,duration:Q},{note:N.D5,duration:Q},
  {note:N.C5,duration:W},
],100);

// O Come All Ye Faithful, BPM 100
saveBpm('o-come-all-ye-faithful.mid',[
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.D4,duration:Q},
  {note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.B4,duration:H},
  {note:N.B4,duration:Q},{note:N.C5,duration:Q},{note:N.B4,duration:Q},
  {note:N.A4,duration:H},{note:N.D5,duration:Q},
  {note:N.G4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.B4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:H},
  {note:N.D5,duration:Q},{note:N.E5,duration:Q},{note:N.D5,duration:Q},{note:N.C5,duration:Q},
  {note:N.B4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:H},
  {note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.C5,duration:Q},{note:N.D5,duration:Q},
  {note:N.G4,duration:W},
],100);

// Away in a Manger, BPM 80
saveBpm('away-in-a-manger.mid',[
  {note:N.E4,duration:Q},
  {note:N.F4,duration:H},{note:N.F4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:H},{note:N.F4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.A4,duration:Q},{note:N.C4,duration:Q},
  {note:N.F4,duration:H},{note:N.E4,duration:Q},{note:N.D4,duration:Q},
  {note:N.C4,duration:Q},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:H},{note:N.C4,duration:Q},
  {note:N.F4,duration:H},{note:N.F4,duration:Q},{note:N.A4,duration:Q},
  {note:N.Bf4,duration:H},{note:N.A4,duration:Q},{note:N.Bf4,duration:Q},
  {note:N.C5,duration:H},{note:N.C5,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:W},
],80);

// O Little Town of Bethlehem, BPM 80
saveBpm('o-little-town-bethlehem.mid',[
  {note:N.G4,duration:Q},
  {note:N.C4,duration:H},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.Gs4,duration:H},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:H},{note:N.E4,duration:Q},{note:N.C4,duration:Q},
  {note:N.D4,duration:W},
  {note:N.F4,duration:Q},{note:N.F4,duration:H},{note:N.E4,duration:Q},
  {note:N.G4,duration:H},{note:N.F4,duration:Q},{note:N.E4,duration:Q},
  {note:N.D4,duration:H},{note:N.C4,duration:Q},{note:N.E4,duration:Q},
  {note:N.C4,duration:W},
  {note:N.G4,duration:Q},{note:N.C4,duration:H},{note:N.E4,duration:Q},
  {note:N.G4,duration:Q},{note:N.A4,duration:Q},{note:N.C5,duration:H},
  {note:N.Bf4,duration:H},{note:N.A4,duration:Q},{note:N.Af4,duration:Q},
  {note:N.G4,duration:W},
],80);

// Write metadata
const songs = [
  {id:'the-entertainer',title:'The Entertainer',artist:'Scott Joplin',difficulty:'intermediate',midiFile:'the-entertainer.mid',trackIndex:0,durationSeconds:35,noteCount:48,bpm:100,order:44},
  {id:'gymnopedie-no-1',title:'Gymnopédie No. 1',artist:'Erik Satie',difficulty:'intermediate',midiFile:'gymnopedie-no-1.mid',trackIndex:0,durationSeconds:55,noteCount:24,bpm:72,order:45},
  {id:'clair-de-lune-theme',title:'Clair de Lune (Theme)',artist:'Claude Debussy',difficulty:'intermediate',midiFile:'clair-de-lune-theme.mid',trackIndex:0,durationSeconds:48,noteCount:20,bpm:66,order:46},
  {id:'arabesque-burgmuller',title:'Arabesque Op.100 No.2',artist:'Friedrich Burgmüller',difficulty:'intermediate',midiFile:'arabesque-burgmuller.mid',trackIndex:0,durationSeconds:30,noteCount:50,bpm:132,order:47},
  {id:'canon-in-d-melody',title:'Canon in D',artist:'Johann Pachelbel',difficulty:'intermediate',midiFile:'canon-in-d-melody.mid',trackIndex:0,durationSeconds:36,noteCount:44,bpm:100,order:48},
  {id:'jesu-joy',title:"Jesu, Joy of Man's Desiring",artist:'J.S. Bach',difficulty:'intermediate',midiFile:'jesu-joy.mid',trackIndex:0,durationSeconds:28,noteCount:45,bpm:96,order:49},
  {id:'air-on-g-string',title:'Air on the G String',artist:'J.S. Bach',difficulty:'intermediate',midiFile:'air-on-g-string.mid',trackIndex:0,durationSeconds:48,noteCount:32,bpm:60,order:50},
  {id:'ave-maria-schubert',title:'Ave Maria',artist:'Franz Schubert',difficulty:'intermediate',midiFile:'ave-maria-schubert.mid',trackIndex:0,durationSeconds:48,noteCount:28,bpm:60,order:51},
  {id:'barcarolle-offenbach',title:'Barcarolle',artist:'Jacques Offenbach',difficulty:'intermediate',midiFile:'barcarolle-offenbach.mid',trackIndex:0,durationSeconds:42,noteCount:34,bpm:80,order:52},
  {id:'the-swan-saint-saens',title:'The Swan',artist:'Camille Saint-Saëns',difficulty:'intermediate',midiFile:'the-swan-saint-saens.mid',trackIndex:0,durationSeconds:48,noteCount:28,bpm:66,order:53},
  {id:'waltz-a-minor-chopin',title:'Waltz in A minor',artist:'Frédéric Chopin',difficulty:'intermediate',midiFile:'waltz-a-minor-chopin.mid',trackIndex:0,durationSeconds:28,noteCount:36,bpm:132,order:54},
  {id:'prelude-op28-no4',title:'Prelude Op.28 No.4',artist:'Frédéric Chopin',difficulty:'intermediate',midiFile:'prelude-op28-no4.mid',trackIndex:0,durationSeconds:48,noteCount:20,bpm:60,order:55},
  {id:'sonatina-clementi',title:'Sonatina Op.36 No.1',artist:'Muzio Clementi',difficulty:'intermediate',midiFile:'sonatina-clementi.mid',trackIndex:0,durationSeconds:28,noteCount:36,bpm:120,order:56},
  {id:'country-dance-beethoven',title:'Country Dance',artist:'Ludwig van Beethoven',difficulty:'intermediate',midiFile:'country-dance-beethoven.mid',trackIndex:0,durationSeconds:26,noteCount:32,bpm:120,order:57},
  {id:'romance-beethoven',title:'Romance in F',artist:'Ludwig van Beethoven',difficulty:'intermediate',midiFile:'romance-beethoven.mid',trackIndex:0,durationSeconds:38,noteCount:32,bpm:80,order:58},
  {id:'german-dance-schubert',title:'German Dance',artist:'Franz Schubert',difficulty:'intermediate',midiFile:'german-dance-schubert.mid',trackIndex:0,durationSeconds:24,noteCount:36,bpm:120,order:59},
  {id:'sweet-dreams-schumann',title:'Sweet Dreams',artist:'Robert Schumann',difficulty:'intermediate',midiFile:'sweet-dreams-schumann.mid',trackIndex:0,durationSeconds:42,noteCount:26,bpm:72,order:60},
  {id:'wild-horseman-schumann',title:'The Wild Horseman',artist:'Robert Schumann',difficulty:'intermediate',midiFile:'wild-horseman-schumann.mid',trackIndex:0,durationSeconds:26,noteCount:36,bpm:120,order:61},
  {id:'spinning-song',title:'Spinning Song',artist:'Albert Ellmenreich',difficulty:'intermediate',midiFile:'spinning-song.mid',trackIndex:0,durationSeconds:28,noteCount:48,bpm:132,order:62},
  {id:'sonatina-g-beethoven',title:'Sonatina in G',artist:'Ludwig van Beethoven',difficulty:'intermediate',midiFile:'sonatina-g-beethoven.mid',trackIndex:0,durationSeconds:28,noteCount:40,bpm:120,order:63},
  {id:'hark-herald-angels',title:'Hark the Herald Angels Sing',artist:'Mendelssohn / Wesley',difficulty:'intermediate',midiFile:'hark-herald-angels.mid',trackIndex:0,durationSeconds:30,noteCount:36,bpm:100,order:64},
  {id:'o-holy-night',title:'O Holy Night',artist:'Adolphe Adam',difficulty:'intermediate',midiFile:'o-holy-night.mid',trackIndex:0,durationSeconds:46,noteCount:28,bpm:66,order:65},
  {id:'what-child-is-this',title:'What Child Is This',artist:'Traditional',difficulty:'intermediate',midiFile:'what-child-is-this.mid',trackIndex:0,durationSeconds:34,noteCount:32,bpm:90,order:66},
  {id:'we-three-kings',title:'We Three Kings',artist:'John Henry Hopkins Jr.',difficulty:'intermediate',midiFile:'we-three-kings.mid',trackIndex:0,durationSeconds:28,noteCount:28,bpm:90,order:67},
  {id:'good-king-wenceslas',title:'Good King Wenceslas',artist:'Traditional',difficulty:'intermediate',midiFile:'good-king-wenceslas.mid',trackIndex:0,durationSeconds:26,noteCount:28,bpm:100,order:68},
  {id:'god-rest-ye-merry',title:'God Rest Ye Merry Gentlemen',artist:'Traditional',difficulty:'intermediate',midiFile:'god-rest-ye-merry.mid',trackIndex:0,durationSeconds:30,noteCount:36,bpm:100,order:69},
  {id:'angels-we-have-heard',title:'Angels We Have Heard on High',artist:'Traditional',difficulty:'intermediate',midiFile:'angels-we-have-heard.mid',trackIndex:0,durationSeconds:26,noteCount:32,bpm:100,order:70},
  {id:'o-come-all-ye-faithful',title:'O Come All Ye Faithful',artist:'John Francis Wade',difficulty:'intermediate',midiFile:'o-come-all-ye-faithful.mid',trackIndex:0,durationSeconds:30,noteCount:36,bpm:100,order:71},
  {id:'away-in-a-manger',title:'Away in a Manger',artist:'Traditional',difficulty:'intermediate',midiFile:'away-in-a-manger.mid',trackIndex:0,durationSeconds:34,noteCount:32,bpm:80,order:72},
  {id:'o-little-town-bethlehem',title:'O Little Town of Bethlehem',artist:'Traditional',difficulty:'intermediate',midiFile:'o-little-town-bethlehem.mid',trackIndex:0,durationSeconds:38,noteCount:32,bpm:80,order:73},
];
writeFileSync(join(__dirname,'songs-intermediate-new.json'),JSON.stringify(songs,null,2));
console.log(`\nWrote songs-intermediate-new.json (${songs.length} songs)\nDone.`);
