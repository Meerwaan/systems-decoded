// Publishing desk: a small HTTP server (node:http, no dependency) that hands each finished
// dossier to the phone over the home Wi-Fi — full-quality MP4, cover, caption, hashtags,
// pinned comment. Everything is read from disk on every request: a new render shows up on
// the next refresh, without a restart.
// It also opens the listening booth of an episode (front/voix.html): every phrase in every
// recording, and the ear's choice of a recording, handed to voice.mjs, which re-comps from what
// is already on the disk.
// Three addresses write, and nothing else does: that booth, what is online — a tick per
// platform, kept in metrics/publication.json so that the PC and the phone tell the same story —
// and the release calendar (metrics/calendrier.json), a planned day per dossier.
// It also reads the three accounts' public pages (/api/comptes) and keeps their followers day by
// day in metrics/comptes.json: the only thing it writes without being asked.
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { ROOT } from "./lib/env.mjs";
import { loadEpisode, schedule } from "./lib/episode.mjs";
import { tool } from "./lib/ffmpeg.mjs";
import { frameOf } from "./lib/frame.mjs";
import { choose, readPicks } from "./voice.mjs";

const FRONT = path.join(ROOT, "front");
const RENDERS = path.join(ROOT, "renders");
const FONTS = path.join(ROOT, "kit", "fonts");
const BRAND = path.join(ROOT, "brand");
const EPISODES = path.join(ROOT, "episodes");
const AUDIENCE = path.join(ROOT, "metrics", "audience.json");
const PUBLICATION = path.join(ROOT, "metrics", "publication.json");
const PLATFORMS = ["tiktok", "instagram", "youtube"]; // where a film goes: episode.json → post, post.instagram, post.youtube
const LONG_PLATFORMS = ["youtube"]; // a long (16:9, "Fabriqué pour te sauver") only goes up on YouTube
const VIGNETTES = path.join(ROOT, ".cache", "vignettes"); // the covers, small: made here, never in renders/

const MIME = {
  ".jpg": "image/jpeg",
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".png": "image/png",
  ".srt": "text/plain; charset=utf-8", // a long's subtitles, handed to YouTube Studio
  ".woff2": "font/woff2",
};

// URL prefix → the one folder it may read, and the file types it may hand out.
const FOLDERS = {
  "": { dir: FRONT, types: [".html", ".css", ".js"] },
  media: { dir: RENDERS, types: [".mp4", ".png", ".srt"] },
  fonts: { dir: FONTS, types: [".woff2"] },
};

/* ---------------------------------------------------------------- what is on disk */

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
};

/**
 * Is this MP4 whole? While ffmpeg is still writing it (or after a render that was cut short) the
 * file is on disk but has no index yet: announcing it as ready would hand the phone a video that
 * cannot play. A finished file has both a `moov` and an `mdat` atom, and none runs past its end.
 */
function wholeMp4(file, size) {
  let fd;
  try {
    fd = fs.openSync(file, "r");
    const head = Buffer.alloc(16);
    const seen = new Set();
    let pos = 0;
    for (let i = 0; i < 64 && pos + 8 <= size; i++) {
      const got = fs.readSync(fd, head, 0, 16, pos);
      let length = head.readUInt32BE(0);
      if (length === 1 && got === 16) length = Number(head.readBigUInt64BE(8)); // 64-bit size
      else if (length === 0) length = size - pos; // "until the end of the file"
      if (got < 8 || length < 8 || pos + length > size) return false;
      seen.add(head.toString("latin1", 4, 8));
      pos += length;
    }
    return seen.has("moov") && seen.has("mdat");
  } catch {
    return false;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

const lengths = new Map(); // MP4 → { key, seconds }: read once per render
/** How long an MP4 lasts, as its own header says (moov › mvhd), or null. */
function mp4Seconds(file, st) {
  const key = `${st.size}-${st.mtimeMs}`;
  if (lengths.get(file)?.key === key) return lengths.get(file).seconds;
  let seconds = null;
  let fd;
  try {
    fd = fs.openSync(file, "r");
    const b = Buffer.alloc(64);
    for (let i = 0, pos = 0; i < 64 && pos + 8 <= st.size; i++) {
      const got = fs.readSync(fd, b, 0, 64, pos);
      if (got < 16) break;
      if (b.toString("latin1", 4, 8) === "moov") {
        if (b.toString("latin1", 12, 16) !== "mvhd") break;
        const v1 = b[16] === 1; // 64-bit dates and duration
        const scale = b.readUInt32BE(v1 ? 36 : 28);
        if (scale) seconds = Math.round((100 * (v1 ? Number(b.readBigUInt64BE(40)) : b.readUInt32BE(32))) / scale) / 100;
        break;
      }
      const length = b.readUInt32BE(0) === 1 ? Number(b.readBigUInt64BE(8)) : b.readUInt32BE(0);
      if (length < 8) break;
      pos += length;
    }
  } catch {
    // unreadable: no length
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
  lengths.set(file, { key, seconds });
  return seconds;
}

/** A file of renders/ as the page needs it, or null when it is not there (or not finished). */
function rendered(name) {
  try {
    const file = path.join(RENDERS, name);
    const st = fs.statSync(file);
    if (!st.isFile() || (name.endsWith(".mp4") && !wholeMp4(file, st.size))) return null;
    const out = { url: `/media/${encodeURIComponent(name)}`, bytes: st.size, mtime: Math.round(st.mtimeMs) };
    if (name.endsWith(".mp4")) out.seconds = mp4Seconds(file, st);
    return out;
  } catch {
    return null;
  }
}

const making = new Map(); // dossier → its small cover, while ffmpeg draws it

/**
 * The cover of a dossier as the list shows it: 360 px wide, a few dozen Ko. The covers are 1080 × 1920
 * PNGs of 1,5 Mo each, and a phone that draws twenty of them as thumbnails crawls. Made on the first
 * ask and again after a new `npm run cover`; without ffmpeg on this PC, the cover itself is handed out.
 * Resolves with the file to send, or null when the dossier has no cover.
 */
function vignette(dir) {
  // a short's cover, or a long's first YouTube thumbnail (16:9: the same 360 px wide)
  const cover = [`${dir}-couverture.png`, `${dir}-miniature.png`].map((name) => path.join(RENDERS, name)).find((file) => fs.existsSync(file)) ?? "";
  const small = path.join(VIGNETTES, `${dir}.jpg`);
  let drawn;
  try {
    drawn = fs.statSync(cover).mtimeMs;
  } catch {
    return Promise.resolve(null);
  }
  try {
    if (fs.statSync(small).mtimeMs >= drawn) return Promise.resolve(small);
  } catch {
    // not made yet
  }
  const ffmpeg = tool("ffmpeg");
  if (!ffmpeg) return Promise.resolve(cover);
  if (!making.has(dir)) {
    making.set(
      dir,
      new Promise((resolve) => {
        const draft = path.join(VIGNETTES, `${dir}.${process.pid}.jpg`); // swapped in once whole: a page never gets half an image
        let over = false;
        const done = (ok) => {
          if (over) return;
          over = true;
          making.delete(dir);
          try {
            if (!ok) throw new Error("ffmpeg");
            fs.renameSync(draft, small);
            resolve(small);
          } catch {
            fs.rmSync(draft, { force: true });
            resolve(cover);
          }
        };
        try {
          fs.mkdirSync(VIGNETTES, { recursive: true });
          const child = spawn(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", "-i", cover, "-vf", "scale=360:-2:flags=lanczos", "-q:v", "4", draft], { stdio: "ignore", windowsHide: true });
          child.on("error", () => done(false));
          child.on("exit", (code) => done(code === 0));
        } catch {
          done(false);
        }
      }),
    );
  }
  return making.get(dir);
}

function postOf(post) {
  if (!post || typeof post !== "object") return null;
  return {
    caption: typeof post.caption === "string" ? post.caption : "",
    hashtags: Array.isArray(post.hashtags) ? post.hashtags.filter((t) => typeof t === "string") : [],
    pinned: typeof post.pinned === "string" ? post.pinned : "",
    // the same film on the other two platforms (scripts/posts.mjs)
    instagram: alsoOn(post.instagram, ["caption"]),
    // a long's block also carries the other titles of YouTube's test, its pinned comment and the end-screen reminder
    youtube: alsoOn(post.youtube, ["title", "description", "pinned", "endScreen", "related", "relatedWhy"], ["titleAlts"]), // related : le long à mettre en « vidéo associée » d'un Short ("L04"), quand le bureau ne doit pas le deviner
  };
}

function alsoOn(block, fields, lists = []) {
  if (!block || typeof block !== "object") return null;
  const strings = (x) => (Array.isArray(x) ? x.filter((t) => typeof t === "string") : []);
  const out = { hashtags: strings(block.hashtags) };
  for (const f of fields) out[f] = typeof block[f] === "string" ? block[f] : "";
  for (const f of lists) out[f] = strings(block[f]);
  return out;
}

/**
 * The three thumbnails of a long, for YouTube's A/B test (npm run cover -- <ep>, --alt 2, --alt 3):
 * <dossier>-miniature.png reads episode.json → "thumb", -miniature-2.png "thumb2", -miniature-3.png "thumb3".
 * Each comes with the words drawn on it, so that the page can say which is which.
 */
function thumbnailsOf(dir, ep) {
  return ["", "2", "3"]
    .map((n) => {
      const file = rendered(`${dir}-miniature${n ? `-${n}` : ""}.png`);
      if (!file) return null;
      const cfg = isMap(ep[`thumb${n}`]) ? ep[`thumb${n}`] : {};
      const title = Array.isArray(cfg.title) ? cfg.title.filter((t) => typeof t === "string").join(" ") : "";
      return { n: n ? Number(n) : 1, ...file, title, tag: typeof cfg.tag === "string" ? cfg.tag : "", tone: cfg.tone === "veille" ? "veille" : "signal" };
    })
    .filter(Boolean);
}

/** The folders of episodes/ that hold an episode.json, or an eclate.json (an « On l'ouvre », E01…: same film, cover and
 * post as a short, made by scripts/eclate.mjs): the only names a URL may use for a dossier. */
function episodeDirs() {
  let dirs = [];
  try {
    dirs = fs.readdirSync(EPISODES, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  } catch {
    // no episodes/ yet
  }
  return dirs.filter((dir) => fs.existsSync(path.join(EPISODES, dir, "episode.json")) || fs.existsSync(path.join(EPISODES, dir, "eclate.json")));
}

/** What a dossier is called. An episode.json caught half-written says nothing: the folder name ("002-airbag") does. */
function named(ep, dir) {
  const [, num, rest] = /^(\d+)-(.+)$/.exec(dir) ?? [];
  return { id: String(ep.id ?? num ?? dir), slug: String(ep.slug ?? rest ?? dir), title: String(ep.title ?? rest ?? dir) };
}

/* ---------------------------------------------------------------- what is online */

const isMap = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
/** object[key] for a key that came in a URL or a body: its own entries only, never what every object inherits. */
const own = (object, key) => (isMap(object) && Object.hasOwn(object, key) ? object[key] : undefined);

/** The ticks of the desk, as metrics/publication.json keeps them: { dossier: { platform: date | true | false } }. */
function publication() {
  const kept = readJson(PUBLICATION)?.dossiers;
  return isMap(kept) ? kept : {};
}

/**
 * Where one dossier is online: for each platform a date ("2026-10-09T18:22": when it was ticked),
 * true (online, nobody knows since when) or false. A dossier nobody ticked for TikTok falls back on
 * the date of metrics/audience.json (`publie`), where the first films were written down by hand.
 */
function postedOf(dir, kept, audience, platforms = PLATFORMS) {
  const mine = own(kept, dir);
  const out = {};
  for (const platform of platforms) {
    const value = own(mine, platform);
    out[platform] = value === true || (typeof value === "string" && value !== "") ? value : false;
  }
  if (platforms.includes("tiktok") && own(mine, "tiktok") === undefined) {
    const known = own(own(audience, /^\d+/.exec(dir)?.[0] ?? ""), "publie");
    if (typeof known === "string" && known !== "") out.tiktok = known;
  }
  return out;
}

/**
 * A time a film is programmed for, as the page sends it: a local date and time to the minute, a real one,
 * no more than 75 days ahead (Instagram's own limit, the longest of the three) nor 30 days behind (a film
 * ticked late, at the hour it really went up).
 */
function programmable(at) {
  const m = typeof at === "string" ? /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(at) : null;
  if (!m) return false;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const when = new Date(y, mo - 1, d, h, mi);
  if (when.getFullYear() !== y || when.getMonth() !== mo - 1 || when.getDate() !== d || when.getHours() !== h || when.getMinutes() !== mi) return false;
  const day = 86400000;
  return when.getTime() > Date.now() - 30 * day && when.getTime() < Date.now() + 75 * day;
}

/** Now, the way audience.json writes its dates: local time, to the minute. */
function stamp() {
  const d = new Date();
  const two = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`;
}

/**
 * Keep what the page ticked for one dossier — { platform: "now" | true | false | { at } } — and say what changed.
 * "now" is a film that has just gone up: it is dated. true is one that was already online (the ticks
 * a phone kept for itself before the PC did): no date is made up for it. { at: "2026-12-19T20:00" } is a
 * film programmed on the platform (TikTok Studio, Instagram, YouTube Studio): the date is the one it goes
 * up at, so a date still to come reads « programmé », and « en ligne » once it has passed. A programmed
 * date can be moved; a date already passed is never rewritten. Read, changed and written in one go,
 * without a pause in between: two ticks sent at once cannot cross.
 */
function keepPublication(dir, asked) {
  const file = readJson(PUBLICATION);
  const all = isMap(file?.dossiers) ? file.dossiers : {};
  const audience = readJson(AUDIENCE)?.episodes;
  const platforms = platformsOf(dir);
  const before = postedOf(dir, all, audience, platforms);
  const written = postedOf(dir, {}, audience, platforms); // what audience.json says on its own
  const mine = { ...(isMap(own(all, dir)) ? all[dir] : {}) };
  const said = [];
  const now = stamp();
  for (const [platform, on] of Object.entries(asked)) {
    const was = before[platform];
    const ahead = typeof was === "string" && was.length > 10 && was > now; // programmed, not up yet
    if (isMap(on)) {
      if (was && !ahead) continue; // already up: its date stays
      if (was === on.at) continue;
      mine[platform] = on.at;
      said.push(`${platform} ${on.at > now ? `programmé ${on.at.replace("T", " à ")}` : `en ligne (${on.at.replace("T", " à ")})`}`);
      continue;
    }
    if (Boolean(was) === (on !== false)) continue; // already so: a date that is there is never rewritten
    // unticked by mistake, ticked again: the date written down by hand comes back, rather than today's
    if (on !== false && written[platform]) delete mine[platform];
    else mine[platform] = on === "now" ? now : on;
    said.push(`${platform} ${on === false ? (ahead ? "déprogrammé" : "retiré") : "en ligne"}`);
  }
  if (said.length === 0) return said;
  const kept = { ...all, [dir]: mine };
  if (Object.keys(mine).length === 0) delete kept[dir];
  const next = {
    "//": "Ce qui est en ligne, plateforme par plateforme : tenu par le bureau de publication (npm run front), une case par plateforme. Une date = le moment où la case a été cochée (en postant : l'heure de la mise en ligne) ; une date encore à venir = programmé pour cette heure-là sur la plateforme ; true = en ligne, date inconnue ; false = décoché. Sans ligne ici, TikTok se lit dans audience.json (`publie`).",
    dossiers: Object.fromEntries(Object.entries(kept).sort(([a], [b]) => a.localeCompare(b, "fr", { numeric: true }))),
  };
  // written beside, then swapped in: a page that reads at that instant never finds half a file
  const draft = `${PUBLICATION}.${process.pid}.tmp`;
  fs.mkdirSync(path.dirname(PUBLICATION), { recursive: true });
  fs.writeFileSync(draft, `${JSON.stringify(next, null, 2)}\n`);
  fs.renameSync(draft, PUBLICATION);
  return said;
}

/**
 * The format of a dossier, as kit/series.json names them: episode.json → "serie" when it says, else read off
 * its id the way `npm run new` chooses it (E01 an « On l'ouvre », CR01 a Compte à rebours, L01 a long…).
 * The page draws, schedules and reminds by format: a new format is a line in kit/series.json and one in front/bureau.js.
 */
function serieOf(dir, ep) {
  if (typeof ep.serie === "string" && /^[a-z-]+$/.test(ep.serie)) return ep.serie;
  if (/^E\d/.test(dir)) return "eclate";
  if (/^CR\d/.test(dir)) return "compte-a-rebours";
  if (/^HS\d/.test(dir)) return "hors-serie";
  if (/^B\d/.test(dir)) return "boutique";
  if (/^C\d/.test(dir)) return "compilation";
  if (isLong(dir)) return "long";
  return "dossier";
}

/** What kit/series.json calls each series in public ({ eclate: { tag: "On l'ouvre", numero: "N°" } }): the page reads the names there, never its own copy. */
function seriesNames() {
  const all = readJson(path.join(ROOT, "kit", "series.json"));
  const out = {};
  for (const [key, s] of Object.entries(isMap(all) ? all : {})) {
    if (isMap(s) && typeof s.tag === "string") out[key] = { tag: s.tag, numero: typeof s.numero === "string" ? s.numero : "" };
  }
  return out;
}

/** Is this dossier a long (16:9)? Read off its page, the way cover.mjs reads it. */
// (a compilation, C01…, is a 16:9 YouTube film assembled by compil.mjs: it has no page to read)
const isLong = (dir) => /^C\d/.test(dir) || frameOf(path.join(EPISODES, dir)).long;
/** Where a dossier goes up: the three platforms for a short, YouTube alone for a long. */
const platformsOf = (dir) => (isLong(dir) ? LONG_PLATFORMS : PLATFORMS);

/** Every episode folder, newest id first. Renders are named after the folder. */
function dossiers() {
  const kept = publication();
  const audience = readJson(AUDIENCE)?.episodes;
  return episodeDirs()
    .map((dir) => {
      // an episode.json caught half-written must not take the desk down: fall back on the folder name
      const ep = readJson(path.join(EPISODES, dir, "episode.json")) ?? readJson(path.join(EPISODES, dir, "eclate.json")) ?? {};
      if (isLong(dir)) {
        // a long: the 16:9 film (≈ 1 Go, played in byte ranges), its three thumbnails, its subtitles
        const thumbnails = thumbnailsOf(dir, ep);
        const files = { video: rendered(`${dir}.mp4`), thumbnails, srt: rendered(`${dir}.srt`), cover: thumbnails[0] ?? null };
        if (files.cover) files.thumb = { url: `/vignette/${encodeURIComponent(dir)}`, mtime: files.cover.mtime };
        return {
          ...named(ep, dir),
          dir,
          serie: serieOf(dir, ep),
          long: true,
          platforms: LONG_PLATFORMS,
          post: postOf(ep.post),
          files,
          ready: files.video !== null,
          posted: postedOf(dir, kept, audience, LONG_PLATFORMS),
          voiced: fs.existsSync(path.join(EPISODES, dir, "audio", "vo.json")),
          booth: false, // a long's voice is recorded chapter by chapter: no takes to compare
        };
      }
      const files = {
        video: rendered(`${dir}.mp4`),
        cover: rendered(`${dir}-couverture.png`),
        preview: rendered(`${dir}-apercu.mp4`),
        phone: rendered(`${dir}-iphone.mp4`), // the copy under 30 Mio (npm run phone): what the page plays, when it is the same film
        tiktok: rendered(`${dir}-tiktok.mp4`), // the film stopped on the comment question (npm run coupe): what goes on TikTok, and on YouTube Shorts from 081 on
        tiktokPhone: rendered(`${dir}-tiktok-iphone.mp4`), // the copy under 30 Mio of that short version, when there is one
        mute: rendered(`${dir}-apercu-muet.mp4`), // a film waiting for its voice
        draft: rendered(`${dir}-draft.mp4`), // the draft (render --draft, eclate film --draft): what the page plays while the film is not rendered
      };
      if (files.cover) files.thumb = { url: `/vignette/${encodeURIComponent(dir)}`, mtime: files.cover.mtime };
      const serie = serieOf(dir, ep);
      return {
        ...named(ep, dir),
        dir,
        serie,
        long: false,
        platforms: PLATFORMS,
        post: postOf(ep.post),
        files,
        ready: files.video !== null,
        posted: postedOf(dir, kept, audience),
        // an « On l'ouvre » keeps its take as audio/voix.json (eclate voix), a dossier as audio/vo.json (npm run voice)
        voiced: fs.existsSync(path.join(EPISODES, dir, "audio", serie === "eclate" ? "voix.json" : "vo.json")),
        seconds: Number.isFinite(ep.duration) ? ep.duration : null, // an « On l'ouvre » says how long its loop is
        booth: boothOf(dir) !== null, // a voice comped phrase by phrase: its recordings can be compared on /voix.html
      };
    })
    .sort((a, b) => b.id.localeCompare(a.id, "fr", { numeric: true }) || b.dir.localeCompare(a.dir));
}

/** Everything the desk's page draws, read from the disk at this instant. */
// caps.hours : le calendrier garde une heure (« 2026-12-27T22:00 ») ; caps.releves : les vues de metrics/vues-tiktok.json sont lues
// caps.schedule : ce serveur sait garder un « programmé » (une plateforme datée dans le futur) ; un ancien ne le sait pas
const desk = () => ({ profile: profile(), dossiers: withViews(dossiers()), accounts: true, essais: essais(), series: seriesNames(), caps: { schedule: true, hours: true, releves: true, hold: true } });

function profile() {
  const p = readJson(path.join(BRAND, "profil.json")) ?? {};
  // `bio` is TikTok's (80 characters); `bios` the other platforms' — Instagram (150), YouTube (the channel's description)
  const bios = p.bios && typeof p.bios === "object" ? p.bios : {};
  return {
    name: String(p.name ?? ""),
    handle: String(p.handle ?? ""),
    bio: String(p.bio ?? ""),
    instagram: String(bios.instagram ?? ""),
    youtube: String(bios.youtube ?? ""),
    accounts: accountsOf(p),
  };
}

/** The three accounts as brand/profil.json → "comptes" names them: { platform: { handle, url } }. */
function accountsOf(p = readJson(path.join(BRAND, "profil.json")) ?? {}) {
  const out = {};
  for (const platform of PLATFORMS) {
    const a = own(p.comptes, platform);
    if (isMap(a) && typeof a.url === "string" && /^https:\/\//.test(a.url)) out[platform] = { handle: String(a.handle ?? ""), url: a.url };
  }
  return out;
}

/* ---------------------------------------------------------------- the release calendar */

// The day each dossier is planned to go out, when Merwan fixed one on the desk: metrics/calendrier.json,
// { dossiers: { "<dossier>": "YYYY-MM-DD" } }, or "YYYY-MM-DDTHH:MM" for a film with an hour of its own. A dossier with no date gets one proposed by the page
// (a short a day at 20 h, the longs on Tuesday, Thursday and Saturday): nothing is written for a proposal.
const CALENDAR = path.join(ROOT, "metrics", "calendrier.json");

function planned() {
  const kept = readJson(CALENDAR)?.dossiers;
  return isMap(kept) ? kept : {};
}

function keepPlanned(dir, date) {
  const all = { ...planned() };
  if (date === null) delete all[dir];
  else all[dir] = date;
  const next = {
    "//": "Le jour de sortie prévu de chaque dossier, fixé sur le bureau (onglet Calendrier). Sans ligne ici, le bureau propose un jour (un court par jour à 20 h, un « On l'ouvre » par jour à 22 h, les longs mardi, jeudi et samedi) sans rien écrire. Une heure à part s'écrit avec le jour : « 2026-12-27T22:00 ».",
    dossiers: Object.fromEntries(Object.entries(all).sort(([a], [b]) => a.localeCompare(b, "fr", { numeric: true }))),
  };
  const draft = `${CALENDAR}.${process.pid}.tmp`;
  fs.mkdirSync(path.dirname(CALENDAR), { recursive: true });
  fs.writeFileSync(draft, `${JSON.stringify(next, null, 2)}\n`);
  fs.renameSync(draft, CALENDAR);
}

/** POST /api/calendrier/<dossier>: { date: "YYYY-MM-DD" | "YYYY-MM-DDTHH:MM" | null } — then answer with the desk as it now stands. */
async function calendarPost(req, res, dir) {
  const asked = await postedJson(req, dir, "Origine refusée : seule la page du bureau peut changer le calendrier");
  const date = isMap(asked) ? asked.date : undefined;
  if (date !== null && !(typeof date === "string" && /^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/.test(date) && !Number.isNaN(Date.parse(date)))) {
    throw refuse(400, 'Corps attendu : { date: "AAAA-MM-JJ" } ou { date: null }');
  }
  try {
    keepPlanned(dir, date);
  } catch (err) {
    console.error(`  ✗ calendrier ${dir}: ${err.stack ?? err.message}`);
    throw refuse(500, "Le PC n'a pas pu écrire metrics/calendrier.json");
  }
  note(`calendrier : ${dir} → ${date ?? "date retirée"} (${who(req)})`);
  return json(req, res, desk());
}

/* ---------------------------------------------------------------- the Instagram trial reels */

// metrics/reels-essai.json: one trial reel an evening (shown to non-followers only, off the grid),
// { bio, reels: [{ day, hour, id, title, dir, file, why, caption, hashtags, posted }] }. The page shows
// tonight's in Publier and every one of them in the calendar; its tick comes back here (POST /api/essai/<day>).
const ESSAIS = path.join(ROOT, "metrics", "reels-essai.json");

function essais() {
  const file = readJson(ESSAIS);
  if (!isMap(file) || !Array.isArray(file.reels)) return null;
  let names = [];
  try {
    names = fs.readdirSync(RENDERS);
  } catch {
    // no render folder yet
  }
  const reels = file.reels
    .filter((r) => isMap(r) && typeof r.day === "string" && /^\d{4}-\d\d-\d\d$/.test(r.day))
    .map((r) => {
      const name = typeof r.file === "string" && names.includes(r.file) ? r.file : null;
      let size = 0;
      if (name) {
        try {
          size = fs.statSync(path.join(RENDERS, name)).size;
        } catch {
          // gone between the listing and now
        }
      }
      return {
        day: r.day,
        hour: Number.isInteger(r.hour) ? r.hour : 21,
        id: String(r.id ?? ""),
        title: String(r.title ?? ""),
        dir: String(r.dir ?? ""),
        file: name ? { name, url: `/media/${encodeURIComponent(name)}`, size } : null,
        why: String(r.why ?? ""),
        caption: String(r.caption ?? ""),
        hashtags: String(r.hashtags ?? ""),
        posted: typeof r.posted === "string" && r.posted !== "" ? r.posted : false,
      };
    })
    .sort((a, b) => a.day.localeCompare(b.day));
  return { bio: String(file.bio ?? ""), reels };
}

/** POST /api/essai/<day>: { posted: "now" | false } — the trial reel of that evening is up (or not), then the desk as it now stands. */
async function essaiPost(req, res, day) {
  const file = readJson(ESSAIS);
  const reel = isMap(file) && Array.isArray(file.reels) && typeof day === "string" ? file.reels.find((r) => isMap(r) && r.day === day) : null;
  const asked = await postedJson(req, reel ? day : null, "Origine refusée : seule la page du bureau peut cocher un réel d'essai");
  const on = isMap(asked) ? asked.posted : undefined;
  if (on !== "now" && on !== false) throw refuse(400, 'Corps attendu : { posted: "now" } ou { posted: false }');
  const already = typeof reel.posted === "string" && reel.posted !== "";
  if (already !== (on === "now")) {
    reel.posted = on === "now" ? stamp() : false;
    try {
      const draft = `${ESSAIS}.${process.pid}.tmp`;
      fs.writeFileSync(draft, `${JSON.stringify(file, null, 2)}\n`);
      fs.renameSync(draft, ESSAIS);
    } catch (err) {
      console.error(`  ✗ réel d'essai ${day}: ${err.stack ?? err.message}`);
      throw refuse(500, "Le PC n'a pas pu écrire metrics/reels-essai.json");
    }
    note(`réel d'essai ${day} (${reel.id}) : ${on === "now" ? "posté" : "décoché"} (${who(req)})`);
  }
  return json(req, res, desk());
}

/* ---------------------------------------------------------------- the views of each film */

const VIEWS = path.join(ROOT, "metrics", "vues-par-film.json");
const TIKTOK_VIEWS = path.join(ROOT, "metrics", "vues-tiktok.json"); // npm run releve: every video's public page, day by day

const EXPORTS = path.join(ROOT, "metrics", "exports");
let holdsCache = { key: "", holds: {} };
/**
 * Who is still there at 3 s and 10 s, film by film: { "070": { s3, s10, date } }, from the TikTok tables of every
 * metrics/exports/<date>/releve.md, the latest figure winning. Same tables as scripts/accroches.mjs: « Film » first,
 * then « Courbe » (% at 1, 2, 3, 5, 7, 10, 15, 20, 30, 45, 60 s) or « 3 s » and « 10 s ».
 */
function tiktokHolds() {
  let files = [];
  try {
    files = fs.readdirSync(EXPORTS).sort().map((date) => ({ date, file: path.join(EXPORTS, date, "releve.md") })).filter((x) => fs.existsSync(x.file));
  } catch {
    return {};
  }
  const key = files.map((x) => `${x.date}:${fs.statSync(x.file).mtimeMs}`).join("|");
  if (holdsCache.key === key) return holdsCache.holds;
  const holds = {};
  const nums = (cell = "") => cell.split(/\s+/).filter(Boolean).map((x) => Number(x.replace(",", "."))).filter(Number.isFinite);
  for (const { date, file } of files) {
    let header = null;
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      if (!line.startsWith("|")) {
        header = null;
        continue;
      }
      const c = line.split("|").slice(1, -1).map((x) => x.replace(/\*\*/g, "").trim());
      if (c[0] === "Film" || c[0] === "Reel") {
        header = c[0] === "Film" ? c : null;
        continue;
      }
      const id = header && /^(\d{3}|[A-Z]{1,2}\d{2})(?=\s|$)/.exec(c[0])?.[1];
      if (!id) continue;
      const curve = nums(c[header.indexOf("Courbe")]);
      const s3 = curve.length === 11 ? curve[2] : nums(c[header.indexOf("3 s")])[0];
      const s10 = curve.length === 11 ? curve[5] : nums(c[header.indexOf("10 s")])[0];
      if (Number.isFinite(s3)) holds[id] = { s3, s10: Number.isFinite(s10) ? s10 : (holds[id]?.s10 ?? null), date };
    }
  }
  holdsCache = { key, holds };
  return holds;
}

/** Each dossier's last TikTok count in metrics/vues-tiktok.json: { dir: { vues, likes, date, seconds } }. Posted twice: the newer video. */
function tiktokReleves() {
  const videos = readJson(TIKTOK_VIEWS)?.videos;
  const out = {};
  const list = Object.values(isMap(videos) ? videos : {}).filter((v) => isMap(v) && typeof v.ep === "string" && isMap(v.releves));
  for (const v of list.sort((a, b) => String(a.publie).localeCompare(String(b.publie)))) {
    const day = Object.keys(v.releves).sort().pop();
    const r = day && v.releves[day];
    if (!isMap(r) || !Number.isFinite(r.vues)) continue;
    out[v.ep] = { vues: r.vues, likes: Number.isFinite(r.likes) ? r.likes : null, date: day, seconds: Number.isFinite(v.duree) ? v.duree : null };
  }
  return out;
}

/**
 * What each film did, platform by platform, from the last relevé that names it: metrics/vues-par-film.json
 * (relevé by relevé), then audience.json (the first films, written by hand). A number is always given with
 * its date: a count of three weeks ago is not today's.
 */
function withViews(list) {
  const holds = tiktokHolds();
  const audience = readJson(AUDIENCE)?.episodes ?? {};
  const releves = isMap(readJson(VIEWS)?.releves) ? readJson(VIEWS).releves : {};
  const dates = Object.keys(releves).sort(); // oldest first: a newer relevé overwrites
  const plan = planned();
  const live = tiktokReleves();
  const pick = (block, date) =>
    isMap(block) && Number.isFinite(block.vues) ? { vues: block.vues, likes: Number.isFinite(block.likes) ? block.likes : null, date: String(block.releve ?? date ?? "").slice(0, 10) } : null;
  return list.map((d) => {
    const a = own(audience, d.id);
    const views = { tiktok: pick(a, null), instagram: pick(own(a, "instagram"), null), youtube: pick(own(a, "youtube"), null) };
    if (isMap(own(a, "youtube")) && typeof a.youtube.id === "string") views.youtubeId = a.youtube.id;
    for (const date of dates) {
      for (const platform of PLATFORMS) {
        const got = pick(own(own(releves[date], platform), d.id), date);
        if (got) views[platform] = got;
      }
    }
    const last = own(live, d.dir);
    if (last && !(views.tiktok && views.tiktok.date > last.date)) views.tiktok = last;
    const day = own(plan, d.dir);
    return { ...d, views, hold: own(holds, d.id) ?? null, planned: typeof day === "string" ? day : null };
  });
}

/* ---------------------------------------------------------------- the accounts, live */

// What the three public profile pages say (followers, likes, videos), read by the PC — the phone could
// not (another site) — at most every quarter of an hour, and kept day by day in metrics/comptes.json so
// that the page can say how much each account grew. The per-film views are not on these pages without
// signing in: they come from the relevés (above). YouTube's official feed gives the views of its last 15 videos.
const COMPTES = path.join(ROOT, "metrics", "comptes.json");
const FRESH_MS = 15 * 60 * 1000;
const UA = "SystemeDecode-bureau/1.0 (usage personnel)";
let accountsCache = null; // { at, data }
let accountsBusy = null;

async function page(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "fr-FR,fr;q=0.9" }, redirect: "follow", signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

/** "41K", "1,15 k", "2,3 M", "2 375" → { n, approx }. */
function count(text) {
  const m = /([\d][\d\s  .,]*)\s*([kKmM])?/.exec(String(text ?? ""));
  if (!m) return null;
  const raw = m[1].replace(/[\s  ]/g, "");
  if (m[2]) {
    const n = Number(raw.replace(",", "."));
    return Number.isFinite(n) ? { n: Math.round(n * (/m/i.test(m[2]) ? 1e6 : 1e3)), approx: true } : null;
  }
  const n = Number(raw.replace(/[.,]/g, ""));
  return Number.isFinite(n) ? { n, approx: false } : null;
}

const entities = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, x) => String.fromCodePoint(parseInt(x, 16))).replace(/&#(\d+);/g, (_, x) => String.fromCodePoint(Number(x))).replace(/&amp;/g, "&").replace(/&quot;/g, '"');

async function tiktokAccount(url) {
  const html = await page(url);
  const m = /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/.exec(html);
  const info = m ? JSON.parse(m[1])?.__DEFAULT_SCOPE__?.["webapp.user-detail"]?.userInfo : null;
  const s = info?.stats;
  if (!s || !Number.isFinite(s.followerCount)) throw new Error("page sans chiffres");
  return { followers: s.followerCount, approx: false, likes: s.heartCount ?? s.heart ?? null, videos: s.videoCount ?? null, name: info.user?.nickname ?? "" };
}

async function instagramAccount(url) {
  const html = await page(url);
  const meta = /<meta[^>]+(?:property="og:description"|name="description")[^>]+content="([^"]+)"/.exec(html)?.[1];
  if (!meta) throw new Error("page sans chiffres");
  const text = entities(meta);
  const followers = count(/([\d\s.,  ]+\s*[kKmM]?)\s*(?:followers|abonnés)/i.exec(text)?.[1]);
  const posts = count(/([\d\s.,  ]+\s*[kKmM]?)\s*(?:publications|posts)/i.exec(text)?.[1]);
  if (!followers) throw new Error("page sans chiffres");
  return { followers: followers.n, approx: followers.approx, videos: posts?.n ?? null };
}

async function youtubeAccount(url) {
  const html = await page(url);
  const channel = /"externalId":"(UC[\w-]{22})"/.exec(html)?.[1] ?? null;
  const subs = count(/"content":"([^"]*?)\s*(?:abonnés|subscribers)"/.exec(html)?.[1]);
  const videos = count(/"content":"([^"]*?)\s*(?:vidéos|videos)"/.exec(html)?.[1]);
  if (!subs) throw new Error("page sans chiffres");
  let latest = [];
  if (channel) {
    try {
      const xml = await page(`https://www.youtube.com/feeds/videos.xml?channel_id=${channel}`);
      latest = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
        id: /<yt:videoId>([^<]+)</.exec(e)?.[1] ?? "",
        title: entities(/<title>([^<]*)<\/title>/.exec(e)?.[1] ?? ""),
        published: /<published>([^<]+)</.exec(e)?.[1] ?? "",
        views: Number(/<media:statistics views="(\d+)"/.exec(e)?.[1] ?? NaN),
        likes: Number(/<media:starRating count="(\d+)"/.exec(e)?.[1] ?? NaN),
      })).filter((v) => v.id);
    } catch {
      // the feed is a bonus: the account's figures stand without it
    }
  }
  return { followers: subs.n, approx: subs.approx, videos: videos?.n ?? null, latest };
}

const READERS = { tiktok: tiktokAccount, instagram: instagramAccount, youtube: youtubeAccount };

/** Today's figures written in metrics/comptes.json (the last read of the day wins). Returns the whole history. */
function keepAccounts(accounts) {
  const file = readJson(COMPTES);
  const releves = isMap(file?.releves) ? file.releves : {};
  const today = stamp().slice(0, 10);
  const day = { ...(isMap(releves[today]) ? releves[today] : {}) };
  for (const [platform, a] of Object.entries(accounts)) {
    if (a.error) continue;
    day[platform] = Object.fromEntries(Object.entries({ abonnes: a.followers, approx: a.approx || undefined, likes: a.likes ?? undefined, videos: a.videos ?? undefined }).filter(([, v]) => v !== undefined));
  }
  if (Object.keys(day).length === 0) return releves;
  const next = {
    "//": "Les abonnés de chaque compte, jour par jour : lus sur les pages publiques par le bureau (npm run front, au plus tous les quarts d'heure). approx = le chiffre arrondi que la page affiche (« 41 K »). Les premières lignes sont recopiées des relevés.",
    releves: Object.fromEntries(Object.entries({ ...releves, [today]: day }).sort(([a], [b]) => a.localeCompare(b))),
  };
  try {
    const draft = `${COMPTES}.${process.pid}.tmp`;
    fs.writeFileSync(draft, `${JSON.stringify(next, null, 2)}\n`);
    fs.renameSync(draft, COMPTES);
  } catch (err) {
    console.error(`  ✗ comptes : ${err.message}`);
  }
  return next.releves;
}

/** The three accounts, read again when the last read is older than a quarter of an hour (or `force`, at most once a minute). */
async function liveAccounts(force = false) {
  const age = accountsCache ? Date.now() - accountsCache.at : Infinity;
  if (accountsCache && age < (force ? 60 * 1000 : FRESH_MS)) return accountsCache.data;
  if (!accountsBusy) {
    accountsBusy = (async () => {
      const where = accountsOf();
      const accounts = {};
      await Promise.all(
        Object.entries(where).map(async ([platform, a]) => {
          try {
            accounts[platform] = { ...a, ...(await READERS[platform](a.url)) };
          } catch (err) {
            // a page that did not answer: the last figures known are shown, with their date
            accounts[platform] = { ...a, error: err.name === "TimeoutError" ? "pas de réponse" : err.message };
          }
        }),
      );
      // the video feed sometimes answers empty: keep the last list rather than show nothing
      const before = accountsCache && accountsCache.data.accounts.youtube;
      if (accounts.youtube && !(accounts.youtube.latest || []).length && before && (before.latest || []).length) accounts.youtube.latest = before.latest;
      const history = keepAccounts(accounts);
      const data = { at: Date.now(), accounts, history };
      accountsCache = { at: data.at, data };
      return data;
    })().finally(() => (accountsBusy = null));
  }
  return accountsBusy;
}

/* ---------------------------------------------------------------- the listening booth: what was recorded */

/** A refusal a route words itself — a status and what to tell the phone: handle() answers it as it is. */
const refuse = (status, message) => Object.assign(new Error(message), { status });

/**
 * audio/vo.json of an episode, when it carries a booth: its voice was comped phrase by phrase out of
 * several recordings (voice.mjs). The single-take voice of the first episodes has none: null.
 */
function boothOf(dir) {
  const vo = readJson(path.join(EPISODES, dir, "audio", "vo.json"));
  const booth = vo?.booth;
  return isMap(vo?.comp) && isMap(booth) && isMap(booth.names) && isMap(booth.auto) && isMap(booth.beats) ? vo : null;
}

/** Seconds of sound in a PCM WAV, as its header counts them (bytes of samples ÷ bytes per second), or null. */
function wavSeconds(file) {
  let fd;
  try {
    fd = fs.openSync(file, "r");
    const head = Buffer.alloc(1024); // "fmt " and the start of "data" come first, with at most a small tag chunk between them
    const got = fs.readSync(fd, head, 0, head.length, 0);
    if (head.toString("latin1", 0, 4) !== "RIFF" || head.toString("latin1", 8, 12) !== "WAVE") return null;
    let perSecond = 0;
    for (let pos = 12; pos + 8 <= got; ) {
      const id = head.toString("latin1", pos, pos + 4);
      const length = head.readUInt32LE(pos + 4);
      if (id === "data") return perSecond > 0 ? Math.round((length / perSecond) * 1000) / 1000 : null;
      if (id === "fmt " && pos + 20 <= got) perSecond = head.readUInt32LE(pos + 16);
      pos += 8 + length + (length % 2); // chunks are padded to an even size
    }
    return null;
  } catch {
    return null;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

/** The whole comp as one file (audio/voix.wav), or null when it could not be assembled (no ffmpeg on this PC). */
function compOf(dir) {
  try {
    const file = path.join(EPISODES, dir, "audio", "voix.wav");
    const st = fs.statSync(file);
    if (!st.isFile()) return null;
    // rewritten at every new choice under the same name: its modification time is what tells the phone to fetch it again
    return { url: `/voix-audio/${encodeURIComponent(dir)}/comp`, bytes: st.size, mtime: Math.round(st.mtimeMs), seconds: wavSeconds(file) };
  } catch {
    return null;
  }
}

/**
 * The booth of one episode as its page needs it, rebuilt from the disk on every request like the rest
 * of the desk: each phrase, what the measurements chose for it, what the ear chose, and every recording
 * it can be heard in. Throws a refusal when there is no booth to open.
 */
function boothSession(dir) {
  const folder = path.join(EPISODES, dir);
  const { id, title } = named(readJson(path.join(folder, "episode.json")) ?? {}, dir);
  const vo = boothOf(dir);
  if (!vo) {
    throw refuse(
      404,
      fs.existsSync(path.join(folder, "audio", "vo.json"))
        ? `Le dossier ${id} n'a pas de cabine : sa voix n'a pas été montée prise par prise, il n'y a rien à comparer.`
        : `Le dossier ${id} n'a pas encore de voix : pas de cabine.`,
    );
  }
  let ep;
  let sched;
  try {
    ep = loadEpisode(folder);
    sched = schedule(ep);
  } catch (err) {
    // an episode.json or a vo.json caught half-written (a voice session running on the PC): it will read again in a moment
    console.error(`  ✗ cabine ${dir}: ${err.message}`);
    throw refuse(500, `Le dossier ${id} est illisible pour l'instant (episode.json ou audio/vo.json). Réessaie dans un instant.`);
  }
  // The comp no longer speaks this script (a phrase or its direction changed since the recordings):
  // nothing the booth would play is what the film will say.
  if (sched.estimated) {
    // (between backticks: what to type — the page sets it as code, so that "--" stays two hyphens)
    throw refuse(409, `La voix du dossier ${id} ne correspond plus à son script. Relance \`npm run voice -- ${id}\` sur le PC : sans \`--budget\` il n'enregistre rien, il dit ce qu'il manque.`);
  }

  const { picks, notes } = readPicks(folder);
  const { names, auto, beats: told } = vo.booth;
  const order = Object.keys(names); // as voice.mjs lists them, whole takes in the order they were recorded: "Prise 1" stays first
  const timing = new Map(sched.beats.map((b) => [b.id, b]));
  const num = (x) => (Number.isFinite(x) ? Math.round(x * 100) / 100 : null);
  const beats = ep.beats.map((beat) => {
    const { mood = "", takes } = own(told, beat.id) ?? {};
    const chosen = own(vo.comp, beat.id) ?? null;
    const note = own(notes, beat.id);
    const { start, end } = timing.get(beat.id);
    return {
      id: beat.id,
      text: beat.tokens.map((t) => t.d).join(" "), // as the viewer reads it: accents unmarked, "[50 km/h|Cinquante…]" shown as "50 km/h"
      vo: typeof beat.vo === "string" ? beat.vo : "",
      voAlt: Array.isArray(beat.voAlt) ? beat.voAlt.filter((line) => typeof line === "string") : [], // the other ways a retake may have been directed
      mood: String(mood),
      start, // where the phrase sits in the comp, in seconds
      end,
      chosen,
      auto: own(auto, beat.id) ?? null,
      // the ear's choice, as long as it is the one in the comp: voice.mjs ignores a pick whose recording was redone since
      manual: own(picks, beat.id) === chosen,
      note: typeof note === "string" ? note : "",
      takes: order
        .filter((rec) => isMap(own(takes, rec))) // not every recording has every phrase (a retake holds two or three)
        .map((rec) => {
          const t = takes[rec];
          return {
            id: rec,
            name: String(names[rec]),
            mood: String(t.mood ?? mood), // the intention this recording was given: a retake may try another one than the script's
            score: num(t.score),
            flags: Array.isArray(t.flags) ? t.flags.map(String) : [],
            register: num(t.register),
            spread: num(t.spread),
            rate: num(t.rate),
            pause: num(t.pause),
            seconds: num(t.seconds),
            level: num(t.level),
            url: `/voix-audio/${encodeURIComponent(dir)}/${encodeURIComponent(rec)}/${encodeURIComponent(beat.id)}`,
          };
        }),
    };
  });
  const comp = compOf(dir);
  return {
    dir,
    id,
    title,
    // Seconds of the comp. Read in the file when it is there: a build re-mixes it (a new "lead", a new
    // "hold") without touching vo.json, whose own figure then lags behind what is heard.
    duration: comp?.seconds ?? (Number.isFinite(vo.duration) ? vo.duration : null),
    comp,
    rendered: rendered(`${dir}.mp4`)?.mtime ?? null, // when the film on the desk was rendered: before this comp, or after?
    beats,
  };
}

/* ---------------------------------------------------------------- answers */

function text(res, status, message, headers = {}) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers });
  res.end(`${message}\n`);
}

function json(req, res, data) {
  const body = Buffer.from(JSON.stringify(data));
  res.writeHead(200, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": body.length,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(req.method === "HEAD" ? undefined : body);
}

const attachment = (name) =>
  `attachment; filename="${name.replace(/[^\x20-\x7e]|["\\]/g, "_")}"; filename*=UTF-8''${encodeURIComponent(name)}`;

/**
 * Stream one file, with byte ranges: iOS Safari refuses to play a video from a server that
 * cannot answer `Range` with a 206.
 */
function sendFile(req, res, file, { download = false } = {}) {
  let st;
  try {
    st = fs.statSync(file);
  } catch {
    return text(res, 404, "Introuvable");
  }
  if (!st.isFile()) return text(res, 404, "Introuvable");

  const size = st.size;
  const etag = `"${size.toString(16)}-${Math.round(st.mtimeMs).toString(16)}"`;
  const modified = st.mtime.toUTCString();
  const headers = {
    "Content-Type": MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream",
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-cache", // always revalidated: a re-render is never served stale
    ETag: etag,
    "Last-Modified": modified,
    "X-Content-Type-Options": "nosniff",
  };
  if (download) headers["Content-Disposition"] = attachment(path.basename(file));

  if (req.headers["if-none-match"] === etag) {
    res.writeHead(304, headers);
    return res.end();
  }

  let start = 0;
  let end = size - 1;
  let status = 200;
  const range = req.headers.range;
  const ifRange = req.headers["if-range"];
  // a range asked against another version of the file (If-Range) gets the whole new file instead
  if (range && size > 0 && (!ifRange || ifRange === etag || ifRange === modified)) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    // several ranges, or another unit: the header is ignored and the whole file is sent
    if (m && (m[1] !== "" || m[2] !== "")) {
      if (m[1] === "") start = Math.max(0, size - Number(m[2])); // "-500": the last 500 bytes
      else {
        start = Number(m[1]);
        if (m[2] !== "") end = Math.min(Number(m[2]), size - 1);
      }
      if (start > end) {
        res.writeHead(416, { ...headers, "Content-Range": `bytes */${size}`, "Content-Length": 0 });
        return res.end();
      }
      status = 206;
      headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
    }
  }

  headers["Content-Length"] = end - start + 1;
  res.writeHead(status, headers);
  if (req.method === "HEAD" || size === 0) return res.end();
  const stream = fs.createReadStream(file, { start, end });
  stream.on("error", () => res.destroy());
  res.on("close", () => stream.destroy()); // the phone gave up (seek, closed tab): stop reading
  stream.pipe(res);
}

/* ---------------------------------------------------------------- the listening booth: the ear's choices */

const BODY_MAX = 16 * 1024; // a POST carries a few ids and short notes: anything bigger does not come from the booth's page
const NOTE_MAX = 400; // what voice.mjs keeps of a note: a longer one is refused here rather than cut there without a word
const TOO_BIG = `Corps trop gros : ${BODY_MAX} octets au plus`;
const NO_DOSSIER = "Ce dossier n'existe pas sur le PC";
const shown = (value) => String(value).slice(0, 40); // an id sent by the phone, quoted back in a refusal

/**
 * Does this POST come from one of the desk's own pages? There is no password here: any page open on
 * any device of the Wi-Fi could post to this address. Browsers name the page that sends (Origin) on
 * every POST, and it has to be this very server. No Origin at all is a tool on the PC (curl), not a page.
 */
function ownPage(req) {
  const origin = req.headers.origin;
  if (origin === undefined) return true;
  try {
    const from = new URL(origin);
    return from.host === new URL(`${from.protocol}//${req.headers.host}`).host; // both read the same way: case, default port
  } catch {
    return false; // "null" (a sandboxed page, a local file), or no Host to compare with
  }
}

/** The body of a request, up to `max` bytes — counted as they arrive, whatever Content-Length claims. */
function readBody(req, max) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    const take = (chunk) => {
      size += chunk.length;
      if (size <= max) return void chunks.push(chunk);
      req.off("data", take); // the rest falls on the floor: the refusal leaves on a connection that is still whole
      reject(refuse(413, TOO_BIG));
    };
    req.on("data", take);
    req.once("end", () => resolve(Buffer.concat(chunks)));
    req.once("error", () => reject(refuse(400, "Requête interrompue")));
    req.once("close", () => reject(refuse(400, "Requête interrompue"))); // the phone gave up half-way (after "end", this changes nothing)
  });
}

/**
 * What the booth's page may ask for — { picks?: { phrase: recording | null }, notes?: { phrase: "…" } } —
 * checked against the session on disk. Left to itself, choose() takes a recording that does not exist
 * for the phrase, writes it in picks.json and keeps it out of the comp without a word.
 */
function boothPatch(asked, session) {
  if (!isMap(asked)) throw refuse(400, "Corps attendu : { picks: { phrase: enregistrement ou null }, notes: { phrase: texte } }");
  const stray = Object.keys(asked).find((key) => key !== "picks" && key !== "notes");
  if (stray !== undefined) throw refuse(400, `Champ inconnu : ${shown(stray)}`);
  const { picks = {}, notes = {} } = asked;
  if (!isMap(picks) || !isMap(notes)) throw refuse(400, "picks et notes sont des objets { phrase: valeur }");
  const beats = new Map(session.beats.map((b) => [b.id, b]));
  for (const id of [...Object.keys(picks), ...Object.keys(notes)]) {
    if (!beats.has(id)) throw refuse(400, `Phrase inconnue : ${shown(id)}`);
  }
  for (const [id, rec] of Object.entries(picks)) {
    // null hands the phrase back to the measurements
    if (rec !== null && !beats.get(id).takes.some((t) => t.id === rec)) throw refuse(400, `Enregistrement inconnu pour la phrase ${id} : ${shown(rec)}`);
  }
  for (const [id, words] of Object.entries(notes)) {
    if (typeof words !== "string") throw refuse(400, `La note de la phrase ${id} doit être un texte`);
    if (words.trim().length > NOTE_MAX) throw refuse(400, `Note trop longue pour la phrase ${id} : ${NOTE_MAX} caractères au plus`);
  }
  return { picks, notes };
}

// One comp at a time. choose() rewrites picks.json, vo.json and voix.wav and runs ffmpeg: two of them
// at once would cross their files. Each POST waits for the one before it, whatever its dossier.
let turn = Promise.resolve();
function inTurn(job) {
  const done = turn.then(job);
  turn = done.catch(() => {}); // a refusal must not hold up the next in line
  return done;
}

/** What one of the desk's own pages posts about a dossier, read as JSON — or the refusal that says why not. */
async function postedJson(req, dir, stranger) {
  if (!ownPage(req)) throw refuse(403, stranger);
  // JSON and nothing else: a form on another site cannot send that type, and a script there has to ask first (and is told no)
  if (!/^application\/json\s*(;|$)/i.test(req.headers["content-type"] ?? "")) throw refuse(415, "Type refusé : envoie du JSON (Content-Type: application/json)");
  if (Number(req.headers["content-length"]) > BODY_MAX) throw refuse(413, TOO_BIG);
  if (!dir) throw refuse(404, NO_DOSSIER);
  const body = await readBody(req, BODY_MAX);
  try {
    return JSON.parse(body.toString("utf8"));
  } catch {
    throw refuse(400, "JSON illisible");
  }
}

/** POST /api/publication/<dossier>: { platform: "now" | true | false | { at: "AAAA-MM-JJTHH:MM" } } — tick, untick or program, then answer with the desk as it now stands. */
async function publicationPost(req, res, dir) {
  const asked = await postedJson(req, dir, "Origine refusée : seule la page du bureau peut cocher un dossier");
  const platforms = platformsOf(dir);
  if (!isMap(asked) || Object.keys(asked).length === 0) throw refuse(400, `Corps attendu : { ${platforms.join(" | ")} : "now", true, false ou { at } }`);
  for (const [platform, on] of Object.entries(asked)) {
    if (!platforms.includes(platform)) throw refuse(400, `Plateforme inconnue pour ce dossier : ${shown(platform)}`);
    if (isMap(on)) {
      if (!programmable(on.at)) throw refuse(400, `Heure de programmation refusée pour ${platform} : AAAA-MM-JJTHH:MM, au plus 30 jours en arrière et 75 jours devant`);
      continue;
    }
    if (on !== "now" && on !== true && on !== false) throw refuse(400, `Valeur refusée pour ${platform} : "now", true, false ou { at }`);
  }
  let said;
  try {
    said = keepPublication(dir, asked);
  } catch (err) {
    console.error(`  ✗ publication ${dir}: ${err.stack ?? err.message}`);
    throw refuse(500, "Le PC n'a pas pu écrire metrics/publication.json (le détail est dans la fenêtre du serveur)");
  }
  if (said.length > 0) note(`${dir} : ${said.join(", ")} (${who(req)})`);
  return json(req, res, desk());
}

/** POST /api/voix/<dossier>: keep these recordings and these notes, then answer with the booth as it now stands. */
async function boothPost(req, res, dir) {
  const asked = await postedJson(req, dir, "Origine refusée : seule la page de la cabine peut envoyer un choix");
  const { patch, session } = await inTurn(async () => {
    const patch = boothPatch(asked, boothSession(dir)); // against the disk as the POST before this one left it
    try {
      await choose(path.join(EPISODES, dir), patch);
    } catch (err) {
      // choose() words what it will not keep (unknown phrase, malformed recording id) for Merwan: passed on as it is
      if (/^(Phrase inconnue|Enregistrement invalide)/.test(err.message)) throw refuse(400, err.message);
      // anything else is a comp that failed on this PC (ffmpeg, a file gone); a system error keeps its paths for this window
      console.error(`  ✗ cabine ${dir}: ${err.stack ?? err.message}`);
      const plain = err.constructor === Error && !err.code;
      throw refuse(500, `Le montage a échoué sur le PC${plain ? ` : ${err.message}` : " (le détail est dans la fenêtre du serveur)"}`);
    }
    return { patch, session: boothSession(dir) };
  });
  const name = (id, rec) => session.beats.find((b) => b.id === id)?.takes.find((t) => t.id === rec)?.name ?? rec;
  const said = [
    ...Object.entries(patch.picks).map(([id, rec]) => `${id} → ${rec === null ? "auto" : name(id, rec)}`),
    ...Object.keys(patch.notes).map((id) => `note sur ${id}`),
  ];
  note(`cabine ${dir} : ${said.length > 3 ? `${said.length} changements` : said.join(", ") || "montage refait"} (${who(req)})`);
  return json(req, res, session);
}

/** `file` (absolute) when it sits inside `folder`, else null — judged on the resolved path, once every ".." has been played out. */
function within(folder, file) {
  const rel = path.relative(folder, file);
  return rel !== "" && rel.split(path.sep)[0] !== ".." && !path.isAbsolute(rel) ? file : null;
}

/**
 * A sound of the booth: "comp" is the whole comp, "<recording>/<phrase>" the excerpt of one phrase in
 * one recording. The URL only names things; the file is the one vo.json gives for them, and it has to
 * be an MP3 inside the episode's audio folder — vo.json is a file like another, not trusted to point anywhere.
 */
function boothSound(req, res, dir, names) {
  const audio = path.join(EPISODES, dir, "audio");
  if (names.length === 1) return names[0] === "comp" ? sendFile(req, res, path.join(audio, "voix.wav")) : text(res, 404, "Introuvable");
  const [rec, beat] = names;
  const clip = own(own(own(own(boothOf(dir)?.booth.beats, beat), "takes"), rec), "clip");
  const file = typeof clip === "string" ? within(audio, path.resolve(EPISODES, dir, clip)) : null;
  if (!file || path.extname(file).toLowerCase() !== ".mp3") return text(res, 404, "Introuvable");
  return sendFile(req, res, file);
}

/* ---------------------------------------------------------------- routes */

const who = (req) => (req.socket.remoteAddress ?? "?").replace(/^::ffff:/, "");
const note = (message) => console.log(`  ${new Date().toLocaleTimeString("fr-FR")}  ${message}`);

function route(req, res) {
  const raw = req.url ?? "/";
  const q = raw.indexOf("?");
  let pathname = null;
  try {
    pathname = decodeURIComponent(q === -1 ? raw : raw.slice(0, q));
  } catch {
    // unreadable: said below, once the method has been looked at
  }
  // The desk reads. Two addresses take a POST: the booth of a dossier, for the ear's choices, and
  // its publication, for a tick when it goes online.
  const booth = pathname !== null && /^\/api\/voix\/[^/]+$/.test(pathname);
  const ticks = pathname !== null && /^\/api\/(publication|calendrier|essai)\/[^/]+$/.test(pathname);
  if (ticks ? req.method !== "POST" : req.method !== "GET" && req.method !== "HEAD" && !(booth && req.method === "POST")) {
    return text(res, 405, "Méthode refusée", { Allow: ticks ? "POST" : booth ? "GET, HEAD, POST" : "GET, HEAD" });
  }
  if (pathname === null) return text(res, 400, "Adresse illisible");
  // Nothing is normalised for us (no URL parser): a path that tries to climb, in any encoding, stops here.
  if (!pathname.startsWith("/") || pathname.includes("..") || /[\\:\0]/.test(pathname)) return text(res, 403, "Chemin refusé");
  const download = new URLSearchParams(q === -1 ? "" : raw.slice(q + 1)).get("dl") === "1";

  if (pathname === "/") {
    if (req.method === "GET") note(`page ouverte depuis ${who(req)}`);
    return sendFile(req, res, path.join(FRONT, "index.html"));
  }
  if (pathname === "/api/dossiers") return json(req, res, desk());
  if (pathname === "/api/comptes") {
    const force = new URLSearchParams(q === -1 ? "" : raw.slice(q + 1)).get("force") === "1";
    return liveAccounts(force).then((data) => json(req, res, data));
  }
  if (pathname === "/brand/avatar.png") return sendFile(req, res, path.join(BRAND, "avatar.png"), { download });

  const parts = pathname.slice(1).split("/");
  // The booth: "/api/voix/<dossier>" and "/voix-audio/<dossier>/…". The dossier is a real folder of
  // episodes/ or nothing — like every name here, looked up in the listing, never joined to a path as it came.
  const dossier = (name) => (episodeDirs().includes(name) ? name : null);
  if (ticks && parts[1] === "essai") return essaiPost(req, res, parts[2]);
  if (ticks) return (parts[1] === "calendrier" ? calendarPost : publicationPost)(req, res, dossier(parts[2]));
  if (parts[0] === "vignette" && parts.length === 2) {
    return vignette(dossier(parts[1]) ?? "").then((file) => (file ? sendFile(req, res, file) : text(res, 404, "Introuvable")));
  }
  if (booth) {
    if (req.method === "POST") return boothPost(req, res, dossier(parts[2]));
    return dossier(parts[2]) ? json(req, res, boothSession(parts[2])) : text(res, 404, NO_DOSSIER);
  }
  if (parts[0] === "voix-audio" && (parts.length === 3 || parts.length === 4)) {
    return dossier(parts[1]) ? boothSound(req, res, parts[1], parts.slice(2)) : text(res, 404, "Introuvable");
  }

  // Everything else is "<file>" (front/) or "<prefix>/<file>": one basename, which must be a real
  // entry of its whitelisted folder — the name is matched against the listing, never used to build a path blindly.
  const folder = parts.length === 1 ? FOLDERS[""] : parts.length === 2 && parts[0] ? FOLDERS[parts[0]] : undefined;
  const name = parts.at(-1);
  if (!folder || !name || !folder.types.includes(path.extname(name).toLowerCase())) return text(res, 404, "Introuvable");
  let names = [];
  try {
    names = fs.readdirSync(folder.dir);
  } catch {
    // folder not there yet (no render so far)
  }
  if (!names.includes(name)) return text(res, 404, "Introuvable");
  if (download && req.method === "GET" && !req.headers.range) note(`téléchargement de ${name} (${who(req)})`);
  return sendFile(req, res, path.join(folder.dir, name), { download });
}

async function handle(req, res) {
  try {
    await route(req, res); // the booth's routes answer later (a body to read, a comp to redo): their failures land here too
  } catch (err) {
    if (err.status && !res.headersSent) return text(res, err.status, err.message); // a refusal the route worded itself
    console.error(`  ✗ ${req.url}: ${err.message}`);
    if (res.headersSent) res.destroy();
    else text(res, 500, "Erreur interne");
  }
}

/* ---------------------------------------------------------------- start */

/** Every non-loopback IPv4 of this machine, the Wi-Fi first. */
function lanAddresses() {
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const a of list ?? []) {
      if ((a.family === "IPv4" || a.family === 4) && !a.internal) out.push({ name, address: a.address });
    }
  }
  const rank = (x) => (x.address.startsWith("169.254.") ? 2 : /wi-?fi|wlan|wireless/i.test(x.name) ? 0 : 1);
  return out.sort((a, b) => rank(a) - rank(b));
}

function banner(port) {
  const name = profile().name;
  const lan = lanAddresses();
  const pad = (s) => s.padEnd(14);
  console.log(`\n  Bureau de publication${name ? ` · ${name}` : ""}\n`);
  console.log(`  ${pad("Sur ce PC")}http://localhost:${port}`);
  if (lan.length === 0) console.log(`  ${pad("Sur l'iPhone")}aucune adresse réseau trouvée : ce PC est-il connecté au Wi-Fi ?`);
  const width = Math.max(...lan.map((a) => `http://${a.address}:${port}`.length), 0);
  lan.forEach((a, i) => console.log(`  ${pad(i === 0 ? "Sur l'iPhone" : "")}${`http://${a.address}:${port}`.padEnd(width)}   (${a.name})`));
  console.log(`\n  L'iPhone doit être sur le même Wi-Fi que ce PC. La page relit le disque à chaque ouverture.`);
  console.log(`  Ctrl+C pour arrêter.\n`);
}

/** Is the program that holds `port` one of our own desks? (It answers /api/dossiers the way we do.) */
async function deskAlready(port) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/dossiers`, { signal: AbortSignal.timeout(2500) });
    return res.ok && Array.isArray((await res.json()).dossiers);
  } catch {
    return false;
  }
}

/**
 * Start the desk. Resolves with the http.Server once it listens; the process then stays alive.
 * If the port is taken (another desk, or any other program), it moves to the next free one
 * (4173 → 4174 → …, 20 tries) and says so: double-clicking publier.cmd always opens a desk.
 */
export function front({ port = 4173 } = {}) {
  const MAX_TRIES = 20;
  return new Promise((resolve, reject) => {
    if (!Number.isInteger(port) || port < 1 || port > 65535) return reject(new Error(`Port invalide : ${port} (ex : --port 4173)`));
    const wanted = port;
    const server = http.createServer(handle);
    server.on("error", async (err) => {
      if (err.code !== "EADDRINUSE") return reject(new Error(`Impossible d'ouvrir le port ${port} : ${err.message}`));
      const who = (await deskAlready(port)) ? "un autre bureau" : "un autre programme";
      console.log(`  Port ${port} déjà pris (${who}) : j'essaie le ${port + 1}.`);
      if (port + 1 > 65535 || port + 1 - wanted >= MAX_TRIES) {
        return reject(new Error(`Aucun port libre de ${wanted} à ${port}. Essaie : npm run front -- --port ${port + 100}`));
      }
      port += 1;
      server.listen(port, "0.0.0.0");
    });
    server.on("listening", () => {
      banner(port);
      resolve(server);
    });
    server.listen(port, "0.0.0.0");
  });
}
