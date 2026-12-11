#!/usr/bin/env node
/**
 * Brand-Neutral 120 BPM Commercial TVC Master Audio Engine
 * Mixes a crisp 22.0s commercial groove (sidechained Rhodes + pluck + punchy pop drums)
 * with up to 5 pure native Google Flow Omni ASMR foley tracks using smart ducking.
 *
 * Usage:
 *   node build_master_audio.mjs --audioDir <dir> --outWav <path> [--mood bright|warm|crisp]
 *
 * Expected optional foley wavs inside --audioDir (16-bit stereo 44.1kHz):
 *   s3_foley.wav (4.0s), s4_foley.wav (6.0s), s5_foley.wav (8.0s),
 *   s6a_foley.wav (10.0s), s6b_foley.wav (12.0s)
 */
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const out = {mood: 'bright'};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i].startsWith('--') && i + 1 < argv.length) {
      out[argv[i].slice(2)] = argv[++i];
    }
  }
  return out;
}

const args = parseArgs(process.argv);
if (!args.audioDir || !args.outWav) {
  console.error('Usage: node build_master_audio.mjs --audioDir <dir> --outWav <path> [--mood bright|warm|crisp]');
  process.exit(1);
}

const SR = 44100;
const DURATION = 22.0;
const TOTAL_SAMPLES = Math.floor(SR * DURATION);
const BPM = 120;
const BEAT = 60 / BPM; // 0.50s

const MOODS = {
  // Sunny fruity/tea commercial vibe (F Major)
  bright: {
    chords: [
      [58, 62, 65, 69],
      [60, 64, 67, 70, 74],
      [57, 60, 64, 67],
      [57, 62, 65, 69, 72],
    ],
    bass: [46, 48, 45, 50],
    introChord: [53, 57, 60, 64, 67],
    outroChord: [53, 57, 60, 64, 67, 72],
    outroBass: 41,
    melodyShift: 0,
  },
  // Warm roasted coffee / caramel / bakery vibe (Eb Major)
  warm: {
    chords: [
      [56, 60, 63, 67],
      [58, 62, 65, 68, 72],
      [55, 58, 62, 65],
      [55, 60, 63, 67, 70],
    ],
    bass: [44, 46, 43, 48],
    introChord: [51, 55, 58, 62, 65],
    outroChord: [51, 55, 58, 62, 65, 70],
    outroBass: 39,
    melodyShift: -2,
  },
  // Crisp minimalist tech / skincare / sparkling vibe (G Major)
  crisp: {
    chords: [
      [60, 64, 67, 71],
      [62, 66, 69, 72, 76],
      [59, 62, 66, 69],
      [59, 64, 67, 71, 74],
    ],
    bass: [48, 50, 47, 52],
    introChord: [55, 59, 62, 66, 69],
    outroChord: [55, 59, 62, 66, 69, 74],
    outroBass: 43,
    melodyShift: 2,
  },
};

const mood = MOODS[args.mood] || MOODS.bright;

const bufL = new Float32Array(TOTAL_SAMPLES);
const bufR = new Float32Array(TOTAL_SAMPLES);
const bgmL = new Float32Array(TOTAL_SAMPLES);
const bgmR = new Float32Array(TOTAL_SAMPLES);
const drumL = new Float32Array(TOTAL_SAMPLES);
const drumR = new Float32Array(TOTAL_SAMPLES);

let seed = 20261210;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}
function midiToHz(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function readWavStereo(filePath) {
  const b = fs.readFileSync(filePath);
  let off = 12;
  while (off < b.length - 8) {
    const id = b.toString('ascii', off, off + 4);
    const sz = b.readUInt32LE(off + 4);
    if (id === 'data') {
      off += 8;
      const frames = Math.floor(sz / 4);
      const L = new Float32Array(frames);
      const R = new Float32Array(frames);
      for (let i = 0; i < frames; i++) {
        L[i] = b.readInt16LE(off + i * 4) / 32768;
        R[i] = b.readInt16LE(off + i * 4 + 2) / 32768;
      }
      return {L, R, frames};
    }
    off += 8 + sz;
  }
  throw new Error('No data chunk in ' + filePath);
}

function addRhodesChord(startSec, durSec, midiNotes, gain = 0.14) {
  const s0 = Math.floor(startSec * SR);
  const len = Math.floor(durSec * SR);
  for (let nIdx = 0; nIdx < midiNotes.length; nIdx++) {
    const f = midiToHz(midiNotes[nIdx]);
    const pan = -0.35 + (nIdx / Math.max(1, midiNotes.length - 1)) * 0.7;
    const gL = gain * Math.cos((pan + 1) * Math.PI * 0.25);
    const gR = gain * Math.sin((pan + 1) * Math.PI * 0.25);
    for (let i = 0; i < len && s0 + i < TOTAL_SAMPLES; i++) {
      const t = i / SR;
      const atk = Math.min(1, t / 0.015);
      const dec = Math.exp(-t * 1.45);
      const rel = i > len - SR * 0.08 ? Math.max(0, (len - i) / (SR * 0.08)) : 1;
      const env = atk * dec * rel;
      const tine = Math.sin(2 * Math.PI * f * 3 * t) * Math.exp(-t * 18) * 0.18;
      const body =
        Math.sin(2 * Math.PI * f * t) * 0.78 +
        Math.sin(2 * Math.PI * f * 2 * t) * 0.16 * Math.exp(-t * 2.5);
      const v = (body + tine) * env * (1 + 0.06 * Math.sin(2 * Math.PI * 4.0 * t));
      bgmL[s0 + i] += v * gL;
      bgmR[s0 + i] += v * gR;
    }
  }
}

function addPluck(startSec, midi, gain = 0.15, pan = 0) {
  const s0 = Math.floor(startSec * SR);
  const len = Math.floor(0.45 * SR);
  const f = midiToHz(midi);
  const gL = gain * Math.cos((pan + 1) * Math.PI * 0.25);
  const gR = gain * Math.sin((pan + 1) * Math.PI * 0.25);
  for (let i = 0; i < len && s0 + i < TOTAL_SAMPLES; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 9.5);
    const click = Math.sin(2 * Math.PI * f * 4 * t) * Math.exp(-t * 55) * 0.25;
    const tone = Math.sin(2 * Math.PI * f * t) * 0.8 + Math.sin(2 * Math.PI * f * 2 * t) * 0.22 * Math.exp(-t * 14);
    bgmL[s0 + i] += (tone + click) * env * gL;
    bgmR[s0 + i] += (tone + click) * env * gR;
  }
}

function addBass(startSec, durSec, midi, gain = 0.25) {
  const s0 = Math.floor(startSec * SR);
  const len = Math.floor(durSec * SR);
  const f = midiToHz(midi);
  for (let i = 0; i < len && s0 + i < TOTAL_SAMPLES; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.008) * Math.exp(-t * 2.8) * (i > len - SR * 0.03 ? Math.max(0, (len - i) / (SR * 0.03)) : 1);
    const v =
      (Math.sin(2 * Math.PI * f * t) * 0.78 +
        Math.sin(2 * Math.PI * f * 2 * t) * 0.22 * Math.exp(-t * 6) +
        Math.tanh(Math.sin(2 * Math.PI * f * t) * 1.8) * 0.15) *
      env *
      gain;
    bgmL[s0 + i] += v;
    bgmR[s0 + i] += v;
  }
}

function addKick(startSec, gain = 0.52) {
  const s0 = Math.floor(startSec * SR);
  const len = Math.floor(0.24 * SR);
  let phase = 0;
  for (let i = 0; i < len && s0 + i < TOTAL_SAMPLES; i++) {
    const t = i / SR;
    phase += (2 * Math.PI * (48 + 135 * Math.exp(-t * 36))) / SR;
    const env = Math.exp(-t * 14.5) * Math.min(1, t / 0.002);
    const click = Math.exp(-t * 140) * 0.28 * Math.sin(2 * Math.PI * 1600 * t);
    const v = (Math.sin(phase) * env + click) * gain;
    drumL[s0 + i] += v;
    drumR[s0 + i] += v;
  }
}

function addClap(startSec, gain = 0.24) {
  const s0 = Math.floor(startSec * SR);
  const len = Math.floor(0.18 * SR);
  let lp = 0;
  for (let i = 0; i < len && s0 + i < TOTAL_SAMPLES; i++) {
    const t = i / SR;
    const env = Math.min(1, Math.exp(-Math.pow(t / 0.008, 2)) * 0.7 + Math.exp(-Math.pow((t - 0.011) / 0.009, 2)) * 0.8 + Math.exp(-t * 24));
    const n = rand();
    lp = lp * 0.45 + n * 0.55;
    const v = (n - lp * 0.65) * env * gain;
    drumL[s0 + i] += v * 0.96;
    drumR[s0 + i] += v * 1.04;
  }
}

function addHat(startSec, gain = 0.09, open = false, pan = 0.15) {
  const s0 = Math.floor(startSec * SR);
  const len = Math.floor((open ? 0.16 : 0.055) * SR);
  const decay = open ? 20 : 68;
  let prev = 0;
  const gL = gain * Math.cos((pan + 1) * Math.PI * 0.25);
  const gR = gain * Math.sin((pan + 1) * Math.PI * 0.25);
  for (let i = 0; i < len && s0 + i < TOTAL_SAMPLES; i++) {
    const t = i / SR;
    const n = rand();
    const hp = n - prev * 0.85;
    prev = n;
    const v = hp * Math.exp(-t * decay);
    drumL[s0 + i] += v * gL;
    drumR[s0 + i] += v * gR;
  }
}

function addRiser(startSec, durSec, gain = 0.16) {
  const s0 = Math.floor(startSec * SR);
  const len = Math.floor(durSec * SR);
  let y1 = 0, y2 = 0;
  for (let i = 0; i < len && s0 + i < TOTAL_SAMPLES; i++) {
    const u = i / len;
    const env = Math.pow(u, 2.2) * (u > 0.94 ? (1 - u) / 0.06 : 1);
    const alpha = 0.04 + 0.55 * u * u;
    y1 += alpha * (rand() - y1);
    y2 += alpha * (y1 - y2);
    const v = (y1 - y2 * 0.5) * env * gain;
    drumL[s0 + i] += v * (0.9 + 0.15 * Math.sin(u * 12));
    drumR[s0 + i] += v * (0.9 - 0.15 * Math.sin(u * 12));
  }
}

function addChime(startSec, midi, gain = 0.11) {
  const s0 = Math.floor(startSec * SR);
  const len = Math.floor(2.2 * SR);
  const f = midiToHz(midi);
  for (let i = 0; i < len && s0 + i < TOTAL_SAMPLES; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.005) * Math.exp(-t * 2.1);
    const v =
      (Math.sin(2 * Math.PI * f * t) * 0.65 +
        Math.sin(2 * Math.PI * f * 2 * t) * 0.25 * Math.exp(-t * 3) +
        Math.sin(2 * Math.PI * f * 3.01 * t) * 0.1 * Math.exp(-t * 6)) *
      env *
      gain;
    bgmL[s0 + i] += v * 0.9;
    bgmR[s0 + i] += v * 1.1;
  }
}

const ms = mood.melodyShift;
// S1 (0-2s) Intro shimmer + riser
addRhodesChord(0.0, 2.0, mood.introChord, 0.11);
addPluck(0.0, 77 + ms, 0.10, -0.3);
addPluck(0.5, 76 + ms, 0.09, 0.3);
addPluck(1.0, 72 + ms, 0.10, -0.2);
addPluck(1.5, 74 + ms, 0.11, 0.25);
addRiser(1.35, 0.65, 0.18);

const MELODY = [
  [0.0, 77, -0.25],
  [0.75, 74, 0.25],
  [1.5, 72, -0.2],
  [2.0, 76, 0.3],
  [2.75, 74, -0.15],
  [3.25, 72, 0.2],
  [3.5, 74, 0.0],
];

for (let bar = 1; bar <= 8; bar++) {
  const barStart = bar * 2.0;
  const cIdx = (bar - 1) % 4;
  const isClimax = bar >= 7;

  addRhodesChord(barStart, 1.0, mood.chords[cIdx], isClimax ? 0.15 : 0.13);
  if (bar < 8) addRhodesChord(barStart + 1.25, 0.72, mood.chords[cIdx], 0.10);

  const root = mood.bass[cIdx];
  addBass(barStart, 0.42, root, 0.25);
  addBass(barStart + 0.75, 0.35, root + 7, 0.20);
  if (bar < 8) {
    addBass(barStart + 1.0, 0.42, root, 0.24);
    addBass(barStart + 1.625, 0.32, root + 12, 0.18);
  }

  for (const [bOff, note, pan] of MELODY) {
    const t = barStart + bOff * BEAT;
    if (t >= 16.85) continue;
    const lift = bar === 5 || bar === 6 ? 2 : 0;
    addPluck(t, note + ms + lift, isClimax ? 0.17 : 0.14, pan);
  }

  const maxBeats = bar === 8 ? 2 : 4;
  for (let b = 0; b < maxBeats; b++) {
    const bt = barStart + b * BEAT;
    addKick(bt, isClimax ? 0.56 : 0.50);
    if (b === 1 || b === 3) addClap(bt, isClimax ? 0.28 : 0.23);
    addHat(bt, 0.055, false, -0.2);
    addHat(bt + 0.135, 0.045, false, 0.25);
    addHat(bt + 0.25, 0.095, b === 3, 0.15);
    addHat(bt + 0.385, isClimax ? 0.075 : 0.05, false, -0.25);
  }
}

addRiser(9.6, 0.4, 0.14);
addRiser(11.65, 0.35, 0.20);
addRiser(13.65, 0.35, 0.18);
addRiser(16.55, 0.45, 0.26);

// S8 (17-22s) Warm memorable landing
addKick(17.0, 0.42);
addRhodesChord(17.0, 4.6, mood.outroChord, 0.15);
addBass(17.0, 2.4, mood.outroBass, 0.22);
addChime(17.0, 81 + ms, 0.11);
addChime(17.25, 84 + ms, 0.10);
addChime(17.5, 89 + ms, 0.11);
addPluck(18.0, 77 + ms, 0.09, -0.2);
addPluck(18.5, 76 + ms, 0.08, 0.2);
addPluck(19.0, 72 + ms, 0.09, 0.0);

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const t = i / SR;
  const sc = t >= 2.0 && t < 17.0 ? 0.58 + 0.42 * Math.min(1, ((t - 2.0) % BEAT) / 0.14) : 1.0;
  bgmL[i] *= sc;
  bgmR[i] *= sc;
}

const d1 = Math.floor(0.0297 * SR);
const d2 = Math.floor(0.0371 * SR);
const revL = new Float32Array(TOTAL_SAMPLES);
const revR = new Float32Array(TOTAL_SAMPLES);
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  revL[i] = bgmL[i] + (i >= d1 ? revL[i - d1] * 0.32 : 0);
  revR[i] = bgmR[i] + (i >= d2 ? revR[i - d2] * 0.32 : 0);
}

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const t = i / SR;
  const endFade = t > 21.1 ? Math.max(0, (22.0 - t) / 0.9) : 1.0;
  bufL[i] = (bgmL[i] * 0.82 + revL[i] * 0.18 + drumL[i]) * endFade;
  bufR[i] = (bgmR[i] * 0.82 + revR[i] * 0.18 + drumR[i]) * endFade;
}

const FOLEY_SLOTS = [
  {file: 's3_foley.wav', startSec: 4.0, durSec: 2.0, gain: 2.35, duck: 0.72},
  {file: 's4_foley.wav', startSec: 6.0, durSec: 2.0, gain: 2.15, duck: 0.76},
  {file: 's5_foley.wav', startSec: 8.0, durSec: 2.0, gain: 2.35, duck: 0.72},
  {file: 's6a_foley.wav', startSec: 10.0, durSec: 2.0, gain: 2.50, duck: 0.76},
  {file: 's6b_foley.wav', startSec: 12.0, durSec: 2.0, gain: 2.25, duck: 0.76},
];

let mixedCount = 0;
for (const tr of FOLEY_SLOTS) {
  const p = path.join(args.audioDir, tr.file);
  if (!fs.existsSync(p)) continue;
  const wav = readWavStereo(p);
  const s0 = Math.floor(tr.startSec * SR);
  const len = Math.min(wav.frames, Math.floor(tr.durSec * SR));
  const fadeSamples = Math.floor(0.06 * SR);
  for (let i = 0; i < len && s0 + i < TOTAL_SAMPLES; i++) {
    let env = 1.0;
    if (i < fadeSamples) env = i / fadeSamples;
    else if (i > len - fadeSamples) env = (len - i) / fadeSamples;
    const duckFactor = 1 - (1 - tr.duck) * env;
    bufL[s0 + i] = bufL[s0 + i] * duckFactor + wav.L[i] * tr.gain * env;
    bufR[s0 + i] = bufR[s0 + i] * duckFactor + wav.R[i] * tr.gain * env;
  }
  mixedCount++;
}

let peak = 0;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  peak = Math.max(peak, Math.abs(bufL[i]), Math.abs(bufR[i]));
}
const preGain = peak > 0 ? Math.min(1.6, 0.92 / peak) : 1.0;

const pcm = Buffer.alloc(44 + TOTAL_SAMPLES * 4);
pcm.write('RIFF', 0);
pcm.writeUInt32LE(36 + TOTAL_SAMPLES * 4, 4);
pcm.write('WAVE', 8);
pcm.write('fmt ', 12);
pcm.writeUInt32LE(16, 16);
pcm.writeUInt16LE(1, 20);
pcm.writeUInt16LE(2, 22);
pcm.writeUInt32LE(SR, 24);
pcm.writeUInt32LE(SR * 4, 28);
pcm.writeUInt16LE(4, 32);
pcm.writeUInt16LE(16, 34);
pcm.write('data', 36);
pcm.writeUInt32LE(TOTAL_SAMPLES * 4, 40);

for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const l = Math.tanh(bufL[i] * preGain * 1.15) * 0.92;
  const r = Math.tanh(bufR[i] * preGain * 1.15) * 0.92;
  pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(l * 32767))), 44 + i * 4);
  pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(r * 32767))), 44 + i * 4 + 2);
}

fs.mkdirSync(path.dirname(args.outWav), {recursive: true});
fs.writeFileSync(args.outWav, pcm);
console.log(`Master audio ready: ${args.outWav} (mood=${args.mood}, foleyTracks=${mixedCount}, preGain=${preGain.toFixed(2)})`);
