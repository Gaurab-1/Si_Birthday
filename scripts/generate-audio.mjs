/**
 * Generates the four original MP3 audio assets used by the website.
 * All sounds are synthesised locally (no paid APIs, no external audio files).
 *
 * Run: npm run generate:audio
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// The bundled build exposes lamejs cleanly in Node (the src entry has an ESM global bug).
vm.runInThisContext(
  fs.readFileSync(path.resolve(__dirname, '../node_modules/lamejs/lame.all.js'), 'utf8'),
);
const lamejs = globalThis.lamejs;

const OUT_DIR = path.resolve(__dirname, '../public/audio');
const SAMPLE_RATE = 44100;

const noteToFreq = (name) => {
  const match = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!match) throw new Error(`Invalid note: ${name}`);
  const semitones = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  let value = semitones[match[1]];
  if (match[2] === '#') value += 1;
  if (match[2] === 'b') value -= 1;
  const octave = Number(match[3]);
  const midi = (octave + 1) * 12 + value;
  return 440 * Math.pow(2, (midi - 69) / 12);
};

function makeBuffer(seconds) {
  const length = Math.ceil(seconds * SAMPLE_RATE);
  return [new Float32Array(length), new Float32Array(length)];
}

function addTone(buf, start, duration, freq, gain, timbre = 'bell', pan = 0) {
  const [L, R] = buf;
  const s0 = Math.max(0, Math.floor(start * SAMPLE_RATE));
  const count = Math.min(Math.floor(duration * SAMPLE_RATE), L.length - s0);
  if (count <= 0) return;
  const lGain = gain * Math.sqrt((1 - pan) / 2);
  const rGain = gain * Math.sqrt((1 + pan) / 2);

  for (let i = 0; i < count; i++) {
    const t = i / SAMPLE_RATE;
    const p = t / duration;
    let env;
    let wave;

    if (timbre === 'bell') {
      // Music-box / celesta: quick attack, long silky decay
      env = Math.min(1, t / 0.008) * Math.exp(-3.1 * p) * Math.min(1, (1 - p) / 0.06);
      wave =
        Math.sin(2 * Math.PI * freq * t) +
        0.32 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-4 * p) +
        0.12 * Math.sin(2 * Math.PI * freq * 3 * t) * Math.exp(-6 * p) +
        0.04 * Math.sin(2 * Math.PI * freq * 4.01 * t) * Math.exp(-8 * p);
    } else if (timbre === 'pad') {
      // Warm string/piano pad: slow swell, soft release
      env = Math.min(1, t / 0.35) * Math.min(1, (duration - t) / 0.5);
      const vib = 1 + 0.0015 * Math.sin(2 * Math.PI * 4.2 * t);
      wave =
        Math.sin(2 * Math.PI * freq * vib * t) +
        0.28 * Math.sin(2 * Math.PI * freq * 2 * t) +
        0.08 * Math.sin(2 * Math.PI * freq * 3 * t);
    } else if (timbre === 'pluck') {
      env = Math.min(1, t / 0.006) * Math.exp(-4.4 * p) * Math.min(1, (1 - p) / 0.04);
      wave =
        Math.sin(2 * Math.PI * freq * t) +
        0.24 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-3 * p) +
        0.07 * Math.sin(2 * Math.PI * freq * 3 * t) * Math.exp(-5 * p);
    } else {
      env = Math.min(1, t / 0.02) * Math.min(1, (duration - t) / 0.2);
      wave = Math.sin(2 * Math.PI * freq * t) + 0.15 * Math.sin(2 * Math.PI * freq * 2 * t);
    }
    const v = wave * env * 0.42;
    L[s0 + i] += v * lGain;
    R[s0 + i] += v * rGain;
  }
}

function addChord(buf, start, duration, notes, gain, timbre = 'pad') {
  notes.forEach((note, idx) => {
    const pan = (idx / Math.max(1, notes.length - 1) - 0.5) * 0.55;
    addTone(buf, start, duration, noteToFreq(note), gain, timbre, pan);
  });
}

/** Simple stereo feedback delay for a gentle room/reverb feel. */
function addReverb(buf, wet = 0.18) {
  const [L, R] = buf;
  const d1 = Math.floor(0.113 * SAMPLE_RATE);
  const d2 = Math.floor(0.171 * SAMPLE_RATE);
  const d3 = Math.floor(0.247 * SAMPLE_RATE);
  const outL = Float32Array.from(L);
  const outR = Float32Array.from(R);
  for (let i = 0; i < L.length; i++) {
    if (i >= d1) outL[i] += R[i - d1] * wet * 0.55;
    if (i >= d2) outR[i] += L[i - d2] * wet * 0.45;
    if (i >= d3) {
      outL[i] += L[i - d3] * wet * 0.22;
      outR[i] += R[i - d3] * wet * 0.22;
    }
  }
  buf[0] = outL;
  buf[1] = outR;
}

function fadeEdges(buf, fadeIn = 0.15, fadeOut = 0.4) {
  const [L, R] = buf;
  const n = L.length;
  const fIn = Math.floor(fadeIn * SAMPLE_RATE);
  const fOut = Math.floor(fadeOut * SAMPLE_RATE);
  for (let i = 0; i < n; i++) {
    let g = 1;
    if (i < fIn) g *= i / fIn;
    if (i > n - fOut) g *= (n - i) / fOut;
    L[i] *= g;
    R[i] *= g;
  }
}

function normalise(buf, peak = 0.62) {
  let max = 0;
  for (const ch of buf) for (let i = 0; i < ch.length; i++) max = Math.max(max, Math.abs(ch[i]));
  if (max === 0) return;
  const scale = peak / max;
  for (const ch of buf) for (let i = 0; i < ch.length; i++) ch[i] *= scale;
}

function encodeMp3(buf, filename, bitrate = 128) {
  const [L, R] = buf;
  const encoder = new lamejs.Mp3Encoder(2, SAMPLE_RATE, bitrate);
  const chunks = [];
  const block = 1152;
  const l16 = new Int16Array(block);
  const r16 = new Int16Array(block);
  for (let offset = 0; offset < L.length; offset += block) {
    const len = Math.min(block, L.length - offset);
    for (let i = 0; i < len; i++) {
      l16[i] = Math.max(-32768, Math.min(32767, Math.round(L[offset + i] * 32767)));
      r16[i] = Math.max(-32768, Math.min(32767, Math.round(R[offset + i] * 32767)));
    }
    const data = encoder.encodeBuffer(l16.subarray(0, len), r16.subarray(0, len));
    if (data.length) chunks.push(Buffer.from(data));
  }
  const tail = encoder.flush();
  if (tail.length) chunks.push(Buffer.from(tail));
  const target = path.join(OUT_DIR, filename);
  fs.writeFileSync(target, Buffer.concat(chunks));
  console.log(`Wrote ${filename} (${(fs.statSync(target).size / 1024).toFixed(1)} KB)`);
}

/* ------------------------------------------------------------------ */
/* 1. Happy Birthday — gentle music-box melody with warm chord pad      */
/* ------------------------------------------------------------------ */
function generateHappyBirthday() {
  const beat = 0.46;
  const buf = makeBuffer(24);
  // Melody in C major (public domain melody)
  const melody = [
    ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
    ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
    ['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
    ['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 2.4],
  ];
  let t = 0.55;
  for (const [note, beats] of melody) {
    addTone(buf, t, Math.max(0.55, beats * beat * 1.35), noteToFreq(note), 0.62, 'bell', 0.08);
    t += beats * beat;
  }
  const chords = [
    ['C3', 'E3', 'G3', 'B3'],
    ['F3', 'A3', 'C4', 'E4'],
    ['C3', 'E3', 'G3', 'C4'],
    ['G3', 'B3', 'D4', 'F4'],
    ['C3', 'E3', 'G3', 'C4'],
    ['F3', 'A3', 'C4', 'E4'],
    ['G3', 'B3', 'D4', 'G4'],
    ['C3', 'E3', 'G3', 'C4'],
  ];
  let chordTime = 0.4;
  const phraseBeats = [3, 3, 4, 4];
  let ci = 0;
  for (const p of phraseBeats) {
    addChord(buf, chordTime, p * beat + 0.6, chords[ci % chords.length], 0.24, 'pad');
    chordTime += p * beat;
    ci++;
  }
  addReverb(buf, 0.24);
  fadeEdges(buf, 0.2, 1.1);
  normalise(buf, 0.58);
  encodeMp3(buf, 'happy-birthday.mp3');
}

/* ------------------------------------------------------------------ */
/* 2. Romantic background — slow looping piano & strings                */
/* ------------------------------------------------------------------ */
function generateRomanticBackground() {
  const bar = 3.0;
  const total = bar * 16; // 48 seconds
  const buf = makeBuffer(total);
  const progression = [
    ['F3', 'A3', 'C4', 'E4'],
    ['D3', 'F3', 'A3', 'C4'],
    ['Bb2', 'D3', 'F3', 'A3'],
    ['C3', 'E3', 'G3', 'Bb3'],
    ['F3', 'A3', 'C4', 'E4'],
    ['A2', 'C3', 'E3', 'G3'],
    ['D3', 'F3', 'A3', 'C4'],
    ['G2', 'Bb2', 'D3', 'F3'],
    ['C3', 'E3', 'G3', 'Bb3'],
    ['F3', 'A3', 'C4', 'E4'],
    ['D3', 'F3', 'A3', 'C4'],
    ['Bb2', 'D3', 'F3', 'A3'],
    ['C3', 'E3', 'G3', 'C4'],
    ['A2', 'C3', 'E3', 'A3'],
    ['D3', 'F3', 'A3', 'D4'],
    ['C3', 'E3', 'G3', 'C4'],
  ];
  progression.forEach((chord, i) => {
    const start = i * bar;
    addChord(buf, start, bar + 0.25, chord, 0.26, 'pad');
    addTone(buf, start, bar * 0.95, noteToFreq(chord[0]) / 2, 0.22, 'pad', 0);
    // Gentle arpeggio
    const arp = [chord[0], chord[1], chord[2], chord[3], chord[2], chord[1]];
    arp.forEach((note, j) => {
      addTone(buf, start + j * (bar / 6), 1.15, noteToFreq(note) * 2, 0.19, 'pluck', (j % 2 ? 0.35 : -0.35));
    });
  });
  addReverb(buf, 0.22);
  fadeEdges(buf, 0.45, 0.7);
  normalise(buf, 0.42);
  encodeMp3(buf, 'romantic-background.mp3', 112);
}

/* ------------------------------------------------------------------ */
/* 3. Candle blow — soft breath whoosh + tiny chime                     */
/* ------------------------------------------------------------------ */
function generateCandleBlow() {
  const buf = makeBuffer(1.4);
  const [L, R] = buf;
  let lp = 0;
  for (let i = 0; i < L.length; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.pow(Math.sin(Math.PI * Math.min(1, t / 0.95)), 1.7);
    const cutoff = 0.035 + 0.09 * Math.sin(Math.PI * Math.min(1, t / 0.95));
    const white = Math.random() * 2 - 1;
    lp += cutoff * (white - lp);
    const v = lp * env * 0.85;
    L[i] = v * (0.95 + 0.05 * Math.sin(t * 7));
    R[i] = v * (0.95 - 0.05 * Math.sin(t * 7));
  }
  addTone(buf, 0.78, 0.6, noteToFreq('E6'), 0.12, 'bell', 0.2);
  addTone(buf, 0.88, 0.5, noteToFreq('G6'), 0.09, 'bell', -0.2);
  addReverb(buf, 0.14);
  fadeEdges(buf, 0.02, 0.12);
  normalise(buf, 0.5);
  encodeMp3(buf, 'candle-blow.mp3', 128);
}

/* ------------------------------------------------------------------ */
/* 4. Celebration — warm ascending harp shimmer + chord bloom          */
/* ------------------------------------------------------------------ */
function generateCelebration() {
  const buf = makeBuffer(4.2);
  const notes = ['C5', 'E5', 'G5', 'B5', 'C6', 'E6', 'G6', 'C7'];
  notes.forEach((note, i) => {
    addTone(buf, 0.08 + i * 0.13, 2.4 - i * 0.1, noteToFreq(note), 0.42 - i * 0.025, 'bell', (i % 2 ? 0.4 : -0.4));
  });
  addChord(buf, 0.7, 3.2, ['C3', 'G3', 'C4', 'E4', 'G4'], 0.3, 'pad');
  addChord(buf, 1.35, 2.6, ['F3', 'A3', 'C4', 'F4'], 0.18, 'pad');
  addTone(buf, 1.5, 2.4, noteToFreq('A5'), 0.2, 'bell', 0.25);
  addTone(buf, 1.75, 2.2, noteToFreq('C6'), 0.22, 'bell', -0.25);
  addReverb(buf, 0.3);
  fadeEdges(buf, 0.05, 0.8);
  normalise(buf, 0.62);
  encodeMp3(buf, 'celebration.mp3');
}

fs.mkdirSync(OUT_DIR, { recursive: true });
generateHappyBirthday();
generateRomanticBackground();
generateCandleBlow();
generateCelebration();
console.log('All audio assets generated.');
