// La version courte d'un dossier (23/12) : un film, une voix, un rendu, deux sorties. La longue (60 à 65 s) va
// sur Instagram ; la courte (25 à 40 s) sur TikTok et YouTube Shorts. Elle ne se réenregistre pas : c'est une
// liste de passages du film, écrite dans episode.json et lue en repères (la syntaxe des `cues`). Depuis le 23/12 au soir
// (Merwan : « il n'y a plus de boucle infinie… le abonne-toi, il faut réussir à caler aussi ») elle garde le `seuil` et la `boucle` :
//   "courte": { "segments": [ { "from": "accroche", "to": "promesse$" }, { "from": "ouvre", "to": "principe$" },
//                              { "from": "seuil", "to": "chute$+0.35" }, { "from": "boucle", "to": "boucle$" } ] }
// Ici, rien que le calcul (aucun MP4 lu) : partagé par `npm run coupe`, `npm run script` et `npm run salle`.
import { resolveMoment } from "../../kit/lib/ref.mjs";

export const COURTE = { min: 25, max: 45, ouvre: 9, reponse: 30 };
const ESTIME = 0.74; // real voice / estimated timing of the same cut: 0.72 to 0.75 on the 081 to 085 (23/12)
const EPS = 0.005;
const OFFSET = /[+-]\d*\.?\d+$/;

/**
 * Where each segment is really cut. A reference without an offset names words: the cut goes in the silence next to
 * them, and gives way to the picture's own cut when one falls there (`picture`: instants of the film's cuts). With an offset
 * (`zero:un-0.2`) the writer has chosen the instant: it is kept, to the frame.
 */
export function courtePlan(ep, sched, picture = []) {
  const wanted = ep.courte?.segments;
  if (!Array.isArray(wanted) || !wanted.length) return null;
  const fps = ep.fps || 30;
  const words = sched.beats.flatMap((b) => b.words.map((w) => ({ ...w, beat: b.id })));
  const issues = [];
  const at = (ref) => resolveMoment(sched.beats, sched.cues ?? {}, ref);
  const frame = (t, how = Math.round) => how(t * fps - (how === Math.ceil ? 1e-4 : how === Math.floor ? -1e-4 : 0)) / fps;

  const segments = wanted.map(({ from, to }, i) => {
    const last = i === wanted.length - 1;
    // --- in: the first word at or after the reference
    const t0 = at(from);
    const first = words.find((w) => w.s >= t0 - 0.02) ?? words.at(-1);
    const before = words[words.indexOf(first) - 1];
    let a;
    if (OFFSET.test(String(from).trim()) || typeof from === "number") a = Math.max(0, frame(t0));
    else if (!before) a = 0;
    else {
      // the caption of the phrase before leaves 0.5 s after it, or 0.06 s before the next one (buildCaptions):
      // entering earlier would show a removed phrase for a few pictures
      const clean = Math.min(first.s - 0.06, before.e + 0.5);
      a = frame(Math.max(first.s - 0.12, before.e, clean), Math.ceil);
      a = picture.filter((c) => c > a && c <= first.s - 0.02).at(-1) ?? a; // never a sliver of the removed shot
      if (a > first.s) a = frame(first.s, Math.floor);
    }
    // --- out: the last word that ends at or before the reference
    const t1 = at(to);
    const end = words.filter((w) => w.e <= t1 + 0.02).at(-1) ?? words[0];
    const after = words[words.indexOf(end) + 1];
    let b;
    if (OFFSET.test(String(to).trim()) || typeof to === "number") b = Math.min(sched.duration, frame(t1));
    else {
      const room = after ? after.s : sched.duration;
      b = Math.min(frame(end.e + (last ? 0.6 : 0.2)), frame(room, Math.floor));
      b = picture.find((c) => c >= end.e && c < b) ?? b; // nor of the one that follows
      if (b < end.e) b = frame(end.e, Math.ceil);
    }
    // the loop runs to the film's own last picture, which is its first one. The silence after the last word is shortened:
    // the pictures after it go by 2.5 times faster (`catchUp`), and the sound simply stops earlier — the voice starts again
    let catchUp = null;
    if (last && end.beat === "boucle" && !after && !OFFSET.test(String(to).trim())) {
      const total = Math.round(sched.duration * fps);
      const n0 = Math.ceil((end.e + 0.08) * fps);
      const source = total - n0;
      const shown = Math.max(1, Math.round(source / 2.5));
      b = (n0 + shown) / fps;
      if (source > shown) catchUp = { end: total / fps, keep: n0 - Math.round(a * fps), picks: Array.from({ length: shown }, (_, j) => n0 - Math.round(a * fps) - 1 + Math.round(((j + 1) * source) / shown)) };
    }
    if (b <= a) issues.push(`segment ${i + 1} (${from} → ${to}) vide ou à l'envers`);
    return { from, to, a, b, catchUp };
  });

  // a breath at each join: when the words are closer than 0.25 s, the last picture is held for four frames at most
  segments.forEach((s, i) => {
    const next = segments[i + 1];
    const out = words.filter((w) => w.e <= s.b + EPS).at(-1);
    const into = next && words.find((w) => w.s >= next.a - EPS);
    const blank = out && into ? Math.max(0, s.b - out.e) + Math.max(0, into.s - next.a) : 1;
    s.hold = Math.min(4, Math.max(0, Math.ceil((0.25 - blank) * fps - 0.05))) / fps;
  });

  let cursor = 0;
  for (const s of segments) {
    s.at = cursor;
    cursor += Math.max(0, s.b - s.a) + s.hold;
  }
  segments.forEach((s, i) => {
    if (i && s.a < segments[i - 1].b - EPS) issues.push(`segments ${i} et ${i + 1} : ils se chevauchent ou reviennent en arrière`);
  });

  // every word is wholly in or wholly out
  const kept = [];
  for (const w of words) {
    const inside = segments.find((s) => w.s >= s.a - EPS && w.e <= s.b + EPS);
    if (inside) kept.push({ ...w, s: w.s - inside.a + inside.at, e: w.e - inside.a + inside.at });
    else if (segments.some((s) => w.e > s.a + EPS && w.s < s.b - EPS)) issues.push(`mot coupé : « ${w.t} » (${w.beat}, ${w.s.toFixed(2)} s du film)`);
  }
  // without a voice the estimate runs a third too long: the verdict is given in real-voice seconds
  const real = sched.estimated ? ESTIME : 1;
  const duration = cursor * real;
  const sentence = (id) => kept.filter((w) => w.beat === id);
  const whole = (id) => sentence(id).length === (sched.beats.find((b) => b.id === id)?.words.length ?? -1);
  const said = (w) => (w ? w.s * real : null);
  const ouvre = said(sentence("ouvre").find((w) => w.k === "on"));
  const reponse = said(sentence("reponse")[0] ?? sentence("chute")[0]);

  if (!whole("ouvre")) issues.push("« Alors… on l'ouvre » n'y est pas en entier");
  else if (ouvre > COURTE.ouvre + 0.05) issues.push(`« on l'ouvre » à ${ouvre.toFixed(1)} s — ${COURTE.ouvre} s au plus`);
  if (!sentence("principe").length) issues.push("le principe n'y est pas");
  if (reponse == null) issues.push("aucune réponse gardée (beats `reponse`, `chute`)");
  else if (reponse > COURTE.reponse + 0.05) issues.push(`la réponse arrive à ${reponse.toFixed(1)} s — ${COURTE.reponse} s au plus`);
  if (duration < COURTE.min || duration > COURTE.max + 0.05) issues.push(`${duration.toFixed(1)} s — ${COURTE.min} à ${COURTE.max} s`);
  for (const id of ["like", "abo"]) if (sentence(id).length) issues.push(`« ${id} » y est resté : la courte ne demande que l'abonnement, au seuil`);
  if (!whole("seuil")) issues.push("pas de seuil entier : « abonne-toi » manque, le beat `seuil` va juste avant `zero`");
  const tailBeat = kept.at(-1)?.beat;
  const loop = tailBeat === "boucle" && whole("boucle");
  if (!loop) issues.push("pas de boucle : elle finit sur le beat `boucle` entier, qui retombe sur l'accroche");
  if (sentence("comment").some((w) => w.k.startsWith("commentaire"))) issues.push("« En commentaire… » y est resté : la question vit dans la légende et l'épinglé");
  const tail = tailBeat;
  if (loop && sentence("boucle").some((w) => /(^|')(ils?|elles?)$/.test(w.k))) issues.push("la boucle parle de l'annonce (« il », « elle »), que la courte n'a pas : elle doit retomber seule sur l'accroche");
  const gap = loop ? duration - kept.at(-1).e * real + kept[0].s * real : null; // from the last word to the first one of the replay

  // the text as the viewer hears it: read it aloud, no phrase may point at one that is gone
  const text = segments.map((s) => kept.filter((w) => w.s >= s.at - EPS && w.e <= s.at + s.b - s.a + EPS).map((w) => w.t + (w.p === 2 && !/[?!…]$/.test(w.t) ? "." : "")).join(" "));
  return { fps, segments, duration, words: kept, ouvre, reponse, tail, loop, gap, issues, text, estimated: sched.estimated };
}

/** The lines `npm run script` and `npm run coupe` print. */
export function printCourte(p, { indent = "  " } = {}) {
  const s = (x) => (x == null ? "—" : `${x.toFixed(1)} s`);
  console.log(`${indent}Courte (TikTok, Shorts) : ${s(p.duration)}${p.estimated ? " (sans voix : estimation × 0,74)" : ""} · « on l'ouvre » à ${s(p.ouvre)} · réponse à ${s(p.reponse)}${p.loop ? ` · boucle : la voix repart en ${p.gap.toFixed(2)} s` : ""}`);
  p.segments.forEach((g, i) => console.log(`${indent}  ${g.a.toFixed(2).padStart(6)} → ${g.b.toFixed(2).padStart(6)}  ${p.text[i]}`));
  for (const m of p.issues) console.log(`${indent}  ⚠ ${m}`);
  console.log("");
}
