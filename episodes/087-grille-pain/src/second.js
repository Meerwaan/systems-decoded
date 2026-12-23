// DOSSIER 087 — THE OTHER TOASTER: another model, another age, whose contacts stay SHUT while its bread is jammed. docs/087-decors.md › second.js
//   buildSecond() → { group, A, lights: [light], update(p, time, px) }     stands at plan.js B_AT
//     p    second (there or not) · fils2 (its wires: 0 out → 1 red)
//     A    contacts fils coque
// TOLD FROM YOURS IN A THIRD OF A SECOND: square where yours is round, fluted brushed steel and black bakelite where yours is cream, a ball
// for a lever, a large round dial. Its front is always sawn away, straight: a fluted corner stays on the window's side, half of the black
// face stays behind the lever (it hides the magnet: nothing competes with the two blades). Its inside is grillepain.js's (buildEntrailles).
import * as THREE from "three";
import { solid, box, cyl, lathe, plate, anchor, edgesOf } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { buildEntrailles, metal } from "./grillepain.js";
import { B_AT, BODY, KNOB, STUCK, TRAVEL } from "./plan.js";

const CUT = -6.6; // where the saw stopped, on the front flank
const tex = (w, h, draw, repeat, srgb = true) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (repeat) t.repeat.set(...repeat); return t; };
/** Steel brushed along u: long streaks, soft. */
const brushed = (repeat) => tex(512, 512, (g, w, h) => { const R = rng(8721); g.fillStyle = "#d9d9d6"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const x = R() * w, l = 60 + R() * 380, k = R() < 0.5 ? "255,255,255" : "70,74,78"; g.fillStyle = `rgba(${k},${0.03 + R() * 0.07})`; g.fillRect(x, R() * h, l, 1 + R() * 1.6); g.fillRect(x - w, R() * h, l, 1); } }, repeat);
/** A shop-bought slice, evenly browned; darker at the rim, pores. The canvas covers the slice (12 × 14 cm). */
const toast = () => tex(384, 448, (g, w, h) => {
  const R = rng(8722); g.fillStyle = "#a9672f"; g.fillRect(0, 0, w, h); const v = g.createRadialGradient(w / 2, h / 2, w * 0.15, w / 2, h / 2, w * 0.66); v.addColorStop(0, "rgba(214,150,78,0.55)"); v.addColorStop(1, "rgba(58,26,10,0.75)"); g.fillStyle = v; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { const a = R(); g.fillStyle = a < 0.6 ? `rgba(52,24,9,${0.12 + R() * 0.25})` : `rgba(240,190,120,${0.08 + R() * 0.16})`; g.beginPath(); g.ellipse(R() * w, R() * h, 1 + R() * 4, 1 + R() * 2.4, R() * 3, 0, 7); g.fill(); }
}, [1 / 12, 1 / 14]);

export function buildSecond() {
  const group = new THREE.Group(), there = new THREE.Group(), E = buildEntrailles();
  group.position.set(...B_AT); group.add(there); there.add(E.group);
  group.add(E.light); // the lamp stays in the scene whatever is shown: the number of lights never changes
  if (E.parts.bouton) E.parts.bouton.visible = false; // yours' black knob: this one has its own ball

  const steel = metal(0xb4b8ba, { rough: 0.36, metal: 0.5, env: 1.6 }), side = metal(0xa9aeb1, { rough: 0.34, metal: 0.5, env: 1.7 }), chrome = metal(0xd6d9d8, { rough: 0.16, metal: 0.5, env: 1.9 }), noir = solid(0x1d1f22, { rough: 0.32, coat: 0.7, env: 1.3 }), saw = solid(0xe4e0d5, { rough: 0.6 });
  for (const m of [steel, side, chrome, noir, saw]) m.userData.finish = false; steel.map = brushed([1 / 14, 1 / 14]); side.map = brushed();
  const add = (geo, mat, x = 0, y = 0, z = 0, line = 0, to = there) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; if (line) m.add(edgesOf(geo, { width: 1.8, opacity: line })); to.add(m); return m; };
  const [x0] = BODY.x, Z = BODY.z[1];

  // the plinth, its steel thread, four feet
  add(box(29.4, 1.5, 18, 0.45), noir, 0, 1.05, 0, 0.3); add(box(28.6, 0.34, 17.4, 0.1), chrome, 0, 1.95, 0);
  for (const x of [-11.5, 11.5]) for (const z of [-6.6, 6.6]) add(cyl(1.1, 0.5, 0.1, 24), noir, x, 0.25, z);
  // the back, the thick black end on the window's side
  add(box(27, 16, 0.4, 0.08), side, 0, 10.1, -Z + 0.2, 0.3); add(box(1.9, 16.9, 17.6, 0.75, 4), noir, x0 + 0.5, 10.5, 0, 0.35);
  // what is left of the front flank: horizontal flutes, sawn straight at x = CUT; a low lip runs to the other end
  const flute = new THREE.Shape(), y0 = 2.15, y1 = 18.1, FL = 9, step = (y1 - y0) / FL; flute.moveTo(-(Z - 0.35), y0); flute.lineTo(-Z, y0);
  for (let i = 0; i < FL; i++) for (let j = 1; j <= 8; j++) flute.lineTo(-(Z + 0.34 * Math.sqrt(Math.max(0, 1 - ((j - 4) / 4) ** 2))), y0 + (i + j / 8) * step);
  flute.lineTo(-(Z - 0.35), y1); flute.closePath();
  const L = CUT - (x0 + 1.3); add(new THREE.ExtrudeGeometry(flute, { depth: L, bevelEnabled: false }).rotateY(Math.PI / 2), steel, x0 + 1.3, 0, 0); // shape x = −z
  add(box(0.14, y1 - y0, 0.72, 0.04), saw, CUT + 0.05, (y0 + y1) / 2, Z - 0.02); add(box(14 - CUT, 0.95, 0.35, 0.08), side, (14 + CUT) / 2, 2.55, Z - 0.1, 0.35);
  // the top: steel, two slots rimmed in black; sawn along the middle, but for the corner above the flutes
  const top = new THREE.Shape(), [a, b] = BODY.slot.x, w = BODY.slot.w / 2, [zf, zb] = BODY.slots;
  [[x0 + 1.2, Z], [13.6, Z], [13.6, -0.5], [CUT, -0.5], [CUT, -(zf - w)], [a, -(zf - w)], [a, -(zf + w)], [CUT, -(zf + w)], [CUT, -Z], [x0 + 1.2, -Z]].forEach(([x, y], i) => (i ? top.lineTo(x, y) : top.moveTo(x, y))); top.closePath();
  const slot = new THREE.Path(); [[a, -zb - w], [a, -zb + w], [b, -zb + w], [b, -zb - w]].forEach(([x, y], i) => (i ? slot.lineTo(x, y) : slot.moveTo(x, y))); slot.closePath(); top.holes.push(slot);
  add(plate(top, 0.7, { bevel: 0.16, round: 3 }).rotateX(-Math.PI / 2), steel, 0, 18, 0, 0.4); add(box(13.6 - CUT, 0.6, 0.12, 0.03), saw, (13.6 + CUT) / 2, 18.33, 0.56); add(box(0.12, 0.6, 2, 0.03), saw, CUT + 0.05, 18.33, Z - 1.1);
  for (const [x, lx, z, lz] of [[(a + b) / 2, b - a + 0.7, zb - w, 0.35], [(a + b) / 2, b - a + 0.7, zb + w, 0.35], [a, 0.35, zb, 2 * w], [b, 0.35, zb, 2 * w], [a, 0.35, zf, 2 * w]]) add(box(lx, 1.5, lz, 0.1), noir, x, 18.25, z);
  // the lever's face, the half that stays: black, its large dial, the edge of the slit in bare metal
  add(box(1.1, 16.2, 7.3, 0.45, 4), noir, 14, 10.2, -4.95, 0.4); add(box(0.9, 15.4, 0.14, 0.04), saw, 14, 10.2, -1.26);
  const dial = new THREE.Group(); dial.position.set(14.55, 7.2, -5); dial.rotation.x = -0.7; there.add(dial);
  add(lathe([[0, 0], [2.5, 0], [2.5, 0.25], [2.05, 0.35], [1.9, 1.35], [0, 1.35]], 64, { bevel: 0.1, round: 2 }).rotateZ(-Math.PI / 2), chrome, 0, 0, 0, 0, dial); add(box(0.12, 1.5, 0.28, 0.05), noir, 1.36, 0.95, 0, 0, dial);
  for (const y of [13.2, 14.2, 15.2]) add(box(0.2, 0.26, 4.2, 0.08), chrome, 14.55, y, -5);
  // its lever: a ball on a rod (it follows the piece, stopped where the bread jams)
  const yl = KNOB.y + (1 - STUCK) * TRAVEL; add(cyl(0.42, 3.6, 0.08, 24).rotateZ(Math.PI / 2), chrome, 14.3, yl, 0); add(cyl(0.75, 0.5, 0.1, 32).rotateZ(Math.PI / 2), chrome, 16, yl, 0); add(new THREE.SphereGeometry(1.5, 40, 28), noir, 17.4, yl, 0);

  // its slice: shop-bought, two round shoulders, jammed a little askew
  const s = new THREE.Shape(); s.moveTo(-5.2, -6.8); s.lineTo(5.2, -6.8); s.quadraticCurveTo(5.7, -6.8, 5.7, -6.2); s.lineTo(5.6, 2.6); s.bezierCurveTo(7.1, 3.6, 6.8, 6.6, 4, 6.7); s.quadraticCurveTo(0, 7.2, -4, 6.7); s.bezierCurveTo(-6.8, 6.6, -7.1, 3.6, -5.6, 2.6); s.lineTo(-5.7, -6.2); s.quadraticCurveTo(-5.7, -6.8, -5.2, -6.8);
  const crumb = solid(0xffffff, { rough: 0.95, env: 0.4 }), crust = solid(0x6a3714, { rough: 0.85, env: 0.5 }); crumb.map = toast(); crumb.map.offset.set(0.5, 0.5); crumb.userData.finish = crust.userData.finish = false;
  const bread = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 2.1, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 4, curveSegments: 16 }).translate(0, 0, -1.05), [crumb, crust]); bread.position.set(-3, 11.9, zf); bread.rotation.z = 0.13; bread.castShadow = bread.receiveShadow = true; there.add(bread);

  const n = {}; // what the inside reads: everything held, the blades shut, whatever yours is doing
  const HELD = { levier: STUCK, chariot: STUCK, contact: 1, aimant: 0, courant: 0, explode: 0, coupe: 1, xray: 0, arc: 0, hiLevier: 0, hiChariot: 0, hiAimant: 0, hiRessort: 0, hiContacts: 0.6, hiFils: 0 };
  return {
    group, A: { contacts: E.A.contacts, fils: E.A.fils, coque: anchor(there, 0, 18.8, 0) }, lights: [E.light],
    update(p, time, px) {
      const on = p.second > 0.5; there.visible = on;
      if (on) { for (const k in p) n[k] = p[k]; for (const k in HELD) n[k] = HELD[k]; n.fils = p.fils2; E.update(n, time, px); } else E.light.intensity = 0;
    },
  };
}
