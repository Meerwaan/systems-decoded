// `npm run accroches [-- 059 060 …]` — the hook bank: every published hook next to what TikTok measured on it
// (% still watching at 1, 3 and 10 s, views, hour), ranked by the 3-second hold; then, for the dossiers given,
// their hook as it stands (titre-choc, A · B · C, shock word and its second) and what the lot repeats.
// Read by the `accroche` agent before it writes a word (.claude/agents/accroche.md). Reads only; writes the log.
//
// Sources: EVERY metrics/exports/<date>/releve.md, the most recent figure of a film winning (until 22/12 only the
// latest file was read: the bank showed nine films, without the 059 nor any film past 10 k). A TikTok table starts
// with « Film » and holds either « Courbe » (% at 1, 2, 3, 5, 7, 10, 15, 20, 30, 45, 60 s) or « 3 s » and « 10 s »;
// an Instagram table starts with « Reel ». Views come from metrics/vues-tiktok.json (`npm run releve`) when the film
// is there, from the relevé otherwise; metrics/audience.json for the rest. Bold cells are fine.
import fs from "node:fs";
import path from "node:path";
import { EPISODES, loadEpisode, schedule } from "./lib/episode.mjs";
import { logFile } from "./lib/log.mjs";
import { ROOT } from "./lib/env.mjs";
import { etat } from "./lib/vues.mjs";

const EXPORTS = path.join(ROOT, "metrics", "exports");
const CURVE_AT = [1, 2, 3, 5, 7, 10, 15, 20, 30, 45, 60];
const fr = (x, d = 0) => Number(x).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
const shown = (t = "") => t.replace(/\[([^|\]]+)\|[^\]]*\]/g, "$1").replace(/[*+]/g, "").replace(/\s+/g, " ").trim();
const words = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const median = (xs) => {
  const s = xs.filter((x) => x != null).sort((a, b) => a - b);
  if (!s.length) return null;
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
// "167 k" → 167000 · "1,6 k" → 1600 · "8 734" → 8734 · "204 (1 h)" → null (not yet a week)
const views = (cell) => {
  if (/\(/.test(cell)) return null;
  const m = cell.replace(/\s/g, "").replace(",", ".").match(/^([\d.]+)(k|M)?$/i);
  if (!m) return null;
  return Math.round(Number(m[1]) * (m[2] ? (m[2].toLowerCase() === "k" ? 1e3 : 1e6) : 1));
};
const cells = (line) => line.split("|").slice(1, -1).map((c) => c.replace(/\*\*/g, "").trim());

const nums = (cell) => cell.split(/\s+/).filter(Boolean).map(Number).filter((n) => !Number.isNaN(n));

// Every relevé, oldest first, so that the latest figure of a film wins: { date, tiktok: { id }, instagram: { id } }
function readReleves() {
  const out = { date: null, tiktok: {}, instagram: {} };
  if (!fs.existsSync(EXPORTS)) return out;
  for (const date of fs.readdirSync(EXPORTS).sort()) {
    const file = path.join(EXPORTS, date, "releve.md");
    if (!fs.existsSync(file)) continue;
    let table = null;
    let header = null;
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      if (!line.startsWith("|")) {
        table = null;
        continue;
      }
      const c = cells(line);
      if (c[0] === "Film") {
        table = c.includes("Courbe") || c.includes("3 s") ? "tiktok" : null;
        header = c;
      } else if (c[0] === "Reel") {
        table = c.includes("Vues") ? "instagram" : null;
        header = c;
      } else if (table && !/^-+$/.test(c[0])) {
        const id = c[0].split(/\s+/)[0];
        if (!/^(\d{3}|CR\d{2}|HS\d{2}|B\d{2})$/.test(id)) continue;
        const get = (...names) => c[names.map((n) => header.indexOf(n)).find((i) => i >= 0) ?? -1] ?? "";
        if (table === "tiktok") {
          const curve = nums(get("Courbe"));
          const held = { 3: nums(get("3 s"))[0], 10: nums(get("10 s"))[0] };
          const courbe =
            curve.length === CURVE_AT.length
              ? Object.fromEntries(CURVE_AT.map((s, i) => [s, curve[i]]))
              : held[3] != null || held[10] != null
                ? held
                : null;
          const known = out.tiktok[id] ?? {};
          out.tiktok[id] = {
            publie: get("Publié", "Posté") || known.publie || "",
            vues: views(get("Vues")) ?? known.vues ?? null,
            courbe: courbe ? { ...known.courbe, ...courbe } : (known.courbe ?? null),
          };
          out.date = date;
        } else {
          out.instagram[id] = { vues: views(get("Vues")) ?? out.instagram[id]?.vues ?? null, partages: Number(get("Partages").replace(/\s/g, "")) || null };
        }
      }
    }
  }
  // the public page is fresher than any relevé (and the only figure for a film nobody opened in Studio)
  const file = path.join(ROOT, "metrics", "vues-tiktok.json");
  const book = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")).videos ?? {}) : {};
  for (const v of Object.values(book)) {
    const film = out.tiktok[String(v.ep ?? "").split("-")[0]];
    const [day, last] = Object.entries(v.releves ?? {}).sort((a, b) => a[0].localeCompare(b[0])).at(-1) ?? [];
    if (!film || !last) continue;
    const ripe = Date.parse(`${day}T${last.heure ?? "12:00"}`) - Date.parse(v.publie) >= 2 * 86400e3;
    film.vues = ripe ? last.vues : null;
  }
  return out;
}

function episodeDir(id) {
  const name = fs.readdirSync(EPISODES).find((d) => d === id || d.startsWith(`${id}-`));
  return name ? path.join(EPISODES, name) : null;
}

// The hook of a dossier as the screen shows it, its shock word and the second it falls on (voice if recorded)
function hookOf(id) {
  const dir = episodeDir(id);
  if (!dir) return null;
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(path.join(dir, "episode.json"), "utf8"));
  } catch {
    return null;
  }
  const beats = raw.beats ?? [];
  const a = beats[0];
  const bc = beats[1];
  const title = Array.isArray(raw.hookTitle) ? raw.hookTitle : raw.hookTitle?.lines;
  const out = {
    dir: path.basename(dir),
    a: shown(a?.text),
    bc: bc && /^(promesse|curiosite|benefice)$/.test(bc.id) ? shown(bc.text) : "",
    titre: title ? title.map(shown).join(" / ") : null,
    titreSignal: Boolean(title?.some((l) => /\*[^*]+\*/.test(l))),
    keyword: raw.post?.keyword ?? null,
    choc: String(raw.cues?.choc ?? "").replace(/^[^:]+:/, "") || null,
    chocAt: null,
    estimated: true,
  };
  try {
    const ep = loadEpisode(dir);
    const sched = schedule(ep);
    out.estimated = Boolean(sched.estimated);
    const t = sched.cues?.choc;
    if (t != null) {
      out.chocAt = t;
      out.chocWord = (sched.beats[0]?.words?.findIndex((w) => w.e > t + 0.05) ?? -1) + 1 || null;
    }
  } catch {
    /* an old or half-written script: the text is enough */
  }
  return out;
}

// What a hook opens on, to see a lot that repeats itself: the first word, a number, an hour, the body
const BODY = /\b(main|mains|doigt|doigts|visage|t[eê]te|pied|pieds|orteil|bras|jambe|gorge|poumons?|c[oœ]ur|yeux|[oœ]il|dos|peau|oreilles?|dents?|cerveau)\b/iu;
function forme(h) {
  const s = h.a;
  const f = [];
  const first = (words(s)[0] ?? "").toLowerCase().replace(/[^\p{L}']/gu, "");
  f.push(`« ${first} »`);
  if (/\b\d{1,2}\s?h\s?\d{2}\b/.test(s)) f.push("heure");
  else if (/\d/.test(s) || /\b(cent|mille|million|milliard|vingt|trente|quarante|cinquante|soixante)s?\b/i.test(s)) f.push("chiffre");
  if (BODY.test(s)) f.push("corps");
  if (/\?/.test(s)) f.push("question");
  return f;
}

export function accroches(args = [], { top } = {}) {
  const lines = [];
  const say = (s = "") => lines.push(s);
  const releve = readReleves();
  const audience = JSON.parse(fs.readFileSync(path.join(ROOT, "metrics", "audience.json"), "utf8")).episodes ?? {};

  for (const line of etat()) say(line);
  say("");

  // 1. the bank: every film TikTok measured, ranked by its hold at 3 s
  const rows = [];
  for (const [id, tt] of Object.entries(releve.tiktok)) {
    if (tt.courbe?.[3] == null) continue;
    const h = hookOf(id);
    if (!h) continue;
    rows.push({ id, tt, ig: releve.instagram[id] ?? (audience[id]?.instagram ? { vues: audience[id].instagram.vues } : null), h });
  }
  rows.sort((x, y) => y.tt.courbe[3] - x.tt.courbe[3] || (y.tt.vues ?? 0) - (x.tt.vues ?? 0));

  const at3 = rows.map((r) => r.tt.courbe[3]);
  const big = rows.filter((r) => r.tt.vues >= 10000).map((r) => r.tt.courbe[3]);
  const small = rows.filter((r) => r.tt.vues != null && r.tt.vues < 1000).map((r) => r.tt.courbe[3]);
  const pct = (xs) => (xs.length ? `${fr(median(xs))} %` : "—");
  say(`Banque d'accroches — tous les relevés TikTok jusqu'au ${releve.date ?? "?"} : ${rows.length} films dont on connaît la tenue à 3 s (vues : \`npm run releve\`)`);
  say(`  encore là à 3 s : médiane ${pct(at3)} · films à 10 k vues et plus ${pct(big)} (${big.length}) · sous 1 000 vues ${pct(small)} (${small.length}) · cible du plan de décembre : 65 %`);
  say(`  l'heure de sortie ne sépare pas les films depuis le 030 (étude du 22/12) ; la tenue à 3 s se joue sur la première image et les premiers mots`);
  say("");
  say("   film  vues TT   1 s  3 s 10 s  publié        choc         accroche telle qu'affichée  [titre-choc]");
  const shownRows = top ? rows.slice(0, top) : rows;
  shownRows.forEach((r, i) => {
    const c = r.tt.courbe;
    const choc = r.h.chocAt != null ? `${fr(r.h.chocAt, 1)} s${r.h.estimated ? "~" : ""}` : "—";
    const vues = r.tt.vues != null ? (r.tt.vues >= 1000 ? `${fr(r.tt.vues / 1000, r.tt.vues < 10000 ? 1 : 0)} k` : fr(r.tt.vues)) : "?";
    const mark = c[3] >= 65 ? "●" : c[3] < 56 ? "○" : " ";
    say(
      `${mark} ${String(i + 1).padStart(2)} ${r.id.padEnd(5)} ${vues.padStart(7)}  ${String(c[1] ?? "–").padStart(3)}  ${String(c[3]).padStart(3)}  ${String(c[10] ?? "–").padStart(3)}  ${r.tt.publie.padEnd(12)}  ${(r.h.choc ? `${r.h.choc} ${choc}` : "—").padEnd(12)} « ${r.h.a} »${r.h.bc ? ` ${r.h.bc}` : ""}${r.h.titre ? `  [${r.h.titre}]` : ""}`,
    );
  });
  if (top && rows.length > top) say(`   … ${rows.length - top} de plus (sans --top)`);
  say("");
  say("  ● 65 % et plus à 3 s (cible) · ○ sous 56 % · « ~ » : seconde du mot-choc estimée (pas de voix)");

  // 2. the dossiers being written: their hook as it stands, and what the lot repeats
  if (args.length) {
    say("");
    say(`Le lot : ${args.join(" ")}`);
    const lot = [];
    for (const arg of args) {
      const id = String(arg).match(/^(\d{3}|CR\d{2}|HS\d{2}|L\d{2}|B\d{2})/)?.[1] ?? arg;
      const h = hookOf(id);
      if (!h) {
        say(`  ${arg} : dossier introuvable ou episode.json illisible`);
        continue;
      }
      lot.push({ id, h, f: forme(h) });
      const choc = h.chocAt != null ? `« ${h.choc} » à ${fr(h.chocAt, 2)} s${h.estimated ? ` (estimé, ${h.chocWord ?? "?"}ᵉ parole)` : ""}` : "pas de repère choc";
      say(`  ${h.dir}`);
      say(`    titre-choc : ${h.titre ? `[${h.titre}]  (${words(h.titre.replace(/\//g, " ")).length} mots)` : "— aucun (hookTitle)"}`);
      say(`    A          : « ${h.a} »`);
      if (h.bc) say(`    B · C      : « ${h.bc} »`);
      say(`    mot-choc   : ${choc} · mot cherché : ${h.keyword ?? "—"} · forme : ${lot.at(-1).f.join(", ")}`);
    }
    // the titre-choc (plan de décembre § 4): four to seven words, the searched word in it, one *signal* word
    const flat = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    for (const { id, h } of lot) {
      if (!/^\d{3}$/.test(id)) continue;
      if (!h.titre) {
        say(`  ⚠ ${id} : pas de titre-choc (hookTitle) — depuis le 26/11, chaque court a le sien`);
        continue;
      }
      const n = words(h.titre.replace(/\//g, " ")).length;
      if (n < 4 || n > 7) say(`  ⚠ ${id} : titre-choc de ${n} mots — quatre à sept`);
      if (!h.titreSignal) say(`  ⚠ ${id} : titre-choc sans *mot* en signal`);
      const key = words(flat(h.keyword ?? "")).filter((w) => w.length >= 4);
      if (key.length && !key.some((w) => flat(h.titre).includes(w))) say(`  ⚠ ${id} : le mot cherché (« ${h.keyword} ») n'est pas dans le titre-choc`);
    }
    // the lot side by side, for the eye (no rule: « ta / ton + ce que tu as » is the recipe, the variety is in the situation)
    if (lot.length > 1) say(`  ouvertures : ${lot.map((x) => `${x.id} ${x.f.join(" ")}`).join(" · ")}`);
  }

  const out = lines.join("\n");
  fs.writeFileSync(logFile(args.length ? args.join("-") : "banque", "accroches"), out + "\n");
  console.log(out);
}
