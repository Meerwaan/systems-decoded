// DOSSIER L09 — WHAT THE PAGE SAYS over the picture: the scoreboard, the header, the labels, the 0 → 13 scale, the game's wink. Finished by the architect: chapters call it, nobody edits it.
//   etiquette(D, { anchor, text, dx, dy, at, to, tone })   A LABEL: a short name (one or two words) on a dark plate, tied to a point of the scene by a line. `anchor`: an Object3D of world.*.A (or null: dx, dy are the place on the page).
//                                                           at / to: refs or seconds. tone: null | "veille" | "signal". It never leaves the frame (72 → 1848, 196 → 890). Three at most at a time.
//   echelle(D, { at, to, mark })                            THE NOTE: fourteen cells, 0 → 13, that light up to `mark` (13: the finest door of the catalogue)
//   piece(D, {…}) · carton(D, {…})                          THE EXHIBITS: a real photograph, a document set again (see below)
//   jeu(D, { at, to })                                       « on se croirait dans un jeu vidéo »: our own game frame (level, cash, stars): nobody else's
// (in main.js only)  scoreboard(D), enTete(D)
import { SCORE, LIEU } from "./world.js";
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const NS = "http://www.w3.org/2000/svg", TONE = { veille: "var(--veille)", signal: "var(--signal)" };
const T = (D, r) => (typeof r === "number" ? r : D.at(r));

const items = []; let hooked = false;
export function etiquette(D, { anchor = null, text, dx = 60, dy = -90, at, to, tone = null }) {
  const node = el("div", "etq", text), line = document.createElementNS(NS, "line"), dot = document.createElementNS(NS, "circle"), color = TONE[tone] ?? "var(--ink)";
  node.style.color = color; line.style.stroke = color; dot.style.fill = color; dot.setAttribute("r", "6"); document.getElementById("chips").append(node); document.getElementById("leaders").append(line, dot);
  const a = T(D, at), b = T(D, to); for (const n of anchor ? [node, line, dot] : [node]) { D.tl.fromTo(n, { opacity: 0 }, { opacity: 1, duration: 0.14, immediateRender: true }, a); D.tl.to(n, { opacity: 0, duration: 0.14 }, b - 0.14); } if (!anchor) { line.remove(); dot.remove(); }
  D.tl.fromTo(node.style, { letterSpacing: "0.16em" }, { letterSpacing: "0.03em", duration: 0.28, ease: "power3.out", immediateRender: false }, a);
  items.push({ node, line, dot, anchor, dx, dy, a, b });
  if (!hooked) { hooked = true; window.SD.stage.onProject((time) => { for (const it of items) { if (time < it.a - 0.05 || time > it.b + 0.05) continue; const w = it.node.offsetWidth, h = it.node.offsetHeight, p = it.anchor ? window.SD.stage.project(it.anchor) : { x: 0, y: 0 };
    const x = Math.min(1848 - w, Math.max(72, p.x + it.dx - (it.anchor && it.dx < 0 ? w : 0))), y = Math.min(890 - h, Math.max(196, p.y + it.dy)); it.node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    if (it.anchor) { const cx = Math.min(x + w - 14, Math.max(x + 14, p.x)), cy = y > p.y ? y : y + h; it.line.setAttribute("x1", p.x.toFixed(1)); it.line.setAttribute("y1", p.y.toFixed(1)); it.line.setAttribute("x2", cx.toFixed(1)); it.line.setAttribute("y2", cy.toFixed(1)); it.dot.setAttribute("cx", p.x.toFixed(1)); it.dot.setAttribute("cy", p.y.toFixed(1)); } } }); }
  return node;
}

/* ── the scoreboard: two cells with flaps, like a stadium's */
function cell(host, tl, steps) { // steps: [time, value], the first one is what it shows before
  let was = 0; const mk = (cls, v) => { const n = el("i", `vol ${cls}`); n.dataset.v = v; host.append(n); return n; };
  let low = mk("vol--bas", 0), up = mk("vol--haut", 0);
  for (const [t, v] of steps) { if (v === was) continue; const nUp = mk("vol--haut", v), nLow = mk("vol--bas", v), fall = mk("vol--haut", was), land = mk("vol--bas", v); for (const n of [nUp, nLow, fall, land]) n.style.visibility = "hidden";
    tl.set([nUp, fall], { visibility: "visible" }, t); tl.set(up, { visibility: "hidden" }, t); tl.fromTo(fall, { rotationX: 0 }, { rotationX: -90, duration: 0.1, ease: "power2.in", immediateRender: false }, t); tl.set(fall, { visibility: "hidden" }, t + 0.1); tl.set(land, { visibility: "visible" }, t + 0.1); tl.fromTo(land, { rotationX: 90 }, { rotationX: 0, duration: 0.16, ease: "bounce.out", immediateRender: false }, t + 0.1); tl.set(nLow, { visibility: "visible" }, t + 0.27); tl.set([land, low], { visibility: "hidden" }, t + 0.27); up = nUp; low = nLow; was = v; }
}
export function scoreboard(D) {
  const { tl } = D, box = document.getElementById("score"), at = SCORE.map(([r, a, b]) => [D.at(r), a, b]);
  cell(document.getElementById("score-v"), tl, at.map(([t, a]) => [t, a])); cell(document.getElementById("score-b"), tl, at.map(([t, , b]) => [t, b]));
  tl.fromTo(box, { opacity: 0, yPercent: -120 }, { opacity: 1, yPercent: 0, duration: 0.5, ease: "back.out(1.4)", immediateRender: true }, D.at("score"));
  for (const [t] of at) { tl.to(box, { scale: 1.16, duration: 0.12, ease: "power2.out" }, t); tl.to(box, { scale: 1, duration: 0.5, ease: "power2.inOut" }, t + 0.5); }
  // once, the whole frame: « regarde le tableau »
  const a = D.at("tableau") + 0.1, b = D.at("tableau:jeu") - 0.35; tl.to(box, { scale: 3.3, y: 400, duration: 0.6, ease: "power3.inOut" }, a); tl.to(box, { scale: 1, y: 0, duration: 0.45, ease: "power3.inOut" }, b);
  tl.to(box, { opacity: 0, duration: 0.9 }, D.at("scoreOut")); // « on ne compte plus les points »: it goes out and never comes back
}
/** The header's right side: where we are, and the hour or the date. */
export function enTete(D) {
  const k = document.getElementById("lieu-k"), v = document.getElementById("lieu-v"), list = LIEU.map(([r, a, b]) => [Math.max(0, D.at(r) - (r.includes(":") ? 0 : 0.15)), a, b]).sort((x, y) => x[0] - y[0]); let last = -1;
  list[0][0] = 0;
  window.SD.stage.onProject((time) => { let i = 0; while (i + 1 < list.length && time >= list[i + 1][0]) i++; if (i === last) return; last = i; k.textContent = list[i][1]; v.textContent = list[i][2]; });
}
export function echelle(D, { at, to, mark = 13 }) {
  const n = el("div", "ech"); for (let i = 0; i <= 13; i++) n.append(el("i", null, String(i))); document.getElementById("facts").append(n); const a = T(D, at), b = T(D, to), c = [...n.children];
  D.tl.fromTo(n, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out", immediateRender: true }, a); c.forEach((i, k) => { D.tl.fromTo(i, { scaleY: 0.3 }, { scaleY: 1, duration: 0.25, ease: "back.out(2)", immediateRender: false }, a + 0.05 * k); if (k <= mark) D.tl.to(i, { backgroundColor: k === mark ? "#5cffb0" : "#e9e4d8", color: "#14181a", duration: 0.08 }, a + 0.8 + 0.09 * k); }); D.tl.to(n, { opacity: 0, duration: 0.25 }, b - 0.25);
}
export function jeu(D, { at, to }) {
  const n = el("div", "jeu"); n.innerHTML = '<b class="jeu__n">Niveau 1</b><b class="jeu__c">Butin <u id="jeu-c">0</u></b><b class="jeu__m">Mission : prends les billets</b><i></i><i></i><i></i><i></i>'; document.getElementById("facts").append(n); const a = T(D, at), b = T(D, to);
  D.tl.fromTo(n, { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.18, immediateRender: true }, a); D.tl.to(n, { opacity: 0, duration: 0.12 }, b - 0.12); D.readout("jeu-c", (t) => String(Math.round(Math.min(1, Math.max(0, (t - a) / (b - a))) * 99) * 10000).replace(/\B(?=(\d{3})+(?!\d))/g, " "));
}

/* ── the exhibits: a real picture, a real document, thrown on the desk ── (assets/pieces/pieces.json: which one, its credit, what to crop) */
const cadre = (D, node, a, b, entre) => {
  document.getElementById("facts").append(node); D.quiet(a - 0.1, b + 0.05); const { tl } = D;
  tl.fromTo(node, { opacity: 0, scale: 1.42, rotation: 5, y: -90 }, { opacity: 1, scale: 1, rotation: -2, y: 0, duration: 0.24, ease: "power3.in", immediateRender: true }, a - 0.14); tl.to(node, { scale: 1.035, rotation: -1.4, duration: Math.max(0.3, b - a - 0.55), ease: "none" }, a + 0.1);
  if (entre) { tl.set(node, { transformOrigin: `${entre[0] * 100}% ${entre[1] * 100}%` }, a - 0.15); tl.to(node, { scale: 6, rotation: 0, duration: 0.42, ease: "power2.in" }, b - 0.42); tl.to(node, { opacity: 0, duration: 0.16 }, b - 0.16); } else tl.to(node, { opacity: 0, y: 60, rotation: -5, duration: 0.2, ease: "power2.in" }, b - 0.2);
};
const legende = (n, titre, credit) => { const l = el("div", "pc__l"); l.append(el("b", null, `Pièce n° ${n}`), el("span", null, titre)); const c = el("div", "pc__c", credit); return [l, c]; };
/** A PHOTOGRAPH: piece(D, { n, fichier, titre, credit, at, to, pos: "50% 30%", zoom: 1.2, marque: [x, y, w, h], marqueAt, entre: [x, y] }) — `at` is the WORD it lands on; `marque` the orange frame, in shares of the print, drawn
 *  at `marqueAt`; `entre` the point the camera goes through at the end: lay the 3D cut that follows at `to` − 0.16. It stops the keywords while it is there. */
export function piece(D, { n, fichier, titre, credit, at, to, pos = "50% 50%", zoom = 1, marque = null, marqueAt = null, entre = null }) {
  const a = T(D, at), b = T(D, to), node = el("div", "pc"), img = el("img", "pc__i"), box = el("div", "pc__p"); img.src = `assets/pieces/${fichier}`; img.alt = titre; Object.assign(img.style, { objectPosition: pos, transform: `scale(${zoom})`, transformOrigin: pos }); box.append(img); node.append(box, ...legende(n, titre, credit)); trait(D, box, marque, marqueAt == null ? a + 0.5 : T(D, marqueAt)); cadre(D, node, a, b, entre); return node;
}
/** A DOCUMENT set again in our hand (never the page itself): carton(D, { n, titre, credit, citation, traduction, cerne, cerneAt, at, to }) — `cerne`: the words of the quotation the orange line goes round. */
export function carton(D, { n, titre, credit, citation, traduction = "", cerne = null, cerneAt = null, at, to }) {
  const a = T(D, at), b = T(D, to), node = el("div", "pc pc--doc"), page = el("div", "pc__p"), q = el("p", "pc__q"); const i = cerne ? citation.indexOf(cerne) : -1; let m = null;
  if (i < 0) q.textContent = citation; else { m = el("mark", null, cerne); q.append(citation.slice(0, i), m, citation.slice(i + cerne.length)); } page.append(q); if (traduction) page.append(el("p", "pc__t", traduction)); node.append(page, ...legende(n, titre, credit)); cadre(D, node, a, b, null);
  if (m) D.tl.fromTo(m, { "--k": 0 }, { "--k": 1, duration: 0.45, ease: "power2.inOut", immediateRender: true }, cerneAt == null ? a + 0.6 : T(D, cerneAt)); return node;
}
function trait(D, box, r, t) { if (!r) return; const m = el("div", "pc__m"); Object.assign(m.style, { left: `${r[0] * 100}%`, top: `${r[1] * 100}%`, width: `${r[2] * 100}%`, height: `${r[3] * 100}%` }); box.append(m); D.tl.fromTo(m, { opacity: 0, scale: 1.35 }, { opacity: 1, scale: 1, duration: 0.28, ease: "power3.out", immediateRender: true }, t); }
