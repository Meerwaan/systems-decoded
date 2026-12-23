// DOSSIER L09 — FORTALEZA, 2005: the painted house, the street, the bank, in section. docs/L09-decors.md › fortaleza.js. (A STUB of the architect: the API and the numbers are final.)
//   buildFortaleza({ makePersonne, POSES, creuse, travail, marche }) → { places: { [SET.FORT] }, A, update(N, time, px), lumiere(N, time) }
//   reads    fGazon 0 → 1 the rolls of turf in front of the house · fTunnel 0 → 1 · fVent the lamps and the air along it · fPerce 0 → 1 the slab opens · fBillets 1 the stacks are there → 0 gone · fSacs 0 → 1 they travel along the tunnel · fEcran 0 → 1 the screens lit in front of an empty chair · fChaux 0 → 1 the white powder in the house · fGens (0 · 1 dig · 2 carry) · fJour
import * as THREE from "three";
import { SET, FORT, DEG, mix } from "./plan.js";
import { betonCoupe, platre, terre, bitume, bois, peint, lueur, mesh, bloc, barre, anchor, matiere, cyl } from "./matieres.js";

const L = { ciel: { haut: 0x3a86bd, milieu: 0x7fbad8, bas: 0xf2ecd6, sol: 0xcdbf9f }, brume: { color: 0xece4cc, density: 0.00003 }, soleil: { az: 24, el: 64, color: 0xfffaea, force: 5, doux: 0.6, ombre: { at: [0, 0, -300], r: 2100 } }, ambiance: { ciel: 0xcfe4f0, sol: 0xb08860, force: 1.05 }, contre: { az: -130, el: 30, color: 0xfff0d0, force: 0.7 },
  reflets: { force: 0.8, panneaux: [[24, 64, 12, 12, 0xffffff, 12]] }, lampes: [{ at: [0, -420, -60], color: 0xffc47a, force: 5, portee: 1200 }, { at: [1250, -160, -200], color: 0xeaf4ff, force: 6, portee: 1000 }], expo: 1, contraste: 1.12, vignette: 0.12, bloom: 0.3 };
export function buildFortaleza({ makePersonne, creuse, travail }) {
  const g = new THREE.Group(), { x: X, z: ZZ, bas, maison: m, banque: b, tunnel: t, salle: s } = FORT;
  const M = { mur: platre(0x4aa0a0), jaune: platre(0xe8b54a), blanc: platre(0xece6d6), toit: matiere(0xa8552f, { cell: 5, grain: 0.4 }), terre: terre(0x9a5b38), coupe: betonCoupe(0xb3a894), bit: bitume(0x7b7872), gazon: matiere(0x4d8a3a, { rough: 1, cell: 0.8, grain: 0.6 }), bois: bois(0x9a7345), verre: peint(0x6e8790, { rough: 0.15, metal: 0.4 }), billet: matiere(0xa9b58c, { cell: 1.2, grain: 0.3 }) };
  bloc(g, M.bit, [m.x[1] + 120, b.x[0] - 60], [-20, 0], [ZZ[0], 0]); bloc(g, M.blanc, [X[0], m.x[1] + 120], [-20, 6], [ZZ[0], 0]); bloc(g, M.blanc, [b.x[0] - 60, X[1]], [-20, 10], [ZZ[0], 0]);
  bloc(g, M.jaune, m.x, [6, m.h], m.z); const toit = mesh(g, new THREE.CylinderGeometry(0.1, 460, 130, 4, 1), M.toit, (m.x[0] + m.x[1]) / 2, m.h + 65, (m.z[0] + m.z[1]) / 2, 0, 45 * DEG); toit.scale.set(1, 1, 0.82);
  bloc(g, M.blanc, b.x, [10, b.h], b.z); for (let i = 0; i < 6; i++) bloc(g, M.verre, [b.x[0] + 40, b.x[1] - 40], [120 + i * 125, 200 + i * 125], [b.z[1], b.z[1] + 5]);
  const rolls = []; for (let i = 0; i < 9; i++) rolls.push(mesh(g, cyl(26, 190, 2, 28), M.gazon, m.x[0] + 130 + (i % 5) * 56, 32 + Math.floor(i / 5) * 48, -90, 90 * DEG));
  // the section: red earth, the tunnel, the vault room under the bank
  const sh = new THREE.Shape(); sh.moveTo(X[0], bas); sh.lineTo(X[1], bas); sh.lineTo(X[1], -20); sh.lineTo(X[0], -20); sh.closePath(); const w = t.w / 2; for (const p of [[[t.x[0] - 60, t.y - w], [t.x[1] + 40, t.y - w], [t.x[1] + 40, s.y[0] - 40], [t.x[1] - 40, s.y[0] - 40], [t.x[1] - 40, t.y + w], [t.x[0], t.y + w], [t.x[0], -20], [t.x[0] - 60, -20]], [[s.x[0] - 40, s.y[0] - 40], [s.x[1] + 40, s.y[0] - 40], [s.x[1] + 40, -21], [s.x[0] - 40, -21]]]) sh.holes.push(new THREE.Path(p.map((q) => new THREE.Vector2(...q))));
  mesh(g, new THREE.ExtrudeGeometry(sh, { depth: -ZZ[0], bevelEnabled: false }), M.terre, 0, 0, ZZ[0]); const Z = [ZZ[0], 0];
  bloc(g, M.coupe, [s.x[0] - 40, s.x[0]], s.y, Z); bloc(g, M.coupe, [s.x[1], s.x[1] + 40], s.y, Z); bloc(g, M.coupe, [s.x[0] - 40, s.x[1] + 40], [s.y[1], -20], Z); bloc(g, M.coupe, [s.x[0] - 40, t.x[1] - 40], [s.y[0] - 40, s.y[0]], Z); bloc(g, M.coupe, [t.x[1] + 40, s.x[1] + 40], [s.y[0] - 40, s.y[0]], Z); const dalle = bloc(g, M.coupe, [t.x[1] - 40, t.x[1] + 40], [s.y[0] - 40, s.y[0]], Z);
  for (let x = t.x[0] + 60; x < t.x[1]; x += 110) { barre(g, M.bois, [x, t.y - w, -30], [x, t.y + w, -30], 3); barre(g, M.bois, [x, t.y - w, -100], [x, t.y + w, -100], 3); bloc(g, M.bois, [x - 4, x + 4], [t.y + w - 5, t.y + w], [-108, -22]); }
  const gaine = barre(g, peint(0xd8d8d0), [t.x[0], t.y + w - 12, -88], [t.x[1] - 60, t.y + w - 12, -88], 7), plein = bloc(g, M.terre, [0, 1], [t.y - w, t.y + w], [ZZ[0], -1]);
  const stacks = new THREE.Group(); g.add(stacks); for (let i = 0; i < 24; i++) bloc(stacks, M.billet, [s.x[0] + 40 + (i % 8) * 56, s.x[0] + 88 + (i % 8) * 56], [s.y[0], s.y[0] + 70 + (i % 3) * 30], [-480 + Math.floor(i / 8) * 130, -400 + Math.floor(i / 8) * 130], 2);
  const eux = [0, 1, 2].map((i) => makePersonne({ habit: "terrassier", seed: i })); eux.forEach((p) => g.add(p.group)); const ecran = bloc(g, lueur(0x9fc6d8, 0), [b.x[0] + 420, b.x[0] + 560], [150, 230], [b.z[1] + 2, b.z[1] + 8]);
  const A = { maison: anchor(g, -1400, 360, -160), gazon: rolls[2], tunnel: anchor(g, -300, t.y + w, 0), vent: gaine, salle: anchor(g, 1250, s.y[1], 0), dalle, billets: stacks, front: anchor(g, 0, t.y, -20), camera: anchor(g, s.x[1] - 20, s.y[1] - 20, -40), ecran, banque: anchor(g, 1400, 500, b.z[1]) };
  return { places: { [SET.FORT]: g }, A,
    update(N, time) {
      const f = mix(t.x[0], t.x[1] + 40, N.fTunnel); plein.visible = N.fTunnel < 0.995; plein.scale.x = Math.max(1, t.x[1] + 40 - f); plein.position.x = (f + t.x[1] + 40) / 2; A.front.position.x = f; dalle.visible = N.fPerce < 0.5; stacks.visible = N.fBillets > 0.02; rolls.forEach((r, i) => (r.visible = N.fGazon * 9 > i)); gaine.visible = N.fVent > 0.02; ecran.material.userData.regle(N.fEcran);
      eux.forEach((p, i) => { p.group.visible = N.fGens > 0; p.group.scale.setScalar(0.9); p.group.position.set(N.fGens === 1 ? f - 70 - i * 200 : -900 + i * 700, t.y - w, -65); p.group.rotation.y = (N.fGens === 1 ? 90 : -90) * DEG; p.pose(N.fGens === 1 ? creuse(time * 0.7 + i * 0.4) : travail(time)); });
    },
    lumiere() { return L; } };
}
