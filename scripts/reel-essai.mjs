// Le réel d'essai Instagram d'un film déjà publié (17/12) : jamais le même fichier.
// Relevé du 17/12 (docs/reels-essai-2026-12.md) : les films reposés à l'identique plafonnent à ≈ 150 vues,
// les coupes du 059 et du 064 font 1,8 k et 8,5 k. Instagram reconnaît une vidéo à l'image et au son, pas aux
// métadonnées : il faut un autre montage. Sans 3D ni voix (aucun crédit) :
//   · la coupe sur la question du commentaire (même point que `npm run coupe`) ;
//   · un titre-choc posé dans la zone haute sur la première image, parti quand l'accroche est dite
//     (même style que le titleCard du kit, `.ttl` dans kit/brand.css) ; rien que la voix ne dise.
// Sortie : renders/<ep>-essai.mp4, sous 30 Mio (envoyable par la conversation, posté depuis le téléphone).
//   npm run reel-essai -- 004 --titre "Impossible de|*lâcher* le fil" --jusqua 5.95
//   --sans-titre       la coupe seule (le film a déjà son titre-choc)
//   --apres <beat>     s'arrêter ailleurs qu'après `comment`
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT } from "./lib/env.mjs";
import { tool } from "./lib/ffmpeg.mjs";
import { launchChrome } from "./lib/chrome.mjs";
import { coupePoint } from "./coupe.mjs";

const MAX_MIB = 29.5;

const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const line = (t) => esc(t).replace(/\*([^*]+)\*/g, '<span class="s">$1</span>');

/** The title card as a transparent 1080×1920 PNG, drawn by Chrome with the brand fonts. */
async function titlePng(lines, out) {
  const font = (w) => pathToFileURL(path.join(ROOT, "kit", "fonts", `barlow-condensed-latin-${w}-normal.woff2`)).href;
  const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: "Barlow Condensed"; font-weight: 800; src: url("${font(800)}") format("woff2"); }
html, body { margin: 0; width: 1080px; height: 1920px; background: transparent; }
.ttl { position: absolute; left: 88px; right: 88px; top: 444px; text-align: center; color: #e9e4d8;
  text-shadow: 0 4px 0 rgba(0,0,0,.75), 0 0 6px rgba(0,0,0,.95), 0 0 18px rgba(0,0,0,.9), 0 0 54px rgba(0,0,0,.95), 0 0 90px rgba(0,0,0,.8); }
.l { font: 800 120px/1.08 "Barlow Condensed"; letter-spacing: .004em; word-spacing: .04em; text-transform: uppercase; white-space: nowrap; }
.s { color: #ff5b2e; }
</style><div class="ttl">${lines.map((l) => `<div class="l">${line(l)}</div>`).join("")}</div>`;
  const browser = await launchChrome(["--allow-file-access-from-files"]);
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1920 });
    const tmp = path.join(path.dirname(out), "titre.html");
    fs.writeFileSync(tmp, html);
    await page.goto(pathToFileURL(tmp).href);
    await page.evaluate(() => document.fonts.ready);
    const wide = await page.evaluate(() => Math.max(...[...document.querySelectorAll(".l")].map((e) => e.scrollWidth)));
    if (wide > 904) throw new Error(`Titre trop large (${wide} px pour 904) : raccourcis une ligne`);
    await page.screenshot({ path: out, omitBackground: true });
  } finally {
    await browser.close();
  }
}

export async function reelEssai(dir, { titre = null, jusqua = null, apres = "comment" } = {}) {
  const name = path.basename(dir);
  const src = path.join(ROOT, "renders", `${name}.mp4`);
  const out = path.join(ROOT, "renders", `${name}-essai.mp4`);
  if (!fs.existsSync(src)) throw new Error(`Rendu introuvable : ${src}`);
  const ffmpeg = tool("ffmpeg");
  if (!ffmpeg) throw new Error("ffmpeg introuvable");

  const { fps, end, fade, lastWord, words, duration } = coupePoint(dir, { apres });
  const work = path.join(ROOT, ".cache", "reel-essai", name);
  fs.mkdirSync(work, { recursive: true });

  // a phone-sized file: two-pass bitrate under MAX_MIB, the sound kept at 192 k
  const audioK = 192;
  const videoK = Math.floor((MAX_MIB * 8 * 1048576) / end / 1000 - audioK - 40);
  const args = ["-hide_banner", "-loglevel", "error", "-y", "-i", src];
  let filter = "";
  if (titre) {
    const png = path.join(work, "titre.png");
    await titlePng(titre.split("|"), png);
    const until = jusqua ?? 3;
    args.push("-loop", "1", "-t", (until + 0.3).toFixed(2), "-i", png);
    filter = `[1:v]format=rgba,fade=t=out:st=${until.toFixed(2)}:d=0.3:alpha=1[t];[0:v][t]overlay=0:0:eof_action=pass:format=auto[v]`;
  }
  const common = [
    ...(filter ? ["-filter_complex", filter, "-map", "[v]"] : ["-map", "0:v:0"]),
    "-t", end.toFixed(3),
    "-c:v", "libx264", "-preset", "slow", "-b:v", `${videoK}k`, "-pix_fmt", "yuv420p", "-r", String(fps),
  ];
  const passlog = path.join(work, "pass");
  const run = (a) => {
    const r = spawnSync(ffmpeg, a, { stdio: "inherit", cwd: work });
    if (r.status !== 0) throw new Error(`ffmpeg a échoué (${r.status})`);
  };
  run([...args, ...common, "-pass", "1", "-passlogfile", passlog, "-an", "-f", "mp4", process.platform === "win32" ? "NUL" : "/dev/null"]);
  run([
    ...args, ...common, "-pass", "2", "-passlogfile", passlog,
    "-map", "0:a:0", "-af", `afade=t=out:st=${(end - fade).toFixed(3)}:d=${fade.toFixed(3)}`, "-c:a", "aac", "-b:a", `${audioK}k`,
    "-movflags", "+faststart", out,
  ]);
  const mb = fs.statSync(out).size / 1048576;
  console.log(
    `\n  ${name} · réel d'essai : ${end.toFixed(1)} s au lieu de ${duration.toFixed(1)} s` +
      (titre ? ` · titre-choc « ${titre.replace(/\|/g, " / ")} » jusqu'à ${(jusqua ?? 3).toFixed(2)} s` : " · sans titre") +
      `\n  dernier mot : « …${words} » à ${lastWord.toFixed(2)} s` +
      `\n  → ${out} (${mb.toFixed(1)} Mio)${mb > 30 ? " — plus de 30 Mio !" : ""}\n`,
  );
  return out;
}
