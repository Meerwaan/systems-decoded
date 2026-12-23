// La famille « doux » de la banque (kit/sons/doux-*.wav) : des sons simples, synthétisés, qui illustrent un geste
// sans chercher le réalisme — un toc quand ça se pose, un cliquet quand ça se dévisse, un whoosh quand ça s'envole,
// une découpe, un plic, des bulles. Doux par construction : rien au-dessus de 5 kHz, aucune attaque sèche, aucun
// frottement, aucun volume qui bat. Né le 18/12 sur le pilote des éclatés (E90) (« faut basique… faut juste que ce soit agréable »).
//   node scripts/sons-doux.mjs [--only doux-crepite,doux-pousse]   écrit les fichiers et les inscrit dans kit/sons/banque.json (famille "doux")
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const DIR = path.join(ROOT, "kit", "sons");
const SR = 48000;
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const noise = () => rnd() * 2 - 1;

function lp1(fc) { const a = Math.exp(-2 * Math.PI * fc / SR); let y = 0; return (x) => (y = (1 - a) * x + a * y); }
function bp() {
  // RBJ band-pass (constant peak), coefficients recomputed each sample: the centre may move
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return (x, fc, q) => {
    const w = 2 * Math.PI * fc / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al;
    const b0 = al / a0, b2 = -al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0;
    const y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y;
  };
}
const buf = (dur) => [new Float32Array(Math.round(dur * SR)), new Float32Array(Math.round(dur * SR))];
function finish([L, R], peak = 0.5, fadeMs = 3) {
  let m = 1e-9; for (let i = 0; i < L.length; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i]));
  const g = peak / m, fo = Math.round(fadeMs * SR / 1000);
  for (let i = 0; i < L.length; i++) {
    let e = 1; if (L.length - 1 - i < fo) e = (L.length - 1 - i) / fo;
    L[i] *= g * e; R[i] *= g * e;
  }
  return [L, R];
}

// ── the sounds ──
function toc(f0 = 210) {             // something settles: a round, wooden "tock", no ring
  const [L, R] = buf(0.3), lp = lp1(2500); let ph = 0, ph2 = 0;
  for (let i = 0; i < L.length; i++) {
    const t = i / SR, f = f0 * (1 + 0.5 * Math.exp(-t / 0.012));
    ph += 2 * Math.PI * f / SR; ph2 += 2 * Math.PI * f * 2.4 / SR;
    const a = Math.min(1, t / 0.0008);
    const v = a * (Math.sin(ph) * Math.exp(-t / 0.05) + 0.3 * Math.sin(ph2) * Math.exp(-t / 0.022)) + 0.25 * lp(noise()) * Math.exp(-t / 0.0025);
    L[i] = R[i] = v;
  }
  return finish([L, R]);
}
function ticInto(L, R, at, f = 1150, amp = 1, pan = 0) { // one small click: a tiny tap, a little body, never a needle
  const lp = lp1(3200); let ph = 0, pb = 0;
  for (let i = 0; i < Math.round(0.06 * SR); i++) {
    const n = Math.round(at * SR) + i; if (n >= L.length) break;
    const t = i / SR; ph += 2 * Math.PI * f / SR; pb += 2 * Math.PI * f * 0.45 / SR;
    const a = Math.min(1, t / 0.0006);
    const v = amp * a * (Math.sin(ph) * Math.exp(-t / 0.007) + 0.45 * Math.sin(pb) * Math.exp(-t / 0.012) + 0.4 * lp(noise()) * Math.exp(-t / 0.0015));
    L[n] += v * (1 - Math.max(0, pan)); R[n] += v * (1 + Math.min(0, pan));
  }
}
function tic() { const [L, R] = buf(0.07); ticInto(L, R, 0); return finish([L, R]); }
function cliquet() {                 // it unscrews: a short train of ticks, slowing down
  const [L, R] = buf(0.56); const T = [0, 0.07, 0.145, 0.225, 0.315, 0.415], A = [1, 0.9, 0.85, 0.75, 0.6, 0.45], P = [1, 0.97, 1.02, 0.96, 1, 0.95];
  T.forEach((t, k) => ticInto(L, R, t, 1050 * P[k], A[k]));
  return finish([L, R]);
}
function whoosh(dur = 0.6, peakAt = 0.4, lo = 350, hi = 1350) { // something flies: air, a band of noise that rises and falls
  const [L, R] = buf(dur), fL = bp(), fR = bp(), lL = lp1(3500), lR = lp1(3500);
  for (let i = 0; i < L.length; i++) {
    const x = i / L.length, s = Math.sin(Math.PI * Math.min(1, x));
    const env = x < peakAt ? Math.sin(0.5 * Math.PI * x / peakAt) ** 2 : Math.cos(0.5 * Math.PI * (x - peakAt) / (1 - peakAt)) ** 2;
    const fc = lo + (hi - lo) * s ** 1.5, pan = (x - 0.5) * 0.5;
    L[i] = lL(fL(noise(), fc, 1.1)) * env * (1 - pan); R[i] = lR(fR(noise(), fc, 1.1)) * env * (1 + pan);
  }
  return finish([L, R]);
}
function aspire() {                  // everything comes back: a whoosh drawn in, cut short on arrival
  const [L, R] = whoosh(0.55, 0.85, 300, 1100); return finish([L, R], 0.5, 25);
}
function decoupe() {                 // the cut: a quick tonal "zip" that falls, and a small low thump — no noise (18/12 : le bruit soufflé « on dirait du souffle dans le micro »)
  const [L, R] = buf(0.32); let ph = 0, pt = 0;
  for (let i = 0; i < L.length; i++) {
    const t = i / SR, f = 300 + 900 * Math.exp(-t / 0.035);
    ph += 2 * Math.PI * f / SR; pt += 2 * Math.PI * (70 + 40 * Math.exp(-t / 0.03)) / SR;
    const z = 0.6 * (Math.sin(ph) + 0.25 * Math.sin(2 * ph)) * Math.min(1, t / 0.002) * Math.exp(-t / 0.06);
    const th = 0.8 * Math.sin(pt) * Math.min(1, t / 0.002) * Math.exp(-t / 0.07);
    L[i] = R[i] = z + th;
  }
  return finish([L, R]);
}
function plic() {                    // a drop: the rising "plip" every cartoon knows
  const [L, R] = buf(0.22); let ph = 0;
  for (let i = 0; i < L.length; i++) {
    const t = i / SR, f = 480 * Math.exp(Math.log(2.8) * Math.min(1, t / 0.04));
    ph += 2 * Math.PI * f / SR;
    L[i] = R[i] = Math.sin(ph) * Math.min(1, t / 0.002) * Math.exp(-t / 0.045);
  }
  return finish([L, R]);
}
function bulles(dur = 4.0) {         // water running: soft bubbles (the ones on screen), over a faint low flow
  const [L, R] = buf(dur), bed = [lp1(420), lp1(420), lp1(420), lp1(420)];
  for (let i = 0; i < L.length; i++) { L[i] = 0.05 * bed[0](bed[1](noise())); R[i] = 0.05 * bed[2](bed[3](noise())); }
  let t = 0;
  while ((t += -Math.log(1 - rnd()) / 16) < dur - 0.06) {
    const f0 = 380 + rnd() * 570, a = 0.25 + 0.75 * rnd(), pan = rnd() * 1.2 - 0.6; let ph = 0;
    for (let i = 0; i < Math.round(0.06 * SR); i++) {
      const n = Math.round(t * SR) + i; if (n >= L.length) break;
      const tt = i / SR; ph += 2 * Math.PI * f0 * (1 + 0.8 * Math.min(1, tt / 0.03)) / SR;
      const v = a * Math.sin(ph) * (1 - Math.exp(-tt / 0.002)) * Math.exp(-tt / 0.022);
      L[n] += v * 0.35 * (1 - Math.max(0, pan)); R[n] += v * 0.35 * (1 + Math.min(0, pan));
    }
  }
  return finish([L, R], 0.5, 40);
}
function pssh(dur = 1.2) {           // the valve lets go: a soft breath of water, never a whistle
  const [L, R] = buf(dur), a = [lp1(1700), lp1(1700)], b = [lp1(1700), lp1(1700)];
  for (let i = 0; i < L.length; i++) {
    const t = i / SR, env = Math.min(1, t / 0.08) * (t < 0.5 ? 1 : Math.exp(-(t - 0.5) / 0.25));
    L[i] = a[0](a[1](noise())) * env; R[i] = b[0](b[1](noise())) * env;
  }
  return finish([L, R], 0.5, 30);
}
function souffle() {                 // the room goes (or comes back): a slow, low swell of air
  const [L, R] = buf(1.2), fL = bp(), fR = bp();
  for (let i = 0; i < L.length; i++) {
    const x = i / L.length, env = Math.sin(Math.PI * x) ** 2, fc = 300 + 600 * Math.sin(Math.PI * x);
    L[i] = fL(noise(), fc, 0.8) * env; R[i] = fR(noise(), fc * 1.05, 0.8) * env;
  }
  return finish([L, R]);
}
function ressort() {                 // a spring set free: a small, low "doing" that settles (the pitch wavers, never the volume)
  const [L, R] = buf(0.5); let ph = 0, ph2 = 0;
  for (let i = 0; i < L.length; i++) {
    const t = i / SR, f = 380 * (1 - 0.25 * (1 - Math.exp(-t / 0.08))) * (1 + 0.03 * Math.exp(-t / 0.15) * Math.sin(2 * Math.PI * 7 * t));
    ph += 2 * Math.PI * f / SR; ph2 += 2 * Math.PI * f * 2.01 / SR;
    L[i] = R[i] = (Math.sin(ph) + 0.2 * Math.sin(ph2)) * Math.min(1, t / 0.003) * Math.exp(-t / 0.12);
  }
  return finish([L, R]);
}
function crepite(dur = 4.0) {        // a fire, without its breath (23/12): soft woody pops, sparse and uneven — no hiss, no roar, nothing held
  const [L, R] = buf(dur);
  let t = 0.03;
  while (t < dur - 0.12) {
    const f0 = 260 + 620 * rnd() ** 1.6, a = 0.22 + 0.78 * rnd() ** 2.2, pan = rnd() * 1.2 - 0.6, d = 0.008 + 0.02 * rnd(); let ph = 0;
    for (let i = 0; i < Math.round(0.1 * SR); i++) {
      const n = Math.round(t * SR) + i; if (n >= L.length) break;
      const tt = i / SR; ph += 2 * Math.PI * f0 * (1 + 0.7 * Math.exp(-tt / 0.004)) / SR;
      const v = a * (Math.sin(ph) + 0.3 * Math.sin(2.3 * ph)) * (1 - Math.exp(-tt / 0.0009)) * Math.exp(-tt / d);
      L[n] += v * (1 - Math.max(0, pan)); R[n] += v * (1 + Math.min(0, pan));
    }
    t += rnd() < 0.35 ? 0.03 + 0.05 * rnd() : 0.09 + 0.24 * rnd(); // little bursts, then a gap
  }
  return finish([L, R], 0.5, 40);
}
function pousse() {                  // a pressure pushes: a round, low tone that swells and leans down — a tone, never air
  const [L, R] = buf(1.3); let ph = 0;
  for (let i = 0; i < L.length; i++) {
    const t = i / SR, x = t / 1.3, f = 250 - 70 * x;
    ph += 2 * Math.PI * f / SR;
    const e = Math.sin(Math.PI * x ** 0.7) ** 2;
    L[i] = R[i] = (Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph)) * e;
  }
  return finish([L, R], 0.5, 30);
}

const SET = {
  "doux-toc": [toc(), "quelque chose se pose ou se serre : un toc rond, boisé, sans résonance"],
  "doux-toc-grave": [toc(150), "une grosse pièce se pose : le même toc, plus grave"],
  "doux-tic": [tic(), "une petite pièce se pose, un filet lâche : un tout petit clic doux"],
  "doux-cliquet": [cliquet(), "ça se dévisse ou se revisse : six petits clics qui ralentissent"],
  "doux-whoosh": [whoosh(), "une pièce s'envole : un souffle d'air qui monte et retombe"],
  "doux-whoosh-long": [whoosh(1.0, 0.3, 300, 1200), "tout s'éclate : un souffle plus long et plus large"],
  "doux-aspire": [aspire(), "tout revient : un souffle aspiré, coupé à l'arrivée"],
  "doux-decoupe": [decoupe(), "la coupe : un « zip » qui descend et un petit coup sourd"],
  "doux-plic": [plic(), "une goutte : le « plic » qui monte"],
  "doux-bulles": [bulles(), "l'eau coule : des bulles douces sur un écoulement grave et léger"],
  "doux-pssh": [pssh(), "la soupape cède : un souffle d'eau doux, jamais un sifflement"],
  "doux-souffle": [souffle(), "le lieu s'efface ou revient : une houle d'air lente et grave"],
  "doux-ressort": [ressort(), "un ressort libéré : un petit « doing » grave qui se pose"],
  "doux-crepite": [crepite(), "un feu, sans son souffle : de petits « poc » de bois, espacés, jamais un grésillement"],
  "doux-pousse": [pousse(), "une pression pousse : une note ronde et grave qui enfle et descend, jamais de l'air"],
};

const bank = JSON.parse(fs.readFileSync(path.join(DIR, "banque.json"), "utf8"));
const only = process.argv[2] === "--only" ? process.argv[3].split(",") : null; // --only a,b : les autres fichiers ne bougent pas
for (const [id, [[L, R], desc]] of Object.entries(SET)) {
  if (only && !only.includes(id)) continue;
  const x = new Float32Array(L.length * 2); for (let i = 0; i < L.length; i++) { x[2 * i] = L[i]; x[2 * i + 1] = R[i]; }
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", path.join(DIR, `${id}.wav`)], { input: Buffer.from(x.buffer) });
  if (r.status !== 0) { console.error(`✗ ${id} : ${r.stderr}`); process.exit(1); }
  const row = { id, duree: +(L.length / SR).toFixed(3), prompt: `synthétisé (scripts/sons-doux.mjs) : ${desc}`, famille: "doux", image: desc };
  const k = bank.sons.findIndex((s) => s.id === id);
  if (k >= 0) bank.sons[k] = row; else bank.sons.push(row);
}
fs.writeFileSync(path.join(DIR, "banque.json"), JSON.stringify(bank, null, 2) + "\n");
console.log(`✓ ${only?.length ?? Object.keys(SET).length} sons doux → kit/sons/doux-*.wav, inscrits dans la banque`);
