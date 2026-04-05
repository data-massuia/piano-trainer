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

// Bach Prelude in C Major WTC I — arpeggiated melody, BPM 72
saveBpm('bach-prelude-c-major.mid',[
  {note:N.E4,duration:E},{note:N.G4,duration:E},{note:N.C5,duration:E},{note:N.E5,duration:E},
  {note:N.G5,duration:H},
  {note:N.D4,duration:E},{note:N.G4,duration:E},{note:N.B4,duration:E},{note:N.D5,duration:E},
  {note:N.G5,duration:H},
  {note:N.E4,duration:E},{note:N.G4,duration:E},{note:N.C5,duration:E},{note:N.E5,duration:E},
  {note:N.G5,duration:H},
  {note:N.E4,duration:E},{note:N.G4,duration:E},{note:N.Cs5,duration:E},{note:N.E5,duration:E},
  {note:N.A5,duration:H},
  {note:N.D4,duration:E},{note:N.F4,duration:E},{note:N.A4,duration:E},{note:N.D5,duration:E},
  {note:N.F5,duration:H},
  {note:N.C4,duration:E},{note:N.E4,duration:E},{note:N.G4,duration:E},{note:N.C5,duration:E},
  {note:N.E5,duration:H},
  {note:N.C4,duration:E},{note:N.F4,duration:E},{note:N.A4,duration:E},{note:N.C5,duration:E},
  {note:N.F5,duration:H},
  {note:N.B3,duration:E},{note:N.D4,duration:E},{note:N.G4,duration:E},{note:N.B4,duration:E},
  {note:N.D5,duration:H},
  {note:N.C4,duration:E},{note:N.E4,duration:E},{note:N.G4,duration:E},{note:N.C5,duration:E},
  {note:N.E5,duration:H},
  {note:N.C3,duration:E},{note:N.G3,duration:E},{note:N.C4,duration:E},{note:N.E4,duration:E},
  {note:N.G4,duration:H},
],72);

// Bach Invention No.1 in C — subject melody
saveBpm('bach-invention-no1.mid',[
  {note:N.C4,duration:E},{note:N.D4,duration:E},{note:N.E4,duration:E},{note:N.F4,duration:E},
  {note:N.G4,duration:E},{note:N.A4,duration:E},{note:N.G4,duration:Q},
  {note:N.F4,duration:E},{note:N.E4,duration:E},{note:N.D4,duration:E},{note:N.G4,duration:E},
  {note:N.F4,duration:E},{note:N.E4,duration:E},{note:N.D4,duration:Q},
  {note:N.E4,duration:E},{note:N.F4,duration:E},{note:N.G4,duration:E},{note:N.E4,duration:E},
  {note:N.F4,duration:E},{note:N.G4,duration:E},{note:N.A4,duration:Q},
  {note:N.B3,duration:E},{note:N.C4,duration:E},{note:N.D4,duration:E},{note:N.E4,duration:E},
  {note:N.F4,duration:E},{note:N.G4,duration:E},{note:N.E4,duration:Q},
  {note:N.C5,duration:E},{note:N.D5,duration:E},{note:N.E5,duration:E},{note:N.F5,duration:E},
  {note:N.G5,duration:E},{note:N.A5,duration:E},{note:N.G5,duration:Q},
  {note:N.F5,duration:E},{note:N.E5,duration:E},{note:N.D5,duration:E},{note:N.G5,duration:E},
  {note:N.F5,duration:E},{note:N.E5,duration:E},{note:N.D5,duration:Q},
  {note:N.E5,duration:E},{note:N.D5,duration:E},{note:N.C5,duration:E},{note:N.B4,duration:E},
  {note:N.C5,duration:H},
],100);

// Eine Kleine Nachtmusik — first theme
saveBpm('eine-kleine-nachtmusik.mid',[
  {note:N.G4,duration:E},{note:N.G4,duration:E},{note:N.G4,duration:E},{note:N.D4,duration:Q},
  {note:N.G4,duration:E},{note:N.G4,duration:E},{note:N.G4,duration:E},{note:N.D4,duration:Q},
  {note:N.G4,duration:Q},{note:N.B4,duration:Q},{note:N.D5,duration:Q},{note:N.G5,duration:Q},
  {note:N.Fs5,duration:H},{note:N.G5,duration:H},
  {note:N.D5,duration:E},{note:N.C5,duration:E},{note:N.B4,duration:E},{note:N.A4,duration:E},
  {note:N.G4,duration:E},{note:N.Fs4,duration:E},{note:N.E4,duration:E},{note:N.D4,duration:E},
  {note:N.A4,duration:Q},{note:N.A4,duration:Q},{note:N.A4,duration:Q},{note:N.A4,duration:Q},
  {note:N.G4,duration:W},
  {note:N.G5,duration:E},{note:N.G5,duration:E},{note:N.G5,duration:E},{note:N.D5,duration:Q},
  {note:N.G5,duration:E},{note:N.G5,duration:E},{note:N.G5,duration:E},{note:N.D5,duration:Q},
  {note:N.G5,duration:Q},{note:N.Fs5,duration:Q},{note:N.E5,duration:Q},{note:N.D5,duration:Q},
  {note:N.G4,duration:W},
],132);

// Sonata K.331 Theme (Mozart Variations), BPM 100
saveBpm('sonata-k331-theme.mid',[
  {note:N.A4,duration:Q},{note:N.E4,duration:E},{note:N.A4,duration:E},{note:N.B4,duration:Q},
  {note:N.E4,duration:E},{note:N.B4,duration:E},{note:N.C5,duration:Q},
  {note:N.A4,duration:Q},{note:N.E4,duration:E},{note:N.A4,duration:E},{note:N.B4,duration:Q},
  {note:N.E4,duration:H},
  {note:N.E5,duration:Q},{note:N.D5,duration:E},{note:N.C5,duration:E},{note:N.B4,duration:Q},
  {note:N.A4,duration:E},{note:N.B4,duration:E},{note:N.C5,duration:Q},
  {note:N.A4,duration:Q},{note:N.E4,duration:E},{note:N.A4,duration:E},{note:N.Gs4,duration:Q},
  {note:N.A4,duration:H},
  {note:N.C5,duration:Q},{note:N.B4,duration:E},{note:N.A4,duration:E},{note:N.G4,duration:Q},
  {note:N.Fs4,duration:Q},{note:N.E4,duration:H},
  {note:N.D5,duration:Q},{note:N.C5,duration:E},{note:N.B4,duration:E},{note:N.A4,duration:Q},
  {note:N.E4,duration:H},
  {note:N.E5,duration:Q},{note:N.D5,duration:E},{note:N.C5,duration:E},{note:N.B4,duration:Q},
  {note:N.A4,duration:Q},{note:N.Gs4,duration:Q},{note:N.A4,duration:H},
],100);

// Symphony No. 40 Theme (Mozart), G minor
saveBpm('symphony-no40-theme.mid',[
  {note:N.Ds5,duration:E},{note:N.D5,duration:Q},{note:N.C5,duration:H},
  {note:N.Ds5,duration:E},{note:N.D5,duration:Q},{note:N.C5,duration:H},
  {note:N.G4,duration:E},{note:N.G4,duration:E},{note:N.G4,duration:E},{note:N.G4,duration:E},
  {note:N.D4,duration:H},{note:N.D4,duration:H},
  {note:N.Fs4,duration:E},{note:N.G4,duration:Q},{note:N.A4,duration:H},
  {note:N.Fs4,duration:E},{note:N.G4,duration:Q},{note:N.A4,duration:H},
  {note:N.Bf4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.G4,duration:W},
],132);

// Pathétique 2nd Movement (Beethoven), BPM 54
saveBpm('pathetique-adagio.mid',[
  {note:N.As4,duration:Q},{note:N.G4,duration:H},{note:N.F4,duration:Q},
  {note:N.As4,duration:Q},{note:N.G4,duration:H},{note:N.F4,duration:Q},
  {note:N.As4,duration:Q},{note:N.C5,duration:Q},{note:N.Ds5,duration:Q},{note:N.C5,duration:Q},
  {note:N.As4,duration:W},
  {note:N.D5,duration:Q},{note:N.C5,duration:H},{note:N.As4,duration:Q},
  {note:N.G4,duration:H},{note:N.F4,duration:H},
  {note:N.Ds4,duration:Q},{note:N.F4,duration:Q},{note:N.G4,duration:Q},{note:N.F4,duration:Q},
  {note:N.As3,duration:W},
  {note:N.F4,duration:Q},{note:N.G4,duration:Q},{note:N.As4,duration:Q},{note:N.C5,duration:Q},
  {note:N.Ds5,duration:H},{note:N.D5,duration:H},
  {note:N.C5,duration:H},{note:N.As4,duration:H},
  {note:N.G4,duration:W},
],54);

// Waldstein Sonata Theme (Beethoven), BPM 132
saveBpm('waldstein-theme.mid',[
  {note:N.C4,duration:E},{note:N.D4,duration:E},{note:N.E4,duration:Q},{note:N.G4,duration:Q},
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.C5,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:Q},{note:N.A4,duration:Q},{note:N.C5,duration:Q},{note:N.A4,duration:Q},
  {note:N.E4,duration:H},{note:N.C4,duration:H},
  {note:N.B3,duration:E},{note:N.C4,duration:E},{note:N.D4,duration:Q},{note:N.F4,duration:Q},
  {note:N.D4,duration:Q},{note:N.F4,duration:Q},{note:N.B4,duration:Q},{note:N.F4,duration:Q},
  {note:N.E4,duration:Q},{note:N.G4,duration:Q},{note:N.B4,duration:Q},{note:N.G4,duration:Q},
  {note:N.C5,duration:W},
],132);

// Nocturne Op. 9 No. 2 (Chopin) — melody, BPM 54
saveBpm('nocturne-op9-no2.mid',[
  {note:N.Bf4,duration:H},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:W},
  {note:N.As4,duration:H},{note:N.Bf4,duration:Q},{note:N.Bf4,duration:Q},
  {note:N.Bf4,duration:H},{note:N.A4,duration:H},
  {note:N.A4,duration:H},{note:N.G4,duration:Q},{note:N.Af4,duration:Q},
  {note:N.G4,duration:W},
  {note:N.Ef5,duration:H},{note:N.Ds5,duration:Q},{note:N.D5,duration:Q},
  {note:N.C5,duration:W},
  {note:N.Bf4,duration:H},{note:N.A4,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:W},
  {note:N.C5,duration:H},{note:N.Bf4,duration:Q},{note:N.A4,duration:Q},
  {note:N.Bf4,duration:W},
],54);

// Étude Op. 10 No. 3 "Tristesse" melody (Chopin), BPM 66
saveBpm('etude-op10-no3-tristesse.mid',[
  {note:N.E4,duration:Q},{note:N.Gs4,duration:Q},{note:N.A4,duration:Q},{note:N.E4,duration:Q},
  {note:N.Cs5,duration:H},{note:N.B4,duration:H},
  {note:N.A4,duration:Q},{note:N.Gs4,duration:Q},{note:N.A4,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.Gs4,duration:W},
  {note:N.E4,duration:Q},{note:N.Gs4,duration:Q},{note:N.A4,duration:Q},{note:N.E4,duration:Q},
  {note:N.Cs5,duration:H},{note:N.Bs4,duration:H},
  {note:N.Cs5,duration:Q},{note:N.Bs4,duration:Q},{note:N.Cs5,duration:Q},{note:N.A4,duration:Q},
  {note:N.E4,duration:W},
  {note:N.Fs4,duration:Q},{note:N.A4,duration:Q},{note:N.D5,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.B4,duration:H},{note:N.A4,duration:H},
  {note:N.Gs4,duration:Q},{note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.A4,duration:W},
],66);

// Raindrop Prelude Op. 28 No. 15 (Chopin), BPM 60
saveBpm('raindrop-prelude.mid',[
  {note:N.Gs4,duration:Q},{note:N.Fs4,duration:Q},{note:N.Fs4,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.As4,duration:H},{note:N.As4,duration:H},
  {note:N.As4,duration:Q},{note:N.Gs4,duration:Q},{note:N.Fs4,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.Ds4,duration:W},
  {note:N.Gs4,duration:Q},{note:N.Fs4,duration:Q},{note:N.Fs4,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.As4,duration:H},{note:N.Ds5,duration:H},
  {note:N.Cs5,duration:H},{note:N.As4,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.Fs4,duration:W},
  {note:N.As4,duration:Q},{note:N.As4,duration:Q},{note:N.Gs4,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.Gs4,duration:H},{note:N.Ds4,duration:H},
  {note:N.Ds5,duration:Q},{note:N.Cs5,duration:Q},{note:N.As4,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.Fs4,duration:W},
],60);

// Waltz in C# minor Op. 64 No. 2 (Chopin), BPM 116
saveBpm('waltz-csharp-minor.mid',[
  {note:N.Cs5,duration:Q},{note:N.B4,duration:Q},{note:N.A4,duration:Q},
  {note:N.Gs4,duration:H},{note:N.Fs4,duration:Q},
  {note:N.E4,duration:Q},{note:N.Fs4,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.A4,duration:H},{note:N.B4,duration:Q},
  {note:N.Cs5,duration:Q},{note:N.Ds5,duration:Q},{note:N.E5,duration:Q},
  {note:N.Fs5,duration:H},{note:N.E5,duration:Q},
  {note:N.Ds5,duration:Q},{note:N.Cs5,duration:Q},{note:N.B4,duration:Q},
  {note:N.Cs5,duration:H},{note:N.Cs5,duration:Q},
  {note:N.Cs5,duration:Q},{note:N.B4,duration:Q},{note:N.A4,duration:Q},
  {note:N.Gs4,duration:H},{note:N.Fs4,duration:Q},
  {note:N.E4,duration:Q},{note:N.Fs4,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.A4,duration:H},{note:N.Gs4,duration:Q},
  {note:N.Fs4,duration:Q},{note:N.E4,duration:Q},{note:N.Ds4,duration:Q},
  {note:N.Cs4,duration:W},
],116);

// Liebestraum No. 3 (Liszt) — main theme, BPM 60
saveBpm('liebestraum-no3.mid',[
  {note:N.E4,duration:Q},
  {note:N.A4,duration:H},{note:N.B4,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.D5,duration:H},{note:N.Cs5,duration:Q},{note:N.B4,duration:Q},
  {note:N.A4,duration:H},{note:N.G4,duration:Q},{note:N.E4,duration:Q},
  {note:N.A3,duration:W},
  {note:N.E4,duration:Q},
  {note:N.A4,duration:H},{note:N.B4,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.D5,duration:H},{note:N.F5,duration:H},
  {note:N.E5,duration:H},{note:N.Cs5,duration:Q},{note:N.A4,duration:Q},
  {note:N.A4,duration:W},
  {note:N.Gs4,duration:Q},
  {note:N.Cs5,duration:H},{note:N.B4,duration:Q},{note:N.A4,duration:Q},
  {note:N.Gs4,duration:H},{note:N.Fs4,duration:H},
  {note:N.E4,duration:W},
],60);

// Hungarian Dance No. 5 (Brahms) — theme, G minor, BPM 132
saveBpm('hungarian-dance-no5.mid',[
  {note:N.Fs5,duration:E},{note:N.G5,duration:Q},{note:N.Fs5,duration:E},
  {note:N.D5,duration:Q},{note:N.Fs5,duration:Q},{note:N.G5,duration:Q},
  {note:N.D5,duration:Q},{note:N.E5,duration:E},{note:N.Fs5,duration:E},
  {note:N.G5,duration:H},
  {note:N.G5,duration:E},{note:N.A5,duration:Q},{note:N.G5,duration:E},
  {note:N.Fs5,duration:Q},{note:N.G5,duration:Q},{note:N.A5,duration:Q},
  {note:N.D5,duration:Q},{note:N.E5,duration:E},{note:N.Fs5,duration:E},
  {note:N.G5,duration:H},
  {note:N.D5,duration:Q},{note:N.D5,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.D5,duration:H},{note:N.A4,duration:H},
  {note:N.Fs4,duration:Q},{note:N.G4,duration:Q},{note:N.A4,duration:Q},
  {note:N.D5,duration:W},
],132);

// Toccata and Fugue in D minor (Bach) — opening, BPM 100
saveBpm('toccata-fugue-theme.mid',[
  {note:N.A5,duration:E},{note:N.A5,duration:Q},{note:N.Gs5,duration:E},
  {note:N.A5,duration:E},{note:N.G5,duration:E},{note:N.A5,duration:E},{note:N.F5,duration:E},
  {note:N.A5,duration:Q},{note:N.E5,duration:H},
  {note:N.D5,duration:E},{note:N.E5,duration:E},{note:N.F5,duration:E},{note:N.G5,duration:E},
  {note:N.A5,duration:H},{note:N.A4,duration:H},
  {note:N.As4,duration:Q},{note:N.A4,duration:Q},{note:N.G4,duration:Q},{note:N.F4,duration:Q},
  {note:N.E4,duration:H},{note:N.D4,duration:H},
  {note:N.Cs4,duration:Q},{note:N.D4,duration:Q},{note:N.E4,duration:Q},{note:N.F4,duration:Q},
  {note:N.D4,duration:W},
],100);

// The Harmonious Blacksmith (Handel) — Air, BPM 100
saveBpm('harmonious-blacksmith.mid',[
  {note:N.E4,duration:Q},{note:N.Fs4,duration:Q},{note:N.Gs4,duration:Q},{note:N.A4,duration:Q},
  {note:N.B4,duration:Q},{note:N.A4,duration:Q},{note:N.Gs4,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.E4,duration:H},{note:N.A4,duration:H},
  {note:N.Gs4,duration:Q},{note:N.Fs4,duration:Q},{note:N.Gs4,duration:Q},{note:N.A4,duration:Q},
  {note:N.E4,duration:W},
  {note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.Cs5,duration:Q},{note:N.D5,duration:Q},
  {note:N.E5,duration:Q},{note:N.D5,duration:Q},{note:N.Cs5,duration:Q},{note:N.B4,duration:Q},
  {note:N.A4,duration:H},{note:N.E4,duration:H},
  {note:N.Fs4,duration:Q},{note:N.Gs4,duration:Q},{note:N.A4,duration:Q},{note:N.B4,duration:Q},
  {note:N.E4,duration:W},
],100);

// Sugar Plum Fairy (Tchaikovsky), BPM 100
saveBpm('sugar-plum-fairy.mid',[
  {note:N.E5,duration:E},{note:N.Ds5,duration:E},{note:N.E5,duration:E},{note:N.Ds5,duration:E},
  {note:N.E5,duration:E},{note:N.B4,duration:E},{note:N.D5,duration:E},{note:N.C5,duration:E},
  {note:N.A4,duration:Q},{note:N.C4,duration:E},{note:N.E4,duration:E},{note:N.A4,duration:E},
  {note:N.B4,duration:Q},{note:N.E4,duration:E},{note:N.Gs4,duration:E},{note:N.B4,duration:E},
  {note:N.C5,duration:Q},{note:N.E4,duration:E},{note:N.E5,duration:E},{note:N.Ds5,duration:E},
  {note:N.E5,duration:E},{note:N.Ds5,duration:E},{note:N.E5,duration:E},{note:N.B4,duration:E},
  {note:N.D5,duration:E},{note:N.C5,duration:E},{note:N.A4,duration:Q},{note:N.C4,duration:E},{note:N.E4,duration:E},
  {note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.E4,duration:H},
  {note:N.D5,duration:E},{note:N.C5,duration:E},{note:N.B4,duration:E},{note:N.A4,duration:E},
  {note:N.Gs4,duration:Q},{note:N.F4,duration:Q},{note:N.E4,duration:H},
],100);

// Waltz of the Flowers (Tchaikovsky) — theme, BPM 132
saveBpm('waltz-of-flowers.mid',[
  {note:N.D5,duration:Q},{note:N.E5,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.D5,duration:H},{note:N.D5,duration:Q},
  {note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.G4,duration:Q},
  {note:N.A4,duration:H},{note:N.A4,duration:Q},
  {note:N.Fs4,duration:Q},{note:N.G4,duration:Q},{note:N.E4,duration:Q},
  {note:N.Fs4,duration:H},{note:N.D4,duration:Q},
  {note:N.A4,duration:Q},{note:N.Cs5,duration:Q},{note:N.D5,duration:Q},
  {note:N.D5,duration:H},{note:N.D5,duration:Q},
  {note:N.E5,duration:Q},{note:N.D5,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.D5,duration:H},{note:N.Fs5,duration:Q},
  {note:N.E5,duration:Q},{note:N.D5,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.A4,duration:W},
],132);

// The Moldau Opening Theme (Smetana), BPM 60
saveBpm('the-moldau-theme.mid',[
  {note:N.E4,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.G4,duration:H},{note:N.A4,duration:H},
  {note:N.B4,duration:H},{note:N.G4,duration:H},
  {note:N.Cs5,duration:H},{note:N.D5,duration:H},
  {note:N.E5,duration:H},{note:N.D5,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.B4,duration:W},
  {note:N.E4,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.G4,duration:H},{note:N.E4,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.G4,duration:H},{note:N.A4,duration:H},
  {note:N.G4,duration:H},{note:N.D4,duration:H},
  {note:N.G4,duration:W},
],60);

// Spring (Vivaldi) — first theme, BPM 120
saveBpm('spring-vivaldi.mid',[
  {note:N.E5,duration:Q},{note:N.E5,duration:Q},{note:N.E5,duration:Q},
  {note:N.Fs5,duration:Q},{note:N.Gs5,duration:Q},{note:N.Gs5,duration:H},
  {note:N.Gs5,duration:Q},{note:N.A5,duration:Q},{note:N.Fs5,duration:Q},
  {note:N.E5,duration:H},{note:N.E5,duration:Q},
  {note:N.Cs5,duration:Q},{note:N.D5,duration:Q},{note:N.E5,duration:Q},
  {note:N.Cs5,duration:H},{note:N.B4,duration:Q},
  {note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.Cs5,duration:Q},
  {note:N.E5,duration:H},{note:N.E5,duration:Q},
  {note:N.Cs5,duration:Q},{note:N.D5,duration:Q},{note:N.E5,duration:Q},
  {note:N.E5,duration:Q},{note:N.Fs5,duration:Q},{note:N.Gs5,duration:Q},
  {note:N.A5,duration:H},{note:N.A5,duration:Q},
  {note:N.E5,duration:W},
],120);

// Revolutionary Étude Theme (Chopin), BPM 120
saveBpm('revolutionary-etude.mid',[
  {note:N.C4,duration:Q},{note:N.G3,duration:Q},{note:N.E4,duration:Q},{note:N.C4,duration:Q},
  {note:N.F4,duration:Q},{note:N.D4,duration:Q},{note:N.B3,duration:Q},{note:N.G3,duration:Q},
  {note:N.E4,duration:Q},{note:N.C4,duration:Q},{note:N.G3,duration:Q},{note:N.E4,duration:Q},
  {note:N.F4,duration:H},{note:N.D4,duration:H},
  {note:N.Ef4,duration:Q},{note:N.C4,duration:Q},{note:N.Af3,duration:Q},{note:N.F3,duration:Q},
  {note:N.Gf4,duration:Q},{note:N.Ef4,duration:Q},{note:N.C4,duration:Q},{note:N.Af3,duration:Q},
  {note:N.Gf3,duration:Q},{note:N.Af3,duration:Q},{note:N.C4,duration:Q},{note:N.Ef4,duration:Q},
  {note:N.Gf4,duration:W},
],120);

// La Campanella — main theme (Liszt), BPM 108
saveBpm('la-campanella-theme.mid',[
  {note:N.Cs5,duration:Q},{note:N.Cs6,duration:Q},
  {note:N.B4,duration:Q},{note:N.B5,duration:Q},
  {note:N.Cs5,duration:Q},{note:N.Cs6,duration:Q},
  {note:N.B4,duration:H},
  {note:N.Gs5,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.Fs5,duration:Q},{note:N.Fs4,duration:Q},
  {note:N.Gs5,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.Fs5,duration:H},
  {note:N.E5,duration:Q},{note:N.E4,duration:Q},
  {note:N.Ds5,duration:Q},{note:N.Ds4,duration:Q},
  {note:N.E5,duration:Q},{note:N.E4,duration:Q},
  {note:N.Cs5,duration:H},
  {note:N.A4,duration:Q},{note:N.B4,duration:Q},{note:N.Cs5,duration:Q},{note:N.E5,duration:Q},
  {note:N.Fs5,duration:H},{note:N.Gs5,duration:H},
  {note:N.A5,duration:W},
],108);

// Moonlight Sonata 3rd Movement (Beethoven) — opening, BPM 132
saveBpm('moonlight-sonata-3rd.mid',[
  {note:N.Gs4,duration:Q},{note:N.Gs4,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.A4,duration:H},{note:N.Gs4,duration:Q},
  {note:N.Fs4,duration:Q},{note:N.Gs4,duration:Q},{note:N.A4,duration:Q},
  {note:N.Gs4,duration:H},{note:N.Fs4,duration:Q},
  {note:N.E4,duration:Q},{note:N.Fs4,duration:Q},{note:N.Gs4,duration:Q},
  {note:N.Cs4,duration:H},{note:N.Cs5,duration:Q},
  {note:N.Cs5,duration:Q},{note:N.B4,duration:Q},{note:N.A4,duration:Q},
  {note:N.Gs4,duration:W},
],132);

// Clair de Lune Main Theme (Debussy), BPM 54
saveBpm('clair-de-lune-main.mid',[
  {note:N.G4,duration:H},{note:N.Fs4,duration:Q},{note:N.G4,duration:Q},
  {note:N.Ds4,duration:H},{note:N.C4,duration:H},
  {note:N.As3,duration:Q},{note:N.C4,duration:Q},{note:N.Ds4,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:W},
  {note:N.As4,duration:H},{note:N.As4,duration:Q},{note:N.G4,duration:Q},
  {note:N.F4,duration:H},{note:N.Ds4,duration:H},
  {note:N.C4,duration:Q},{note:N.Ds4,duration:Q},{note:N.F4,duration:Q},{note:N.As4,duration:Q},
  {note:N.G4,duration:W},
  {note:N.F5,duration:H},{note:N.Ds5,duration:Q},{note:N.F5,duration:Q},
  {note:N.G5,duration:H},{note:N.F5,duration:H},
  {note:N.Ds5,duration:H},{note:N.C5,duration:H},
  {note:N.As4,duration:W},
],54);

// Write metadata
const songs = [
  {id:'bach-prelude-c-major',title:'Prelude in C Major (WTC I)',artist:'J.S. Bach',difficulty:'advanced',midiFile:'bach-prelude-c-major.mid',trackIndex:0,durationSeconds:55,noteCount:40,bpm:72,order:74},
  {id:'bach-invention-no1',title:'Invention No. 1 in C',artist:'J.S. Bach',difficulty:'advanced',midiFile:'bach-invention-no1.mid',trackIndex:0,durationSeconds:35,noteCount:48,bpm:100,order:75},
  {id:'eine-kleine-nachtmusik',title:'Eine Kleine Nachtmusik',artist:'W.A. Mozart',difficulty:'advanced',midiFile:'eine-kleine-nachtmusik.mid',trackIndex:0,durationSeconds:28,noteCount:52,bpm:132,order:76},
  {id:'sonata-k331-theme',title:'Sonata K.331 Theme',artist:'W.A. Mozart',difficulty:'advanced',midiFile:'sonata-k331-theme.mid',trackIndex:0,durationSeconds:35,noteCount:46,bpm:100,order:77},
  {id:'symphony-no40-theme',title:'Symphony No. 40 Theme',artist:'W.A. Mozart',difficulty:'advanced',midiFile:'symphony-no40-theme.mid',trackIndex:0,durationSeconds:24,noteCount:36,bpm:132,order:78},
  {id:'pathetique-adagio',title:'Pathétique 2nd Movement',artist:'Ludwig van Beethoven',difficulty:'advanced',midiFile:'pathetique-adagio.mid',trackIndex:0,durationSeconds:60,noteCount:36,bpm:54,order:79},
  {id:'waldstein-theme',title:'Waldstein Sonata Theme',artist:'Ludwig van Beethoven',difficulty:'advanced',midiFile:'waldstein-theme.mid',trackIndex:0,durationSeconds:28,noteCount:36,bpm:132,order:80},
  {id:'nocturne-op9-no2',title:'Nocturne Op. 9 No. 2',artist:'Frédéric Chopin',difficulty:'advanced',midiFile:'nocturne-op9-no2.mid',trackIndex:0,durationSeconds:65,noteCount:24,bpm:54,order:81},
  {id:'etude-op10-no3-tristesse',title:'Étude Op.10 No.3 "Tristesse"',artist:'Frédéric Chopin',difficulty:'advanced',midiFile:'etude-op10-no3-tristesse.mid',trackIndex:0,durationSeconds:48,noteCount:36,bpm:66,order:82},
  {id:'raindrop-prelude',title:'Raindrop Prelude Op.28 No.15',artist:'Frédéric Chopin',difficulty:'advanced',midiFile:'raindrop-prelude.mid',trackIndex:0,durationSeconds:55,noteCount:36,bpm:60,order:83},
  {id:'waltz-csharp-minor',title:'Waltz in C# minor Op.64 No.2',artist:'Frédéric Chopin',difficulty:'advanced',midiFile:'waltz-csharp-minor.mid',trackIndex:0,durationSeconds:28,noteCount:40,bpm:116,order:84},
  {id:'liebestraum-no3',title:'Liebestraum No. 3',artist:'Franz Liszt',difficulty:'advanced',midiFile:'liebestraum-no3.mid',trackIndex:0,durationSeconds:55,noteCount:33,bpm:60,order:85},
  {id:'hungarian-dance-no5',title:'Hungarian Dance No. 5',artist:'Johannes Brahms',difficulty:'advanced',midiFile:'hungarian-dance-no5.mid',trackIndex:0,durationSeconds:26,noteCount:40,bpm:132,order:86},
  {id:'toccata-fugue-theme',title:'Toccata & Fugue in D minor',artist:'J.S. Bach',difficulty:'advanced',midiFile:'toccata-fugue-theme.mid',trackIndex:0,durationSeconds:32,noteCount:32,bpm:100,order:87},
  {id:'harmonious-blacksmith',title:'The Harmonious Blacksmith',artist:'George Frideric Handel',difficulty:'advanced',midiFile:'harmonious-blacksmith.mid',trackIndex:0,durationSeconds:30,noteCount:36,bpm:100,order:88},
  {id:'sugar-plum-fairy',title:'Dance of the Sugar Plum Fairy',artist:'Pyotr Tchaikovsky',difficulty:'advanced',midiFile:'sugar-plum-fairy.mid',trackIndex:0,durationSeconds:28,noteCount:44,bpm:100,order:89},
  {id:'waltz-of-flowers',title:'Waltz of the Flowers',artist:'Pyotr Tchaikovsky',difficulty:'advanced',midiFile:'waltz-of-flowers.mid',trackIndex:0,durationSeconds:24,noteCount:36,bpm:132,order:90},
  {id:'the-moldau-theme',title:'The Moldau',artist:'Bedřich Smetana',difficulty:'advanced',midiFile:'the-moldau-theme.mid',trackIndex:0,durationSeconds:55,noteCount:32,bpm:60,order:91},
  {id:'spring-vivaldi',title:'Spring (Four Seasons)',artist:'Antonio Vivaldi',difficulty:'advanced',midiFile:'spring-vivaldi.mid',trackIndex:0,durationSeconds:28,noteCount:36,bpm:120,order:92},
  {id:'revolutionary-etude',title:'Revolutionary Étude',artist:'Frédéric Chopin',difficulty:'advanced',midiFile:'revolutionary-etude.mid',trackIndex:0,durationSeconds:28,noteCount:32,bpm:120,order:93},
  {id:'la-campanella-theme',title:'La Campanella',artist:'Franz Liszt',difficulty:'advanced',midiFile:'la-campanella-theme.mid',trackIndex:0,durationSeconds:32,noteCount:32,bpm:108,order:94},
  {id:'moonlight-sonata-3rd',title:'Moonlight Sonata 3rd Movement',artist:'Ludwig van Beethoven',difficulty:'advanced',midiFile:'moonlight-sonata-3rd.mid',trackIndex:0,durationSeconds:22,noteCount:28,bpm:132,order:95},
  {id:'clair-de-lune-main',title:'Clair de Lune',artist:'Claude Debussy',difficulty:'advanced',midiFile:'clair-de-lune-main.mid',trackIndex:0,durationSeconds:65,noteCount:40,bpm:54,order:96},
];
writeFileSync(join(__dirname,'songs-advanced-new.json'),JSON.stringify(songs,null,2));
console.log(`\nWrote songs-advanced-new.json (${songs.length} songs)\nDone.`);
