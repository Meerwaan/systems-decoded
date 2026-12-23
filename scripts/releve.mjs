// Système Décodé — the views of every film, read on the public pages (no account, no key).
//
//   npm run releve                 reads TikTok (every film less than 21 days old), keeps the figures of the day in
//                                  metrics/vues-tiktok.json, prints the last twenty films and the state of the account
//   npm run releve -- --tout       every film of the account, whatever its age
//   npm run releve -- --lire       prints what is on file, reads nothing
//
// TikTok says how a film HOLDS (3 s, 10 s) only inside TikTok Studio: that part still comes from Merwan's account.
// What the public pages do give — views, likes, comments, shares, saves, length, exact time — is enough to see a
// flop the next morning instead of two weeks later.
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/env.mjs";
import { VUES as FILE, etat, films } from "./lib/vues.mjs";

const HANDLE = "systemesdecodes";
const UA = {
  "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36",
  "accept-language": "fr-FR,fr;q=0.9",
};
const args = process.argv.slice(2);
const has = (flag) => args.includes(flag);
const readJson = (file, fallback) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : fallback);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const DAY = 86400e3;

const book = readJson(FILE, {
  "//": "Vues, j'aime, commentaires, partages, enregistrements de chaque vidéo TikTok, lus sur sa page publique par `npm run releve`. `publie` : l'heure exacte de mise en ligne (heure de Paris). `releves` : un relevé par jour, le dernier de la journée gagne. La tenue à 3 et 10 s n'est que dans TikTok Studio.",
  videos: {},
});

async function get(url) {
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}
const blob = (html, id) => {
  const m = new RegExp(`<script id="${id}"[^>]*>([\\s\\S]*?)</script>`).exec(html);
  return m ? JSON.parse(m[1]) : null;
};

/** The dozen latest films (and the pinned ones), from the page TikTok serves to sites that embed the profile. */
async function latest() {
  const state = blob(await get(`https://www.tiktok.com/embed/@${HANDLE}`), "__FRONTITY_CONNECT_STATE__");
  return (state?.source?.data?.[`/embed/@${HANDLE}`]?.videoList ?? []).map((v) => v.id);
}

async function film(id) {
  const it = blob(await get(`https://www.tiktok.com/@${HANDLE}/video/${id}`), "__UNIVERSAL_DATA_FOR_REHYDRATION__")
    ?.__DEFAULT_SCOPE__?.["webapp.video-detail"]?.itemInfo?.itemStruct;
  if (!it?.statsV2) throw new Error("page sans chiffres");
  const s = it.statsV2;
  return {
    at: Number(it.createTime) * 1000,
    duree: it.video?.duration ?? null,
    desc: it.desc ?? "",
    stats: { vues: +s.playCount, likes: +s.diggCount, commentaires: +s.commentCount, partages: +s.shareCount, enregistrements: +s.collectCount },
  };
}

const paris = (ms) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(ms).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
};
const key = (text) => String(text ?? "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "").slice(0, 34);

/** Which episode a caption belongs to: its own words first, then the time ticked on the desk. */
function episodeOf(desc, at) {
  const dir = path.join(ROOT, "episodes");
  const eps = fs.readdirSync(dir).filter((d) => fs.existsSync(path.join(dir, d, "episode.json")) || fs.existsSync(path.join(dir, d, "eclate.json")));
  const k = key(desc);
  for (const d of eps) {
    const j = readJson(path.join(dir, d, "episode.json"), null) ?? readJson(path.join(dir, d, "eclate.json"), {});
    const cap = key(j.post?.caption ?? j.post?.tiktok?.caption);
    if (cap && k && (cap.startsWith(k.slice(0, 24)) || k.startsWith(cap.slice(0, 24)))) return d;
  }
  const posted = readJson(path.join(ROOT, "metrics", "publication.json"), {}).dossiers ?? {};
  const near = Object.entries(posted)
    .filter(([, v]) => typeof v.tiktok === "string")
    .map(([d, v]) => [d, Math.abs(Date.parse(v.tiktok) - Date.parse(paris(at)))])
    .sort((a, b) => a[1] - b[1])[0];
  return near && near[1] < 4 * 3600e3 ? near[0] : null;
}

if (!has("--lire")) {
  let ids = Object.keys(book.videos);
  try {
    ids = [...new Set([...(await latest()), ...ids])];
  } catch (e) {
    console.log(`⚠ liste des derniers films illisible (${e.message}) : je relis seulement les films connus`);
  }
  const extra = args.find((a) => a.startsWith("--ids="));
  if (extra) ids = [...new Set([...ids, ...fs.readFileSync(extra.slice(6), "utf8").split(/\s+/).filter(Boolean)])];
  const born = (id) => Number(BigInt(id) >> 32n) * 1000;
  const due = ids.filter((id) => has("--tout") || !book.videos[id] || Date.now() - born(id) < 21 * DAY);
  const today = paris(Date.now()).slice(0, 10);
  let failed = 0;
  // Five pages at a time, a short wait between two: quick, and polite.
  const queue = [...due];
  const reader = async () => {
    for (let id = queue.shift(); id; id = queue.shift()) {
      try {
        const f = await film(id);
        const known = book.videos[id] ?? {};
        book.videos[id] = {
          ep: known.ep ?? episodeOf(f.desc, f.at),
          publie: paris(f.at),
          duree: f.duree,
          legende: f.desc,
          releves: { ...known.releves, [today]: { heure: paris(Date.now()).slice(11), ...f.stats } },
        };
      } catch (e) {
        failed++;
        if (failed <= 3) console.log(`⚠ ${id} : ${e.message}`);
      }
      await wait(250);
    }
  };
  await Promise.all(Array.from({ length: 5 }, reader));
  book.videos = Object.fromEntries(Object.entries(book.videos).sort((a, b) => b[1].publie.localeCompare(a[1].publie)));
  fs.writeFileSync(FILE, JSON.stringify(book, null, 1) + "\n");
  console.log(`TikTok : ${due.length - failed} films relevés${failed ? `, ${failed} illisibles` : ""} → metrics/vues-tiktok.json`);
}

// ---- the page ----
const rows = films(book);
const per = (n, v) => (v ? ((1000 * n) / v).toFixed(1).replace(".", ",") : "—");
const n = (x) => String(x).replace(/\B(?=(\d{3})+$)/g, " ");
console.log("\nfilm                          mis en ligne      durée     vues  j'aime ‰  part. ‰  enreg. ‰");
for (const r of rows.slice(0, 20))
  console.log(`${(r.ep ?? "?").slice(0, 28).padEnd(29)} ${r.publie.replace("T", " ")}  ${String(r.duree ?? "?").padStart(3)} s ${n(r.s.vues).padStart(8)}  ${per(r.s.likes, r.s.vues).padStart(7)}  ${per(r.s.partages, r.s.vues).padStart(7)}  ${per(r.s.enregistrements, r.s.vues).padStart(8)}${r.age < 2 ? "   (moins de 2 jours)" : ""}`);
console.log(`\n${etat(rows).join("\n")}`);
const late = rows.filter((r) => r.age < 21 && /^\d{3}-/.test(r.ep ?? "") && !(r.publie.slice(11) >= "17:30" && r.publie.slice(11) <= "21:00"));
if (late.length) console.log(`⚠ hors du créneau 17 h 30 – 21 h sur 21 jours : ${late.map((r) => `${r.ep.slice(0, 3)} (${r.publie.slice(11)})`).join(", ")}`);
