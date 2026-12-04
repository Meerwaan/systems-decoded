// 03 · RÉPONSE — from « L'appel passe. » to « Ils savent où te chercher. » (tozero → toverdict). The climax, in cuts:
// one shot per breath, each cut laid a few frames before its words, each pose complete and each state built on
// BENCHED / STAGED / ROOMED: nothing is inherited from the act before nor from the shot before.
//
//   · the bench: the phone exploded again, the call going through; then close on the board: the two receivers get
//     struck one after the other (« coupée », « aussi »), their bars fall, and on « Seul » everything comes back at
//     once — the stroke to the satellites, the rings to the boxes;
//   · the night: the car of glass in the ditch, the phone searching; a wide frame where the stroke climbs to the two
//     satellites and the rings go out to the farms (ONE frame for the two words, 0,9 s apart). It is held only while
//     the strokes grow and it drifts: then ONE dive by ratio along the line ditch → antenna (az −47, the two stack in
//     the vertical frame) follows the message to the mast's panels — the contact is seen whole, no cut on it — and
//     the message leaves toward the town;
//   · the call centre: the operator, the vague disc; a cut on the map as « cercle » comes, the circle pops at once
//     (never a scale), « ton fossé » on it;
//   · the empty road, the rescue's lights coming: the relief (`mood` 0) on « savent ».
// The wide frame is drawn with `high` 1: the maquette's own ground then covers the band of 025's road ground (seen
// from far, a dark slab with square ends); from that height the car and the mist are a few pixels anyway.
import * as THREE from "three";
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, BENCHED, STAGED, ROOMED } from "./world.js";

const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };

/* ── the bench ── */

const EXP0 = { ...P, ...VIEW.exploded, d: 108 };
const EXP1 = { ...EXP0, d: 100, az: -40, el: 16 };
const RECV0 = { ...P, ...VIEW.receivers, shift: -110 };
const RECV1 = { ...RECV0, d: 31, az: -56, el: 28 };
// the whole board and, above it, the strokes and rings that come back on « Seul »
// retouche 01/12: d 58 cut the phone at the right edge; a step back, aimed lower (the strokes now stop short of the header)
const BOARD = { ...RECV0, d: 86, az: -40, el: 20, tx: 3, ty: 12, shift: -60 };

/* ── the night ── */
// the car of glass on its roof against its beams, the phone in the grass in front of it
const CH0 = { ...P, tx: -70, ty: 50, tz: 15, d: 1000, az: -62, el: 7, fov: 40, shift: -90 };
const CH1 = { ...CH0, d: 900, az: -56 };
// the ditch low, the satellites high: the strokes climb in a V, the rings go out to the farms
const WIDE0 = { ...P, tx: 0, ty: 13000, tz: 0, d: 155000, az: -50, el: 8, fov: 46, shift: 0 };
const WIDE1 = { ...WIDE0, d: 140000, az: -46, el: 10 };
// the antenna on its hill, its panels where the message lands, then a little turn as it leaves for the town
const ANT0 = { ...P, tx: 60000, ty: 3000, tz: -55000, d: 40000, az: -47, el: 6, fov: 40, shift: -60 };
const ANT1 = { ...ANT0, ty: 3800, d: 16000, az: -42, el: 4 }; // retouche 01/12: d 27 000 left the mast small in an empty frame

/* ── the call centre ── */
const ROOM0 = { ...P, ...VIEW.room };
const ROOM1 = { ...ROOM0, d: 380, az: 3 };

/* ── the road ── */
const ROAD0 = { ...P, ...VIEW.roadBack };
const ROAD1 = { ...ROAD0, d: 2700, az: 172 }; // retouche 01/12: az 168 turned away from the rescue's lights

/** A length of time between two cues, whatever the voice does to them. */
const span = (from, to) => Math.max(0.05, to - from);

/** The fix circle on the call centre's map (campagne.js › room): its disc of light, found once. */
function ringAt(world) {
  const v = new THREE.Vector3(0, 128, -70);
  const room = world?.land?.room;
  if (!room) return { at: v, obj: null };
  room.updateMatrixWorld(true);
  let obj = null;
  room.traverse((o) => {
    if (!obj && o.isMesh && o.geometry?.type === "CircleGeometry" && Math.abs((o.geometry.parameters?.radius ?? 0) - 2.6) < 0.01) obj = o;
  });
  if (obj) obj.getWorldPosition(v);
  return { at: v, obj };
}

export default function acte3({ D, world }) {
  const { tl, st, now, shot, cut, jolt, punch, chip } = D;
  const t = D.times({
    tozero: "tozero", passe: "passe", toloc: "zero:Ta-0.12", coupee: "coupee", aussi: "aussi", torallume: "zero:Ton#2-0.1",
    rallume: "rallume", seul: "seul",
    toseek: "reponse-0.24", seek: "seek", sats: "sats", bornes2: "bornes2", trigger: "trigger",
    tosecours: "tosecours", tocercle: "reponse:cercle-0.12", cercle: "cercle", ton: "reponse:ton", fosse: "fosse",
    tosavent: "reponse:Ils-0.1", savent: "savent", toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);
  for (const id of ["chip-loc", "chip-wifioff", "chip-fosse"]) tl.set(document.getElementById(id), { opacity: 0 }, 0);

  // the header: the AML window runs again from the call and stops when the message leaves (illustrative, `sources`).
  // Only the first cut sets the clock: a later cut that wrote `search` would be drawn over the running tween
  const HEAD = { search: 19, pos: 1 };

  /* ══════════ ZERO · on the bench ══════════ */

  /* « L'appel passe. » — the phone exploded in a row, its screen on the call (veille rim) */
  const BENCH = { ...BENCHED, pos: 1, explode: 1, calling: 1, screen: 1, taps: 3 };
  cut(t.tozero, SET.BENCH, EXP0, { ...BENCH, ...HEAD });
  st(t.tozero, span(t.tozero, t.trigger), { search: 9 }, "none");
  shot(t.tozero, span(t.tozero, t.toloc), EXP1, "sine.out");

  /* « Ta localisation était coupée. » — close on the board: the satellites' receiver, its icon struck */
  cut(t.toloc, SET.BENCH, RECV0, { ...BENCH, gnss: 0, wifi: 0, locOff: 0, wifiOff: 0 });
  shot(t.toloc, span(t.toloc, t.torallume), RECV1, "sine.inOut");
  st(t.coupee - 0.06, 0.22, { locOff: 1 }, "power2.out");
  punch(t.coupee, 0.06);
  chip("chip-loc", null, 96, 470, t.coupee - 0.04, t.aussi - 0.12);

  /* « Ton Wi-Fi aussi. » — the Wi-Fi receiver's icon struck beside it */
  st(t.aussi - 0.06, 0.22, { wifiOff: 1 }, "power2.out");
  chip("chip-wifioff", null, 96, 470, t.aussi - 0.04, t.torallume);

  /* « Ton téléphone rallume tout. » — a step back on the whole board: the bars fall, the receivers wake, faintly */
  shot(t.torallume, span(t.torallume, t.toseek), BOARD, "sine.inOut");
  st(t.rallume, span(t.rallume, t.seul - 0.05), { locOff: 0.55, wifiOff: 0.55, gnss: 0.22, wifi: 0.22 }, "sine.inOut");

  /* « Seul. » — everything at once: the icons gone, the stroke to the satellites, the rings to the boxes */
  st(t.seul - 0.04, 0.12, { locOff: 0, wifiOff: 0 }, "power2.out");
  st(t.seul - 0.04, 0.35, { gnss: 0.38, wifi: 1 }, "power2.out"); // retouche 01/12: at 1 the strokes crossed the header (0,38: they leave upward, short)
  punch(t.seul, 0.06, { hold: 0.18, down: 0.4 });

  /* ══════════ RÉPONSE · the night ══════════ */

  /* « Il cherche. » — the car of glass in the ditch, its beams in the mist, the phone in the grass, the wheel turning */
  const NIGHT = { ...STAGED, pos: 1, sky: 1, taps: 3 };
  cut(t.toseek, SET.SCENE, CH0, { ...NIGHT, wheel: 0 });
  st(t.toseek, span(t.toseek, t.tosecours), { wheel: 5 }, "none");
  shot(t.toseek, span(t.toseek, t.sats - 0.14), CH1, "sine.out");

  /* « Les satellites. Les bornes. » — ONE frame: the stroke climbs to the satellites, the rings reach the farms */
  const toWide = t.sats - 0.14;
  cut(toWide, SET.SCENE, WIDE0, { ...NIGHT, high: 1, beamSat: 0, beamWifi: 0 });
  shot(toWide, span(toWide, t.trigger - 0.08), WIDE1, "sine.inOut");
  st(t.sats - 0.06, 0.7, { beamSat: 1 }, "power2.out");
  st(t.bornes2 - 0.06, 0.6, { beamWifi: 1 }, "power2.out");

  /* « Et le message part, sans un mot de toi. » — no cut: the dive follows the message up to the antenna's panels
     (send 0,45 there), the camera takes the knock, and it leaves toward the town */
  const reach = t.trigger + 0.82;
  now(t.trigger, { pos: 2 });
  st(t.trigger, span(t.trigger, reach), { send: 0.45 }, "none");
  shot(t.trigger - 0.08, span(t.trigger - 0.08, reach), ANT0, "sine.inOut", WIDE1.d);
  jolt(reach, 0.6);
  st(reach, span(reach, t.tosecours - 0.05), { send: 1 }, "sine.in");
  shot(reach, span(reach, t.tosecours), ANT1, "sine.out");

  /* ══════════ the call centre ══════════ */

  /* « Chez les secours, » — over the operator's shoulder: the map lit, the antenna's vague disc */
  cut(t.tosecours, SET.ROOM, ROOM0, { ...ROOMED, pos: 2, search: 9 });
  shot(t.tosecours, span(t.tosecours, t.tocercle), ROOM1, "sine.out");

  /* « un cercle s'affiche sur la carte… » — on the map: the circle pops at once (never a scale), the disc fades */
  const R = ringAt(world);
  const MAP0 = { ...P, tx: R.at.x, ty: R.at.y, tz: R.at.z, d: 150, az: -14, el: 4, fov: 34, shift: -40 };
  const MAP1 = { ...MAP0, d: 118, az: -5, el: 2 };
  cut(t.tocercle, SET.ROOM, MAP0, { ...ROOMED, pos: 2, search: 9, ring: 0 });
  st(t.cercle - 0.04, 0.06, { ring: 1 }, "none");
  shot(t.tocercle, span(t.tocercle, t.tosavent), MAP1, "sine.inOut");

  /* « autour de ton fossé. » */
  chip("chip-fosse", null, 96, 470, t.ton - 0.12, t.tosavent - 0.14);

  /* ══════════ the relief ══════════ */

  /* « Ils savent où te chercher. » — the empty road, the rescue's lights coming; the night lets go on « savent » */
  // retouche 01/12: from 0 to 0,75 the rescue stayed a speck far up the road — already on its way, it comes to 1
  cut(t.tosavent, SET.SCENE, ROAD0, { ...STAGED, pos: 2, search: 9, taps: 3, rescue: 0.45 });
  st(t.tosavent, span(t.tosavent, t.toverdict), { rescue: 1 }, "sine.out");
  st(t.savent - 0.04, 0.24, { mood: 0 }, "power2.out");
  shot(t.tosavent, span(t.tosavent, t.toverdict), ROAD1, "sine.out");
}
