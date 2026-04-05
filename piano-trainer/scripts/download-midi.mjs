/**
 * download-midi.mjs
 *
 * Downloads full-length MIDI files from public-domain sources, saves them
 * to public/midi/, then rewrites src/assets/songs.json with accurate
 * durationSeconds and noteCount values parsed from the actual files.
 *
 * Usage:
 *   node scripts/download-midi.mjs
 *
 * Requires:  @tonejs/midi  (already a project dependency)
 */

import { writeFileSync, readFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import https from 'https';
import http from 'http';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR   = join(__dirname, '../public/midi');
const SONGS_JSON = join(__dirname, '../src/assets/songs.json');

mkdirSync(OUT_DIR, { recursive: true });

// ─── Map: midiFile → download URL ────────────────────────────────
// Prefer midiworld.com (classical) → mfiles.co.uk (traditional) → bitmidi.com
// All sources are freely available public-domain MIDI files.
const B = (id) => `https://bitmidi.com/uploads/${id}.mid`;
const M = (path) => `https://www.midiworld.com/midis/other/${path}`;
const F = (name) => `https://www.mfiles.co.uk/downloads/${name}.mid`;

const DOWNLOAD_MAP = {
  // ── Beginner traditional ──────────────────────────────────────
  'ode-to-joy.mid':                   B('81798'),
  'mary-had-a-little-lamb.mid':       B('90763'),
  'hot-cross-buns.mid':               F('hot-cross-buns'),
  'twinkle-twinkle.mid':              F('twinkle-twinkle-little-star'),
  'happy-birthday.mid':               B('47060'),
  'london-bridge.mid':                F('london-bridge-is-falling-down'),
  'jingle-bells.mid':                 F('jingle-bells-keyboard'),
  'row-row-row-your-boat.mid':        F('row-row-row-your-boat'),
  'old-macdonald.mid':                F('old-macdonald-had-a-farm'),
  'baa-baa-black-sheep.mid':          F('baa-baa-black-sheep'),
  'are-you-sleeping.mid':             F('frere-jacques'),
  'yankee-doodle.mid':                B('111876'),
  'this-old-man.mid':                 F('this-old-man'),
  'pop-goes-the-weasel.mid':          F('pop-goes-the-weasel'),
  'camptown-races.mid':               B('21545'),
  'down-in-the-valley.mid':           B('108968'),
  'deck-the-halls.mid':               F('deck-the-halls'),
  'away-in-a-manger.mid':             F('away-in-a-manger'),
  'angels-we-have-heard.mid':         F('angels-we-have-heard-on-high'),
  'auld-lang-syne.mid':               F('auld-lang-syne'),
  'amazing-grace.mid':                F('amazing-grace-piano'),
  'silent-night.mid':                 F('silent-night'),
  'joy-to-the-world.mid':             F('joy-to-the-world'),
  'o-christmas-tree.mid':             F('o-christmas-tree'),
  'we-wish-you-merry-christmas.mid':  B('109234'),
  'when-the-saints.mid':              B('109843'),
  'oh-susanna.mid':                   B('94077'),
  'you-are-my-sunshine.mid':          B('98635'),
  'home-on-the-range.mid':            B('111011'),
  'oh-my-darling-clementine.mid':     B('58062'),
  'shell-be-coming.mid':              B('28755'),
  'the-first-noel.mid':               B('101134'),
  'greensleeves.mid':                 F('greensleeves'),
  'scarborough-fair.mid':             B('21844'),
  'hes-got-the-whole-world.mid':      B('91898'),
  'skip-to-my-lou.mid':               B('94313'),
  'red-river-valley.mid':             B('14673'),
  'my-bonnie.mid':                    B('88236'),
  'good-night-ladies.mid':            B('15761'),
  'this-land-is-your-land.mid':       B('19149'),
  'michael-row-the-boat.mid':         B('68375'),

  // ── Ragtime / Easy classics ────────────────────────────────
  'the-entertainer.mid':              B('35271'),
  'gymnopedie-no-1.mid':              B('28964'),

  // ── Bach ──────────────────────────────────────────────────────
  'bach-prelude-c-major.mid':         M('bach/bwv846.mid'),
  'minuet-g-major.mid':               M('bach/bwv841.mid'),
  'bach-invention-no1.mid':           M('bach/bwv772.mid'),
  'air-on-g-string.mid':              M('bach/air.mid'),
  'jesu-joy.mid':                     B('27971'),

  // ── Beethoven ────────────────────────────────────────────────
  'fur-elise.mid':                    M('beethoven/furelise.mid'),
  'moonlight-sonata.mid':             M('beethoven/beet27m1.mid'),
  'moonlight-sonata-3rd.mid':         B('28060'),
  'pathetique-adagio.mid':            B('34945'),
  'sonatina-g-beethoven.mid':         B('28770'),
  'romance-beethoven.mid':            B('8524'),
  'country-dance-beethoven.mid':      B('3091'),
  'waldstein-theme.mid':              B('31224'),

  // ── Mozart ───────────────────────────────────────────────────
  'turkish-march.mid':                M('mozart/mozk331c.mid'),
  'eine-kleine-nachtmusik.mid':       M('mozart/mozeine.mid'),
  'sonata-k331-theme.mid':            B('30366'),
  'symphony-no40-theme.mid':          B('31386'),

  // ── Chopin ───────────────────────────────────────────────────
  'nocturne-op9-no2.mid':             B('80879'),
  'waltz-a-minor-chopin.mid':         B('108772'),
  'prelude-op28-no4.mid':             B('35047'),
  'raindrop-prelude.mid':             B('28267'),
  'waltz-csharp-minor.mid':           B('108784'),
  'etude-op10-no3-tristesse.mid':     B('35000'),
  'revolutionary-etude.mid':          B('28210'),

  // ── Liszt ────────────────────────────────────────────────────
  'liebestraum-no3.mid':              B('68673'),
  'la-campanella-theme.mid':          B('21534'),

  // ── Schubert ─────────────────────────────────────────────────
  'ave-maria-schubert.mid':           B('8438'),
  'german-dance-schubert.mid':        B('34943'),

  // ── Brahms ───────────────────────────────────────────────────
  'brahms-lullaby.mid':               B('34981'),
  'hungarian-dance-no5.mid':          B('28403'),

  // ── Schumann ─────────────────────────────────────────────────
  'sweet-dreams-schumann.mid':        B('29670'),
  'wild-horseman-schumann.mid':       B('28083'),
  'spinning-song.mid':                B('35087'),
  'sonatina-clementi.mid':            B('62786'),

  // ── Debussy ──────────────────────────────────────────────────
  'clair-de-lune-main.mid':           B('35017'),
  'clair-de-lune-theme.mid':          B('35017'),
  'arabesque-burgmuller.mid':         B('7435'),

  // ── Tchaikovsky ──────────────────────────────────────────────
  'swan-lake-theme.mid':              B('103013'),
  'sugar-plum-fairy.mid':             B('28190'),
  'waltz-of-flowers.mid':             B('35327'),

  // ── Other classical ──────────────────────────────────────────
  'canon-in-d-melody.mid':            B('83576'),
  'barcarolle-offenbach.mid':         B('15741'),
  'the-swan-saint-saens.mid':         B('35277'),
  'hallelujah.mid':                   B('54729'),
  'handel-water-music.mid':           B('33208'),
  'vivaldi-spring.mid':               B('102470'),
  'toccata-fugue-theme.mid':          B('28336'),
  'harmonious-blacksmith.mid':        B('27546'),
  'the-moldau-theme.mid':             B('16618'),
  'grieg-morning-mood.mid':           M('grieg/grmormod.mid'),

  // ── Christmas / Hymns ────────────────────────────────────────
  'hark-herald-angels.mid':           B('35179'),
  'o-holy-night.mid':                 B('18855'),
  'what-child-is-this.mid':           B('7252'),
  'we-three-kings.mid':               B('35401'),
  'god-rest-ye-merry.mid':            B('35075'),
  'o-come-all-ye-faithful.mid':       B('35212'),
  'o-little-town-bethlehem.mid':      B('35219'),
  'good-king-wenceslas.mid':          F('good-king-wenceslas'),
};

// ─── HTTP fetch helper (follows 1 redirect) ──────────────────────
function fetchBuffer(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    lib.get(url, { headers: { 'User-Agent': 'piano-trainer-midi-downloader/1.0' } }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return fetchBuffer(res.headers.location).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end',  () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

// ─── Minimal MIDI parser (pure Node, no deps) ────────────────────
// Returns { bpm, durationSeconds, noteCount, trackCount }
function analyzeMidi(buf) {
  const data = new Uint8Array(buf);
  let pos = 0;

  function read8()  { return data[pos++]; }
  function read16() { return (read8() << 8) | read8(); }
  function read32() { return (read16() << 16) | read16(); }
  function readVar() {
    let v = 0, b;
    do { b = read8(); v = (v << 7) | (b & 0x7f); } while (b & 0x80);
    return v;
  }

  if (read32() !== 0x4D546864) throw new Error('Not a MIDI file');
  read32(); // header length
  const format      = read16();
  const numTracks   = read16();
  const ticksPerBeat = read16();

  let bpm = 120;
  let longestEnd = 0;
  let totalNotes = 0;

  for (let t = 0; t < numTracks; t++) {
    if (read32() !== 0x4D54726B) throw new Error('Bad track header');
    const trackLen = read32();
    const trackEnd = pos + trackLen;
    let absTime = 0;
    let lastStatus = 0;

    while (pos < trackEnd) {
      absTime += readVar();
      let statusByte = data[pos];

      if (statusByte & 0x80) { lastStatus = statusByte; pos++; }
      else                    { statusByte = lastStatus; }

      const type    = statusByte & 0xf0;
      const channel = statusByte & 0x0f;

      if (type === 0x90) { // note on
        const _note = read8(), vel = read8();
        if (vel > 0) totalNotes++;
      } else if (type === 0x80) { // note off
        const _note = read8(); read8();
        // track end time
        if (absTime > longestEnd) longestEnd = absTime;
      } else if (type === 0xa0 || type === 0xb0 || type === 0xe0) {
        read8(); read8();
      } else if (type === 0xc0 || type === 0xd0) {
        read8();
      } else if (statusByte === 0xff) { // meta
        const metaType = read8();
        const metaLen  = readVar();
        if (metaType === 0x51 && metaLen === 3) { // tempo
          bpm = Math.round(60_000_000 / ((read8() << 16) | (read8() << 8) | read8()));
        } else {
          pos += metaLen;
        }
      } else if (statusByte === 0xf0 || statusByte === 0xf7) { // sysex
        const sysLen = readVar();
        pos += sysLen;
      } else {
        // unknown, skip 1
        if (pos < trackEnd) pos++;
      }
    }
    pos = trackEnd;
    if (absTime > longestEnd) longestEnd = absTime;
  }

  const durationSeconds = ticksPerBeat > 0
    ? (longestEnd / ticksPerBeat) * (60 / bpm)
    : 0;

  return { bpm: Math.round(bpm), durationSeconds: Math.round(durationSeconds), noteCount: totalNotes, trackCount: numTracks, format };
}

// ─── Find the best left-hand track ───────────────────────────────
// Returns track index or null if no suitable candidate is found.
// Heuristic: must have ≥20% of melody track's note count, AND lower average MIDI pitch.
function findLeftHandTrack(buf, melodyTrackIndex) {
  const data = new Uint8Array(buf);
  let pos = 0;

  function read8()  { return data[pos++]; }
  function read16() { return (read8() << 8) | read8(); }
  function read32() { return (read16() << 16) | read16(); }
  function readVar() {
    let v = 0, b;
    do { b = read8(); v = (v << 7) | (b & 0x7f); } while (b & 0x80);
    return v;
  }

  if (read32() !== 0x4D546864) return null;
  read32();
  read16(); // format
  const numTracks = read16();
  read16(); // ticks

  const trackStats = [];
  for (let t = 0; t < numTracks; t++) {
    if (pos + 8 > data.length || read32() !== 0x4D54726B) break;
    const trackLen = read32();
    const trackEnd = pos + trackLen;
    let notes = 0, pitchSum = 0;

    while (pos < trackEnd) {
      readVar();
      const b = data[pos++];
      if ((b & 0xf0) === 0x90) {
        const note = read8(); const vel = read8();
        if (vel > 0) { notes++; pitchSum += note; }
      } else if ((b & 0xf0) === 0x80 || (b & 0xf0) === 0xa0 || (b & 0xf0) === 0xb0 || (b & 0xf0) === 0xe0) { read8(); read8(); }
      else if ((b & 0xf0) === 0xc0 || (b & 0xf0) === 0xd0) { read8(); }
      else if (b === 0xff) { read8(); const len = readVar(); pos += len; }
      else if (b === 0xf0 || b === 0xf7) { const len = readVar(); pos += len; }
    }
    pos = trackEnd;
    trackStats.push({ index: t, notes, avgPitch: notes > 0 ? pitchSum / notes : 0 });
  }

  const melody = trackStats[melodyTrackIndex];
  if (!melody || melody.notes === 0) return null;

  const minNotes = Math.max(5, melody.notes * 0.2);
  let best = null;

  for (const track of trackStats) {
    if (track.index === melodyTrackIndex) continue;
    if (track.notes < minNotes) continue;
    if (track.avgPitch >= melody.avgPitch) continue;
    // Pick candidate with most notes (most complete left-hand part)
    if (!best || track.notes > best.notes) best = track;
  }

  return best ? best.index : null;
}

// ─── Find the track with the most notes (melody track) ───────────
function findMelodyTrack(buf) {
  const data = new Uint8Array(buf);
  let pos = 0;

  function read8()  { return data[pos++]; }
  function read16() { return (read8() << 8) | read8(); }
  function read32() { return (read16() << 16) | read16(); }
  function readVar() {
    let v = 0, b;
    do { b = read8(); v = (v << 7) | (b & 0x7f); } while (b & 0x80);
    return v;
  }

  if (read32() !== 0x4D546864) return 0;
  read32();
  read16(); // format
  const numTracks = read16();
  read16(); // ticks

  let bestTrack = 0, bestCount = 0;
  for (let t = 0; t < numTracks; t++) {
    if (pos + 8 > data.length || read32() !== 0x4D54726B) break;
    const trackLen = read32();
    const trackEnd = pos + trackLen;
    let notes = 0;

    while (pos < trackEnd) {
      readVar();
      const b = data[pos++];
      if ((b & 0xf0) === 0x90) { read8(); const v = read8(); if (v > 0) notes++; }
      else if ((b & 0xf0) === 0x80 || (b & 0xf0) === 0xa0 || (b & 0xf0) === 0xb0 || (b & 0xf0) === 0xe0) { read8(); read8(); }
      else if ((b & 0xf0) === 0xc0 || (b & 0xf0) === 0xd0) { read8(); }
      else if (b === 0xff) { read8(); const len = readVar(); pos += len; }
      else if (b === 0xf0 || b === 0xf7) { const len = readVar(); pos += len; }
    }
    pos = trackEnd;

    if (notes > bestCount) { bestCount = notes; bestTrack = t; }
  }
  return bestTrack;
}

// ─── Main ─────────────────────────────────────────────────────────
async function main() {
  const songs = JSON.parse(readFileSync(SONGS_JSON, 'utf8'));

  let downloaded = 0, skipped = 0, failed = 0;

  for (const song of songs) {
    const url = DOWNLOAD_MAP[song.midiFile];
    if (!url) {
      console.log(`  SKIP  ${song.midiFile} (no URL mapped)`);
      skipped++;
      continue;
    }

    const outPath = join(OUT_DIR, song.midiFile);
    process.stdout.write(`  GET   ${song.midiFile} ... `);

    try {
      const buf = await fetchBuffer(url);

      // Basic sanity check — must start with MThd
      if (buf[0] !== 0x4d || buf[1] !== 0x54 || buf[2] !== 0x68 || buf[3] !== 0x64) {
        console.log(`FAIL (not a MIDI file, got ${buf.length} bytes starting with ${buf.slice(0,4).toString('hex')})`);
        failed++;
        continue;
      }

      writeFileSync(outPath, buf);

      const { bpm, durationSeconds, noteCount } = analyzeMidi(buf);
      const melodyTrack = findMelodyTrack(buf);
      const leftTrack   = findLeftHandTrack(buf, melodyTrack);

      // Update songs.json entry
      song.bpm = bpm;
      song.durationSeconds = Math.max(durationSeconds, 1);
      song.noteCount = noteCount;
      song.trackIndex = melodyTrack;
      song.rightHandTrack = melodyTrack;
      song.leftHandTrack  = leftTrack ?? null;

      const lhStr = leftTrack !== null ? `lh=${leftTrack}` : 'lh=none';
      console.log(`OK  (${durationSeconds}s, ${noteCount} notes, bpm=${bpm}, rh=${melodyTrack}, ${lhStr})`);
      downloaded++;
    } catch (err) {
      console.log(`FAIL (${err.message})`);
      failed++;
    }

    // Small delay to be polite to servers
    await new Promise(r => setTimeout(r, 200));
  }

  // Write updated songs.json
  writeFileSync(SONGS_JSON, JSON.stringify(songs, null, 2) + '\n');

  console.log('\n─────────────────────────────────────────');
  console.log(`Downloaded: ${downloaded}  Skipped: ${skipped}  Failed: ${failed}`);
  console.log('songs.json updated.');
}

main().catch((err) => { console.error(err); process.exit(1); });
