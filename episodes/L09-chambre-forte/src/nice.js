// DOSSIER L09 — NICE, 1976: the avenue in section (NICE), the judge's office (JUGE). docs/L09-decors.md › nice.js. (A STUB of the architect: the API and the numbers are final.)
//   buildNice({ makePersonne, POSES, creuse, travail, marche }) → { places: { [SET.NICE], [SET.JUGE] }, A, update(N, time, px), lumiere(N, time) }
//   reads    NICE: nJour 1 sun → 0 night · nTunnel 0 → 1 (eight metres dug) · nPerce 0 → 1 the last of the wall falls · nVie the street and the bank at work · nGens (0 · 1 they dig · 2 they feast in the room · 3 they leave) · nSoude the glow of the weld, inside · nPluie · nEau 0 → 1 the sewer fills
//            JUGE: nFuite 0 → 1 the window, the leap (nobody is seen landing) · nObjets (1 the camera · 2 the file · 3 the ingots)
import * as THREE from "three";
import { SET, NICE, DEG, mix } from "./plan.js";
import { beton, betonCoupe, platre, pierre, terre, bitume, bois, acier, peint, lueur, mesh, bloc, barre, anchor, laiton, matiere, box } from "./matieres.js";

const L = { ciel: { haut: 0x2f6fa8, milieu: 0x6fa7cf, bas: 0xdfe3d2, sol: 0xb5b09a }, brume: { color: 0xd9dccb, density: 0.00004 }, soleil: { az: 38, el: 48, color: 0xfff0cf, force: 4.2, doux: 0.6, ombre: { at: [-100, 100, -200], r: 1500 } }, ambiance: { ciel: 0xbcd6ea, sol: 0x9c8460, force: 1 }, contre: { az: -120, el: 30, color: 0xffe6c0, force: 0.8 },
  reflets: { force: 0.8, panneaux: [[40, 48, 12, 12, 0xffffff, 12]] }, lampes: [{ at: [-300, -400, -60], color: 0xffa94f, force: 5, portee: 1200 }, { at: [440, -330, -120], color: 0xffb765, force: 5, portee: 1000 }], expo: 1, contraste: 1.12, vignette: 0.14, bloom: 0.35 };
const LJ = { ...L, brume: { color: 0xd9cdb5, density: 0 }, ciel: { haut: 0x4f86b4, milieu: 0x8fbad8, bas: 0xe8e4d2, sol: 0x5a4530 }, soleil: { az: -150, el: 30, color: 0xffeac0, force: 4.4, doux: 1, ombre: { at: [0, 100, 0], r: 420 } }, ambiance: { ciel: 0xd9cdb8, sol: 0x6b5238, force: 0.7 }, reflets: { force: 0.8, panneaux: [[180, 20, 40, 60, 0xffffff, 6]] }, lampes: undefined };
export function buildNice({ makePersonne, creuse, travail }) {
  const M = { ocre: platre(0xd49a52), rose: platre(0xc97f5e), creme: platre(0xe3cfa2), store: peint(0x3f6b52), bit: bitume(0x6b6a66), trot: pierre(0xb9ad98), terre: terre(), coupe: betonCoupe(0xa79f90), pierre: pierre(0x8a7a62), acier: acier(), bois: bois() };
  const v = new THREE.Group(), j = new THREE.Group(), { x: X, z: ZZ, bas, facade, egout: e, tunnel: t, mur, salle: s } = NICE, Z = [ZZ[0], 0];
  // above
  bloc(v, M.bit, [X[0], X[1]], [-24, 0], [facade + 90, 0]); bloc(v, M.trot, [X[0], X[1]], [-24, 14], [facade, facade + 90]);
  [M.ocre, M.rose, M.creme, M.ocre].forEach((m, i) => { const a = X[0] + (i * (X[1] - X[0])) / 4, b = a + (X[1] - X[0]) / 4 - 4, h = [980, 1080, 940, 1040][i]; bloc(v, m, [a, b], [14, h], [ZZ[0], facade]); for (let k = 0; k < 4; k++) for (let n = 0; n < 5; n++) bloc(v, M.store, [a + 60 + k * 125, a + 120 + k * 125], [200 + n * 160, 300 + n * 160], [facade, facade + 6]); });
  for (let i = 0; i < 5; i++) { const x = X[0] + 260 + i * 480; barre(v, M.bois, [x, 0, facade + 130], [x, 260, facade + 130], 9); mesh(v, new THREE.IcosahedronGeometry(120, 2), matiere(0x55703a, { cell: 8, grain: 0.5, cloud: 0.4 }), x, 340, facade + 130); }
  // below: earth cut around the sewer, the tunnel, the wall, the room
  const sh = new THREE.Shape(); sh.moveTo(X[0], bas); sh.lineTo(X[1], bas); sh.lineTo(X[1], -24); sh.lineTo(X[0], -24); sh.closePath(); const hole = (pts) => sh.holes.push(new THREE.Path(pts.map((p) => new THREE.Vector2(...p))));
  const circ = new THREE.Path(); circ.absarc(e.x, e.y, e.r, 0, 6.2832); sh.holes.push(circ); hole([[t.x[0] + 2, t.y - 45], [t.x[1], t.y - 45], [t.x[1], t.y + 45], [t.x[0] + 2, t.y + 45]]); hole([[mur[0], s.y[0] - 40], [s.x[1] + 60, s.y[0] - 40], [s.x[1] + 60, s.y[1] + 40], [mur[0], s.y[1] + 40]]);
  mesh(v, new THREE.ExtrudeGeometry(sh, { depth: -ZZ[0], bevelEnabled: false, curveSegments: 40 }), M.terre, 0, 0, ZZ[0]);
  bloc(v, M.coupe, [mur[0], mur[1]], [s.y[0] - 40, t.y - 45], Z); bloc(v, M.coupe, [mur[0], mur[1]], [t.y + 45, s.y[1] + 40], Z); const bouchon = bloc(v, M.coupe, [mur[0], mur[1]], [t.y - 45, t.y + 45], Z), terrePleine = bloc(v, M.terre, [0, 1], [t.y - 45, t.y + 45], [ZZ[0], -1]);
  bloc(v, M.coupe, [mur[0], s.x[1] + 60], [s.y[0] - 40, s.y[0]], Z); bloc(v, M.coupe, [mur[0], s.x[1] + 60], [s.y[1], s.y[1] + 40], Z); bloc(v, M.coupe, [s.x[1], s.x[1] + 60], [s.y[0], s.y[1]], Z); bloc(v, M.acier, [s.x[0], s.x[1]], [s.y[0], s.y[1]], [s.z[0] - 20, s.z[0]]);
  const eau = bloc(v, matiere(0x4c5a4a, { rough: 0.15, metal: 0.1 }), [e.x - e.r, e.x + e.r], [e.y - e.r, e.y - e.r + 1], [ZZ[0], -2]);
  const eux = [0, 1, 2].map((i) => makePersonne({ habit: "terrassier", seed: i })); eux.forEach((p) => v.add(p.group));
  // the judge's office
  bloc(j, M.bois, [-400, 400], [-10, 0], [-400, 300]); bloc(j, M.creme, [-400, -110], [0, 380], [-400, -380]); bloc(j, M.creme, [110, 400], [0, 380], [-400, -380]); bloc(j, M.creme, [-110, 110], [320, 380], [-400, -380]); bloc(j, M.bois, [-110, 110], [70, 80], [-60, 40], 2); const battant = bloc(j, M.creme, [0, 106], [60, 316], [-378, -374]), chaise = bloc(j, M.bois, [150, 200], [0, 46], [-150, -100], 2);
  const objets = [mesh(j, box(14, 9, 7, 1, 2), acier(), -50, 85, 0), mesh(j, box(24, 3, 32, 0.4, 1), matiere(0xb99a62), 0, 82, 0), mesh(j, box(16, 5, 7, 1, 2), laiton(), 50, 83, 0)];
  const A = { avenue: anchor(v, 200, 60, -60), banque: anchor(v, 440, 200, facade), salle: anchor(v, 440, s.y[1] - 20, -40), mur: anchor(v, 40, s.y[1] + 20, 0), egout: anchor(v, e.x, e.y + e.r - 20, 0), tunnel: anchor(v, -450, t.y + 45, 0), front: anchor(v, 0, t.y, -20), eau, fenetre: anchor(j, 0, 220, -380), objet: anchor(j, 0, 92, 0) };
  return { places: { [SET.NICE]: v, [SET.JUGE]: j }, A,
    update(N, time) {
      const f = mix(t.x[0], t.x[1], N.nTunnel); terrePleine.visible = N.nTunnel < 0.995; terrePleine.scale.x = Math.max(1, t.x[1] - f); terrePleine.position.x = (f + t.x[1]) / 2; A.front.position.x = f; bouchon.visible = N.nPerce < 0.5; eau.scale.y = 30 + 220 * N.nEau; eau.position.y = e.y - e.r + eau.scale.y / 2;
      eux.forEach((p, i) => { p.group.visible = N.nGens > 0; const dig = N.nGens === 1; p.group.position.set(dig ? f - 60 - i * 130 : s.x[0] + 160 + i * 150, dig ? t.y - 45 : s.y[0], dig ? -80 : -260); p.group.rotation.y = 90 * DEG; p.pose(dig ? creuse(time * 0.7 + i * 0.4) : travail(time * 0.4 + i * 0.3)); });
      battant.rotation.y = 0; chaise.visible = true; objets.forEach((m, i) => (m.visible = N.nObjets === i + 1));
    },
    lumiere(N) { if (N.set === SET.JUGE) return LJ; const d = N.nJour; L.soleil.force = 4.2 * d * (1 - 0.75 * N.nPluie); L.ambiance.force = 0.28 + 0.72 * d; L.expo = 1; return L; } };
}
