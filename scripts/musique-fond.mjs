// Le fond musical des éclatés : notre propre musique, synthétisée, sans droits ni crédits. Une nappe chaude sur quatre
// accords (ré · si mineur · sol · la suspendu), une petite cloche douce qui égrène les notes de l'accord avec un écho, une
// basse ronde. Pas de batterie, aucun volume qui bat, rien au-dessus de 4 kHz qui compte. Elle tient en huit mesures
// réglées sur la durée du film et boucle sans couture (trois tours calculés, celui du milieu gardé).
// Né le 18/12 sur le pilote des éclatés (E90) : « une musique de fond qui passe bien avec à peu près toutes les vidéos… pour pas qu'elle
// gêne le truc et pour pas que ça laisse trop vide ».
//   node scripts/musique-fond.mjs <durée en s> [graine]   → kit/sons/fond-doux-<durée>s.wav (inscrit dans la banque)
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const DIR = path.join(ROOT, "kit", "sons");
const SR = 48000;
const DUR = +process.argv[2] || 22;
let seed = +process.argv[3] || 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const BAR = DUR / 8, BEAT = BAR / 4, LEN = Math.round(DUR * SR), TOT = LEN * 3;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

// D maj9 · B m9 · G maj9 · A sus4(add9) — two bars each
const CH = [
  { root: 38, pad: [62, 66, 69, 73, 76], arp: [74, 76, 78, 81, 78, 76] },
  { root: 35, pad: [59, 62, 66, 69, 73], arp: [71, 74, 76, 78, 76, 74] },
  { root: 31, pad: [55, 59, 62, 66, 69], arp: [71, 74, 78, 79, 78, 74] },
  { root: 33, pad: [57, 62, 64, 69, 71], arp: [69, 71, 74, 76, 74, 71] },
];
const L = new Float32Array(TOT), R = new Float32Array(TOT);

// pad: soft additive saw (harmonics 1/n^1.6, 7 of them), two voices detuned ±4 cents, long crossfades from chord to chord
for (let loop = 0; loop < 3; loop++)
  CH.forEach((c, k) => {
    const t0 = loop * DUR + k * 2 * BAR - 0.9, t1 = t0 + 2 * BAR + 1.8;
    for (const m of c.pad) for (const [det, pan] of [[-4, -0.35], [4, 0.35]]) {
      const f = hz(m) * 2 ** (det / 1200), ph0 = rnd() * 6.28;
      const n0 = Math.max(0, Math.round(t0 * SR)), n1 = Math.min(TOT, Math.round(t1 * SR));
      for (let n = n0; n < n1; n++) {
        const t = n / SR - t0, d = t1 - t0, env = Math.min(1, t / 1.2, (d - t) / 1.2) ** 2;
        let v = 0; for (let h = 1; h <= 7; h++) { if (f * h > 3500) break; v += Math.sin(ph0 * h + 2 * Math.PI * f * h * (n / SR)) / h ** 1.6; }
        v *= 0.05 * env; L[n] += v * (1 - pan); R[n] += v * (1 + pan);
      }
    }
  });
// bass: a round sine and its octave, one note per chord
for (let loop = 0; loop < 3; loop++)
  CH.forEach((c, k) => {
    const t0 = loop * DUR + k * 2 * BAR - 0.3, t1 = t0 + 2 * BAR + 0.6, f = hz(c.root + 12);
    for (let n = Math.max(0, Math.round(t0 * SR)); n < Math.min(TOT, Math.round(t1 * SR)); n++) {
      const t = n / SR - t0, d = t1 - t0, env = Math.min(1, t / 0.25, (d - t) / 0.6);
      const v = 0.16 * env * (Math.sin(2 * Math.PI * f * n / SR) + 0.35 * Math.sin(4 * Math.PI * f * n / SR));
      L[n] += v; R[n] += v;
    }
  });
// bell: one soft note on each beat, walking the chord's tones; a little FM, a slow decay
const notes = [];
for (let loop = 0; loop < 3; loop++)
  for (let b = 0; b < 32; b++) {
    const c = CH[Math.floor(b / 8)], m = c.arp[b % c.arp.length];
    notes.push({ t: loop * DUR + b * BEAT + (b % 2 ? 0.012 : 0), f: hz(m), a: 0.5 + 0.25 * (b % 4 === 0) + 0.1 * rnd(), pan: (b % 2 ? 0.3 : -0.3) });
  }
const BL = new Float32Array(TOT), BR = new Float32Array(TOT);
for (const { t, f, a, pan } of notes) {
  const n0 = Math.round(t * SR);
  for (let i = 0; i < Math.round(1.6 * SR) && n0 + i < TOT; i++) {
    const tt = i / SR, idx = 1.2 * Math.exp(-tt / 0.18);
    const v = a * 0.11 * Math.sin(2 * Math.PI * f * tt + idx * Math.sin(2 * Math.PI * 2 * f * tt)) * Math.min(1, tt / 0.004) * Math.exp(-tt / 0.5);
    BL[n0 + i] += v * (1 - pan); BR[n0 + i] += v * (1 + pan);
  }
}
// the bell's echo: dotted eighth, ping-pong, feedback 0.35, darkened at each repeat
{
  const d = Math.round(0.75 * BEAT * SR); let lpL = 0, lpR = 0;
  for (let n = d; n < TOT; n++) {
    lpL = 0.6 * lpL + 0.4 * BR[n - d]; lpR = 0.6 * lpR + 0.4 * BL[n - d];
    BL[n] += 0.35 * lpL; BR[n] += 0.35 * lpR;
  }
}
for (let n = 0; n < TOT; n++) { L[n] += BL[n]; R[n] += BR[n]; }
// a small room around it all (Schroeder: four combs, two all-passes), wet 25 %
function reverb(x, off) {
  const C = [1557, 1617, 1491, 1422].map((v) => Math.round((v + off) * SR / 44100)), A = [225, 556].map((v) => Math.round(v * SR / 44100));
  const y = new Float32Array(x.length);
  for (const c of C) { const b = new Float32Array(c); let i = 0, lp = 0; for (let n = 0; n < x.length; n++) { const o = b[i]; lp = 0.75 * o + 0.25 * lp; b[i] = x[n] + 0.8 * lp; y[n] += o / 4; i = (i + 1) % c; } }
  for (const a of A) { const b = new Float32Array(a); let i = 0; for (let n = 0; n < y.length; n++) { const o = b[i], v = y[n]; b[i] = v + 0.5 * o; y[n] = o - 0.5 * v; i = (i + 1) % a; } }
  return y;
}
const wl = reverb(L, 0), wr = reverb(R, 23);
// the middle turn, normalised to −6 dBFS
const out = new Float32Array(LEN * 2); let pk = 1e-9;
for (let i = 0; i < LEN; i++) { const n = LEN + i; out[2 * i] = L[n] * 0.8 + wl[n] * 0.3; out[2 * i + 1] = R[n] * 0.8 + wr[n] * 0.3; pk = Math.max(pk, Math.abs(out[2 * i]), Math.abs(out[2 * i + 1])); }
for (let i = 0; i < out.length; i++) out[i] *= 0.5 / pk;
const id = `fond-doux-${DUR}s`;
const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", path.join(DIR, `${id}.wav`)], { input: Buffer.from(out.buffer) });
if (r.status !== 0) { console.error(r.stderr.toString()); process.exit(1); }
const bank = JSON.parse(fs.readFileSync(path.join(DIR, "banque.json"), "utf8"));
const row = { id, duree: DUR, prompt: `synthétisé (scripts/musique-fond.mjs ${DUR}) : fond musical doux, ré · si m · sol · la sus, ${(240 / BAR).toFixed(1)} bpm, huit mesures, boucle exacte`, famille: "doux", image: "tout le film, sous les sons" };
const k = bank.sons.findIndex((s) => s.id === id); if (k >= 0) bank.sons[k] = row; else bank.sons.push(row);
fs.writeFileSync(path.join(DIR, "banque.json"), JSON.stringify(bank, null, 2) + "\n");
console.log(`✓ ${id} · ${(240 / BAR).toFixed(1)} bpm · boucle de ${DUR} s → kit/sons/${id}.wav`);
