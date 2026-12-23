#!/usr/bin/env node
// Un texte en relief pour Sculta, dans NOTRE police (Barlow Condensed) : la marque coulée sur la pièce d'un éclaté
// (« SYSTÈME DÉCODÉ », comme le nom d'un fondeur sur un corps de vanne), ou un marquage (« 7 BAR »).
// Sculta n'a qu'une police à lui (A-Z, 0-9, sans accents) : on lit les contours des lettres dans kit/fonts avec fontkit,
// on les aplatit en polygones et on les écrit en extrude2d(). Le texte est posé à plat dans XY (lu selon +x, le haut
// selon +y), extrudé de 0 à --depth selon z — exactement comme text3d() : la suite (rot, align, intersect avec un tube
// pour qu'il épouse la pièce) ne change pas.
//
//   node scripts/marque.mjs "SYSTÈME DÉCODÉ" --cap 0.36 --depth 1.2 [--poids 700] [--pas 0.02] [--nom _marque]
//
// --cap : hauteur des capitales (unités du fichier .sculta, des cm pour les éclatés). Imprime une ligne Sculta.
// 18/12, après le filigrane flottant refusé (« ça fait pas pro du tout et ça gêne l'œil ») : docs/recette-eclate.md.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as fontkit from "fontkit";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const text = argv.find((a, i) => !a.startsWith("--") && !(i > 0 && argv[i - 1].startsWith("--")));
if (!text) { console.error('usage : node scripts/marque.mjs "TEXTE" --cap 0.36 --depth 1.2 [--poids 700] [--nom _marque]'); process.exit(1); }
const cap = +opt("--cap", 0.36), depth = +opt("--depth", 1.2), poids = opt("--poids", "700");
const pas = +opt("--pas", cap / 18);                       // longueur d'un segment de courbe, en unités du fichier
const nom = opt("--nom", null);

const fontFile = path.join(ROOT, "kit", "fonts", `barlow-condensed-latin-${poids}-normal.woff2`);
const font = fontkit.openSync(fontFile);
const k = cap / font.capHeight;
const run = font.layout(text);

const r4 = (v) => +v.toFixed(4);
const contours = [];
let pen = 0;
run.glyphs.forEach((g, gi) => {
  const pos = run.positions[gi];
  const ox = pen + pos.xOffset, oy = pos.yOffset;
  let cur = null, last = null;
  const P = (x, y) => [(ox + x) * k, (oy + y) * k];
  const push = (p) => { if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 1e-4) { cur.push(p); last = p; } };
  const close = () => {
    if (cur && cur.length > 2) {
      const a = cur[0], b = cur[cur.length - 1];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4) cur.pop();
      if (cur.length > 2) contours.push(cur);
    }
    cur = null; last = null;
  };
  for (const c of g.path.commands) {
    const a = c.args;
    if (c.command === "moveTo") { close(); cur = []; push(P(a[0], a[1])); }
    else if (c.command === "lineTo") push(P(a[0], a[1]));
    else if (c.command === "quadraticCurveTo" || c.command === "bezierCurveTo") {
      const p0 = last, pts = [];
      for (let i = 0; i < a.length; i += 2) pts.push(P(a[i], a[i + 1]));
      const len = [p0, ...pts].reduce((s, p, i, arr) => i ? s + Math.hypot(p[0] - arr[i - 1][0], p[1] - arr[i - 1][1]) : 0, 0);
      const n = Math.max(2, Math.min(12, Math.ceil(len / pas)));
      for (let i = 1; i <= n; i++) {
        const t = i / n, u = 1 - t;
        const q = pts.length === 2
          ? [u * u * p0[0] + 2 * u * t * pts[0][0] + t * t * pts[1][0], u * u * p0[1] + 2 * u * t * pts[0][1] + t * t * pts[1][1]]
          : [u * u * u * p0[0] + 3 * u * u * t * pts[0][0] + 3 * u * t * t * pts[1][0] + t * t * t * pts[2][0],
             u * u * u * p0[1] + 3 * u * u * t * pts[0][1] + 3 * u * t * t * pts[1][1] + t * t * t * pts[2][1]];
        push(q);
      }
    } else if (c.command === "closePath") close();
  }
  close();
  pen += pos.xAdvance;
});

// trous : un contour dont un point est dans un autre contour (O, D, A…) ; les accents sont à part
const inside = (p, poly) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const parent = contours.map((c, i) => contours.findIndex((o, j) => j !== i && inside(c[0], o)));
const pts = (c) => "[" + c.map(([x, y]) => `(${r4(x)},${r4(y)})`).join(",") + "]";
const pieces = contours
  .map((c, i) => parent[i] >= 0 ? null : `extrude2d(${pts(c)}, 0, ${depth})`
    + contours.map((h, j) => parent[j] === i ? ` | cut(extrude2d(${pts(h)}, -0.1, ${r4(depth + 0.1)}))` : "").join(""))
  .filter(Boolean);
const expr = "(" + pieces.map((p, i) => i ? `add(${p})` : p).join(" | ") + ")";
process.stdout.write((nom ? `${nom} = ` : "") + expr + "\n");
console.error(`marque · « ${text} » · Barlow Condensed ${poids} · ${r4(pen * k)} × ${cap} · ${pieces.length} pièces, ${contours.length - pieces.length} trous`);
