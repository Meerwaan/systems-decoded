// L'OREILLE (2026-12-04). Merwan, après le 061 et le 062 : « au début de l'appel du 112, ça commence avec un grésillement
// ultra désagréable à l'oreille » ; « la sirène est beaucoup trop forte, les gens partent ». Ce que le décor sonore
// (audio/bed.wav, à son volume dans la page) fait à la voix (audio/voix.wav), par fenêtres de 100 ms où la voix parle :
//   · LES AIGUS : le décor au-dessus de 2,5 kHz (souffle, grésillement, verre, jet, cliquetis) à moins de 12 dB de la
//     voix — il couvre les consonnes et fatigue l'oreille. 062 : 31 fenêtres dans les 10 premières secondes, jusqu'à
//     +10 dB AU-DESSUS de la voix (la roue qui tourne + le vent) ; 063 corrigé : 0 ; 055, 058, 060 : 0 ou 1.
//   · LE CORPS : le décor entier sous la voix, de 0 à 25 s (médiane). 061 (sirène tenue 18 s) : −15,5 dB de 0 à 10 s,
//     −18,4 de 10 à 25 ; les autres films de la même semaine : −20 à −35.
//   · LE TAPIS : un son tenu à moins de 10 dB de la voix plus d'une seconde et demie d'affilée (une sirène, un moteur).
// Ne lit que les deux pistes : se lance avant le rendu (npm run sfx) comme après (npm run qa).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { tool } from "./ffmpeg.mjs";

const SR = 44100;
const W = SR / 10;

function pcm(ff, file) {
  const b = spawnSync(ff, ["-v", "error", "-i", file, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 30 }).stdout;
  return new Float32Array(b.buffer, b.byteOffset, Math.floor(b.length / 4));
}
function highpass(x, fc) {
  let y = x;
  for (let p = 0; p < 2; p++) {
    const w = (2 * Math.PI * fc) / SR;
    const c = Math.cos(w);
    const a = Math.sin(w) / (2 * Math.SQRT1_2);
    const a0 = 1 + a;
    const b0 = (1 + c) / 2 / a0;
    const b1 = -(1 + c) / a0;
    const a1 = (-2 * c) / a0;
    const a2 = (1 - a) / a0;
    const o = new Float32Array(y.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < y.length; i++) {
      const v = b0 * y[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = y[i];
      y2 = y1;
      y1 = v;
      o[i] = v;
    }
    y = o;
  }
  return y;
}
const rms = (a, i0, i1) => {
  let s = 0;
  for (let i = i0; i < i1; i++) s += a[i] * a[i];
  return 10 * Math.log10(s / Math.max(1, i1 - i0) + 1e-12);
};
const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? s[Math.floor(s.length / 2)] : NaN;
};

/** Les mesures (null sans ffmpeg ou sans les deux pistes). */
export function oreille(dir, ep) {
  const ff = tool("ffmpeg");
  const bedFile = path.join(dir, "audio", "bed.wav");
  const voFile = path.join(dir, "audio", "voix.wav");
  if (!ff || !fs.existsSync(bedFile) || !fs.existsSync(voFile)) return null;
  const vol = ep.bedVolume ?? 0.7;
  const bed = pcm(ff, bedFile).map((v) => v * vol);
  const vo = pcm(ff, voFile);
  const hi = highpass(bed, 2500);
  const n = Math.min(bed.length, vo.length);
  const wins = [];
  for (let i = 0; i + W <= n; i += W) {
    const v = rms(vo, i, i + W);
    if (v < -40) continue; // la voix ne parle pas
    const b = rms(bed, i, i + W);
    wins.push({ t: i / SR, hi: rms(hi, i, i + W) - v, body: b - v, bed: b });
  }
  const harsh = wins.filter((w) => w.hi > -12);
  const bodyOf = (a, b) => median(wins.filter((w) => w.t >= a && w.t < b).map((w) => w.body));
  // le tapis : la plus longue suite de fenêtres parlées (trous de 0,3 s tolérés) où le décor reste à moins de 10 dB
  // de la voix SANS DÉCROÎTRE (6 dB sous son niveau de départ au plus) — un choc qui s'éteint (la signature du dossier,
  // au début de chaque film) n'est pas un tapis ; une sirène, un moteur, un vent tenus, si
  let carpet = { at: 0, len: 0 };
  for (let k = 0, start = null, last = null, top = 0; k < wins.length; k++) {
    const w = wins[k];
    if (w.body > -10) {
      if (start == null || w.t - last > 0.35 || w.bed < top - 6) {
        start = w.t;
        top = w.bed;
      }
      top = Math.max(top, w.bed);
      last = w.t;
      if (last + 0.1 - start > carpet.len) carpet = { at: start, len: last + 0.1 - start };
    }
  }
  return {
    harsh: harsh.map((w) => ({ t: w.t, db: w.hi })),
    harshOpen: harsh.filter((w) => w.t < 10).length,
    worstHi: harsh.reduce((m, w) => Math.max(m, w.hi), -Infinity),
    body: { open: bodyOf(0, 10), hold: bodyOf(10, 25) },
    carpet,
  };
}

/** Le verdict, en lignes : ✗ se corrige avant le rendu, ⚠ s'écoute. Renvoie true si rien n'est ✗. */
export function printOreille(o, { indent = "  " } = {}) {
  if (!o) return true;
  const f = (x) => (Number.isFinite(x) ? x.toFixed(1).replace(".", ",") : "—");
  const lines = [];
  let ok = true;
  const times = (a) => a.slice(0, 12).map((w) => `${f(w.t)} s (${w.db > 0 ? "+" : ""}${f(w.db)})`).join(" · ") + (a.length > 12 ? " …" : "");
  if (o.harshOpen >= 3) {
    ok = false;
    lines.push(`✗ aigus sous l'accroche : ${o.harshOpen} fenêtres de 100 ms où un souffle, un grésillement ou un cliquetis du décor couvre la voix dans les 10 premières secondes — ${times(o.harsh.filter((w) => w.t < 10))}. Le son en cause : sur le bus "fx", plus court, ou plus bas.`);
  } else if (o.harsh.length >= 6) lines.push(`⚠ aigus sous la voix : ${o.harsh.length} fenêtres (pire ${f(o.worstHi)} dB) — ${times(o.harsh)}`);
  else lines.push(`✓ aigus sous la voix : ${o.harsh.length} fenêtre${o.harsh.length > 1 ? "s" : ""}${o.harsh.length ? ` (${times(o.harsh)})` : ""}`);
  const body = Math.max(o.body.open, o.body.hold);
  if (body > -17) {
    ok = false;
    lines.push(`✗ décor trop fort sous la voix au début : médiane ${f(o.body.open)} dB de 0 à 10 s, ${f(o.body.hold)} de 10 à 25 s (061 et sa sirène : −15,5 et −18,4 ; viser −20 ou moins)`);
  } else if (body > -20) lines.push(`⚠ décor près de la voix au début : ${f(o.body.open)} dB de 0 à 10 s, ${f(o.body.hold)} de 10 à 25 s (viser −20 ou moins)`);
  else lines.push(`✓ décor sous la voix : ${f(o.body.open)} dB de 0 à 10 s, ${f(o.body.hold)} de 10 à 25 s`);
  if (o.carpet.len >= 1.5) lines.push(`⚠ un son tenu à moins de 10 dB de la voix pendant ${f(o.carpet.len)} s à partir de ${f(o.carpet.at)} s (sirène, moteur ?) — le baisser ou le couper en morceaux`);
  console.log(`${indent}oreille (décor contre voix, sur un téléphone) :`);
  for (const l of lines) console.log(`${indent}  ${l}`);
  return ok;
}
