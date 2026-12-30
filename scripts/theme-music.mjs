// Composes the site's own background music, so nobody else holds rights to it: node scripts/theme-music.mjs (needs ffmpeg).
// Every sound is calculated here: no samples, no loops. 96 bpm, 24 bars, E minor. Writes public/audio/bt-theme.m4a.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RATE = 44100, BEAT = 60 / 96, BAR = BEAT * 4, STEP = BEAT / 4, BARS = 24;
const LENGTH = Math.round((BARS * BAR + 1.2) * RATE);
const bus = () => [new Float32Array(LENGTH), new Float32Array(LENGTH)];
const drums = bus(), music = bus(), bass = bus(), send = bus();
let seed = 7;
const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
const hz = (note) => 440 * 2 ** ((note - 69) / 12);
// Swing: every second sixteenth comes a little late.
const at = (bar, step) => bar * BAR + step * STEP + (step % 2 ? STEP * 0.16 : 0);

function play(target, start, seconds, voice, gain = 1, pan = 0, wet = 0) {
  const from = Math.round(start * RATE), size = Math.round(seconds * RATE);
  const left = Math.cos((pan + 1) * Math.PI / 4) * gain, right = Math.sin((pan + 1) * Math.PI / 4) * gain;
  for (let i = 0; i < size && from + i < LENGTH; i++) {
    const value = voice(i / RATE, i) * Math.min(1, (size - i) / 200);
    target[0][from + i] += value * left; target[1][from + i] += value * right;
    if (wet) { send[0][from + i] += value * left * wet; send[1][from + i] += value * right * wet; }
  }
}
/** State-variable filter; returns [low, band, high]. */
function filter() {
  let low = 0, band = 0;
  return (input, cutoff, damping = 1) => {
    const f = 2 * Math.sin(Math.PI * Math.min(cutoff, 7000) / RATE);
    let high = 0;
    for (let k = 0; k < 2; k++) { low += f * band * 0.5; high = input - low - damping * band; band += f * high * 0.5; }
    return [low, band, high];
  };
}

const kick = (t, gain = 1) => { let phase = 0; play(drums, t, 0.42, (x) => { phase += (46 + 120 * Math.exp(-x * 34)) / RATE; return Math.tanh(1.7 * Math.sin(2 * Math.PI * phase)) * Math.exp(-x * 8) + random() * 0.25 * Math.exp(-x * 400); }, gain * 0.85); };
const stomp = (t, gain = 1) => { const f = filter(); let phase = 0; play(drums, t, 0.4, (x) => { phase += (58 + 50 * Math.exp(-x * 30)) / RATE; return Math.sin(2 * Math.PI * phase) * Math.exp(-x * 11) + f(random(), 320)[0] * 1.6 * Math.exp(-x * 20); }, gain * 0.8, 0, 0.18); };
const clap = (t, gain = 1) => { for (const [late, pan] of [[0, -0.35], [0.009, 0.35], [0.019, 0]]) { const f = filter(); play(drums, t + late, 0.24, (x) => f(random(), 1500, 0.7)[1] * (Math.exp(-x * 90) + 0.5 * Math.exp(-x * 19)), gain * 0.5, pan, 0.4); } };
const hat = (t, gain = 1, open = false) => { const f = filter(); play(drums, t, open ? 0.24 : 0.07, (x) => f(random(), 7000, 1.2)[2] * Math.exp(-x * (open ? 15 : 75)), gain * 0.11, 0.25); };
/** A basketball on a wooden floor: a short low thud with the hollow ring of the ball. */
const ball = (t, gain = 1, pan = 0) => { const f = filter(); let phase = 0; play(drums, t, 0.3, (x) => { phase += (92 + 70 * Math.exp(-x * 60)) / RATE; return Math.sin(2 * Math.PI * phase) * Math.exp(-x * 17) + 0.22 * Math.sin(2 * Math.PI * 415 * x) * Math.exp(-x * 30) + f(random(), 900)[1] * 0.7 * Math.exp(-x * 110); }, gain * 0.7, pan, 0.3); };
const sub = (t, note, seconds, gain = 1) => { let phase = 0; play(bass, t, seconds, (x) => { phase += hz(note) * (1 + 0.5 * Math.exp(-x * 45)) / RATE; return Math.tanh(2.8 * Math.sin(2 * Math.PI * phase)) * Math.min(1, x * 200) * Math.exp(-x * 1.5); }, gain * 0.3); };

/** Several slightly detuned saws through a filter that opens and closes: brass when short, a pad when long. */
function saws(t, notes, seconds, { gain, bright, attack, decay, sustain, wet, wide = 0.5 }) {
  notes.forEach((note, n) => {
    for (const side of [-1, 1]) {
      const f = filter(), detune = [0.994, 1, 1.0055], phases = detune.map(() => Math.abs(random()));
      const release = Math.min(0.14, seconds / 3);
      play(music, t, seconds, (x) => {
        let sum = 0;
        detune.forEach((d, k) => { const step = hz(note) * d * (1 + side * 0.0009) / RATE; phases[k] = (phases[k] + step) % 1; let v = 2 * phases[k] - 1; const p = phases[k]; if (p < step) v -= -((1 - p / step) ** 2); else if (p > 1 - step) v -= (1 - (1 - p) / step) ** 2; sum += v; });
        const level = Math.min(1, x / attack) * (sustain + (1 - sustain) * Math.exp(-x * decay)) * Math.min(1, (seconds - x) / release);
        return f(sum / 3, 260 + bright * level, 0.9)[0] * level;
      }, gain / Math.sqrt(notes.length), side * (wide - n * 0.08), wet);
    }
  });
}
const brass = (t, notes, seconds, gain = 1) => saws(t, notes, seconds, { gain: 0.3 * gain, bright: 3600, attack: 0.018, decay: 6, sustain: 0.55, wet: 0.3 });
const pad = (t, notes, gain = 1) => saws(t, notes, BAR * 1.02, { gain: 0.13 * gain, bright: 900, attack: 0.35, decay: 1, sustain: 0.9, wet: 0.5, wide: 0.9 });
const bell = (t, note, gain = 1, pan = 0) => play(music, t, 1.1, (x) => Math.sin(2 * Math.PI * hz(note) * x + 1.6 * Math.exp(-x * 7) * Math.sin(2 * Math.PI * hz(note) * 2 * x)) * Math.exp(-x * 4.2) * Math.min(1, x * 400), gain * 0.12, pan, 0.6);

// Em C G D, one bar each.
const CHORDS = [[52, 59, 64, 67], [48, 60, 64, 67], [55, 59, 62, 67], [50, 57, 62, 66]];
const ROOTS = [28, 36, 31, 38];
const HOOK = [[[0, 76], [3, 79], [6, 78], [8, 76], [11, 74], [14, 71]], [[0, 72], [3, 76], [6, 79], [10, 76]], [[0, 74], [3, 79], [6, 83], [8, 81], [11, 79], [14, 78]], [[0, 78], [4, 74], [8, 69], [12, 74]]];

for (let bar = 0; bar < BARS; bar++) {
  const chord = CHORDS[bar % 4], root = ROOTS[bar % 4];
  const intro = bar < 4, stop = bar >= 12 && bar < 16, full = !intro && !stop, last = bar >= 16;
  pad(at(bar, 0), chord.map((note) => note + 12), intro ? 1.3 : 0.9);

  if (intro || stop) {
    for (const [step, gain, pan] of [[0, 1, -0.3], [3, 0.6, 0.3], [6, 0.8, -0.3], [10, 0.9, 0.3], [12, 0.45, 0], [13, 0.4, 0], [14, 0.5, 0]]) if (bar > 0 || step !== 3) ball(at(bar, step), gain, pan);
    if (bar % 4 >= 2 || stop) { stomp(at(bar, 0)); stomp(at(bar, 2), 0.9); clap(at(bar, 4), 1); stomp(at(bar, 8)); stomp(at(bar, 10), 0.9); clap(at(bar, 12), 1); }
  }
  if (full) {
    for (const step of bar % 2 ? [0, 6, 7, 10] : [0, 3, 8, 10]) kick(at(bar, step), step ? 0.85 : 1);
    for (const step of [4, 12]) { clap(at(bar, step), 1.1); stomp(at(bar, step), 0.45); }
    for (let step = 0; step < 16; step++) hat(at(bar, step), step % 4 === 2 ? 1.2 : step % 2 ? 0.5 : 0.8, step === 14 && bar % 2 === 1);
    if (bar % 4 === 3) for (const [step, gain] of [[13, 0.5], [14, 0.7], [15, 0.9]]) clap(at(bar, step), gain * 0.7);
    for (const [step, length] of [[0, 3], [3, 3], [8, 2], [10, 5]]) sub(at(bar, step), root, length * STEP * 1.05, step ? 0.85 : 1);
    const top = chord.slice(1).map((note) => note + (last ? 12 : 0));
    for (const [step, length] of bar % 4 === 3 ? [[0, 2], [3, 2], [6, 2], [8, 6]] : [[0, 2.4], [3, 1.6], [6, 3]]) brass(at(bar, step), last ? [...chord.slice(1), ...top.slice(1)] : top, length * STEP, step ? 0.85 : 1);
  }
  if (last || (bar >= 8 && bar < 12)) for (const [step, note] of HOOK[bar % 4]) bell(at(bar, step), note, 1, step % 4 ? 0.3 : -0.3);
  if (stop) for (const [step, note] of HOOK[bar % 4].slice(0, 3)) bell(at(bar, step), note, 0.7, 0.2);
}

// A small hall: eight combs into two all-passes per side.
const room = send.map((input, side) => {
  let out = new Float32Array(LENGTH);
  for (const size of [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617]) {
    const line = new Float32Array(size + side * 23); let k = 0, soft = 0;
    for (let i = 0; i < LENGTH; i++) { const y = line[k]; soft = y * 0.72 + soft * 0.28; line[k] = input[i] * 0.11 + soft * 0.83; k = (k + 1) % line.length; out[i] += y; }
  }
  for (const size of [556, 225]) { const line = new Float32Array(size + side * 23); let k = 0; const next = new Float32Array(LENGTH); for (let i = 0; i < LENGTH; i++) { const y = line[k]; line[k] = out[i] + y * 0.5; next[i] = y - out[i] * 0.5; k = (k + 1) % line.length; } out = next; }
  return out;
});

// The chords step back a little under every kick.
const duck = new Float32Array(LENGTH).fill(1);
for (let bar = 4; bar < BARS; bar++) if (bar < 12 || bar >= 16) for (const step of bar % 2 ? [0, 6, 10] : [0, 3, 8, 10]) { const from = Math.round(at(bar, step) * RATE); for (let i = 0; i < RATE * 0.22 && from + i < LENGTH; i++) duck[from + i] = Math.min(duck[from + i], 1 - 0.45 * Math.exp(-i / RATE * 14)); }

const pcm = Buffer.alloc(LENGTH * 8);
for (let i = 0; i < LENGTH; i++) for (const side of [0, 1]) pcm.writeFloatLE(Math.tanh((drums[side][i] * 0.8 + bass[side][i] + (music[side][i] * 1.45 + room[side][i] * 0.8) * duck[i]) * 0.8), (i * 2 + side) * 4);
const raw = join(tmpdir(), "bt-theme.f32");
writeFileSync(raw, pcm);
mkdirSync("public/audio", { recursive: true });
execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "f32le", "-ar", RATE, "-ac", 2, "-i", raw, "-af", "highpass=f=28,loudnorm=I=-17:TP=-1.5:LRA=9,aresample=44100", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "public/audio/bt-theme.m4a"].map(String));
rmSync(raw);
