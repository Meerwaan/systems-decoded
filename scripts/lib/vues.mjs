// The state of the account on TikTok, from metrics/vues-tiktok.json (written by `npm run releve`).
// Read by `npm run releve`, `npm run accroches` and `npm run salle`: whoever writes the next films sees how the
// last ones did. Born on 22/12: seven films of the 071 → 079 batch went out after its first two had already sunk.
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./env.mjs";

export const VUES = path.join(ROOT, "metrics", "vues-tiktok.json");
const DAY = 86400e3;
const FLOP = 1000; // views after two days
const fr = (x) => String(x).replace(/\B(?=(\d{3})+$)/g, " ");

export const median = (list) => {
  const s = [...list].sort((a, b) => a - b);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : Math.round((s[s.length / 2 - 1] + s[s.length / 2]) / 2)) : null;
};

/** Every video, latest first, with its last reading (`s`) and its age in days at that reading. */
export function films(book = fs.existsSync(VUES) ? JSON.parse(fs.readFileSync(VUES, "utf8")) : { videos: {} }) {
  return Object.entries(book.videos)
    .map(([id, v]) => {
      const [jour, s] = Object.entries(v.releves).sort((a, b) => b[0].localeCompare(a[0]))[0];
      return { id, ...v, jour, s, age: (Date.parse(`${jour}T${s.heure ?? "12:00"}`) - Date.parse(v.publie)) / DAY };
    })
    .sort((a, b) => b.publie.localeCompare(a.publie));
}

/** The lines to print: the median of the last seven files against the seven before, and the stop when a batch sinks. */
export function etat(rows = films()) {
  const ripe = rows.filter((r) => r.age >= 2 && /^\d{3}-/.test(r.ep ?? ""));
  if (ripe.length < 4) return [];
  const last = ripe.slice(0, 4);
  const sunk = last.filter((r) => r.s.vues < FLOP);
  const lu = rows.map((r) => r.jour).sort().at(-1);
  const out = [`TikTok au ${lu} : médiane des 7 derniers dossiers de plus de 2 jours ${fr(median(ripe.slice(0, 7).map((r) => r.s.vues)))} vues (les 7 d'avant : ${fr(median(ripe.slice(7, 14).map((r) => r.s.vues)) ?? "—")})`];
  if (sunk.length >= 3)
    out.push(
      `✗ ARRÊT DE LOT : ${sunk.length} des 4 derniers dossiers sous ${fr(FLOP)} vues (${last.map((r) => `${r.ep.slice(0, 3)} ${fr(r.s.vues)}`).join(" · ")}). Avant d'enregistrer une voix de plus : dire ce que ces films ont en commun, et vérifier que les suivants ne l'ont pas (docs/recette-script.md § 0)`,
    );
  // the 22 s format (Enn) has its own line: it has its own first image to get right
  const ecl = rows.filter((r) => r.age >= 2 && /^E\d{2}-/.test(r.ep ?? "")).slice(0, 4);
  if (ecl.length) {
    const bas = ecl.filter((r) => r.s.vues < FLOP).length;
    out.push(`${bas >= 3 ? "✗ ARRÊT DES ÉCLATÉS" : "Éclatés de plus de 2 jours"} : ${ecl.map((r) => `${r.ep.slice(0, 3)} ${fr(r.s.vues)}`).join(" · ")}${bas >= 3 ? ` (${bas} sous ${fr(FLOP)} vues : reprendre l'image 0 des suivants avant leur voix, docs/recette-eclate.md → « Le découpage », 1)` : ""}`);
  }
  if (Date.now() - Date.parse(lu) > 3 * DAY) out.push("⚠ ce relevé a plus de trois jours : `npm run releve`");
  return out;
}
