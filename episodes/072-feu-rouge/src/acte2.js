// 02 · AUTOPSIE (1/2) — « Alors… on l'ouvre. », the exploded view, the loop, the lead, the cabinet, the heart.
// From `tobench` (19.32) to `principe` − 0.1 (29.91, acte2b cuts on the section). Plan: docs/072-actes.md › acte2.js and
// docs/072-actes-maj.md; journal: docs/journal/072-acte2.md.
//
// THE OPENING is the film's most careful shot: the plug in place on « Alors… », almost still; on « l'ouvre » the
// cascade (detection.js, one number: mastic → wearing course carrying the wire → the wire out of its groove → the lead)
// under a slow pull-back and a slow turn. Seen from +x +z (az 28 → 5; the camera keeps x < 400: past it, a pole of the
// pavement fills the frame at az 32 / d 1040): the hero mast and the grey cabinet (which `place`
// does not darken) stay out of frame, the crosswalk behind. No label during the cascade.
import * as THREE from "three";
import { setAct } from "@kit/overlay.js";
import { VIEW, BENCHED } from "./world.js";

// Retouche 10/12: low three-quarters (el 14 → 11) so the lifted layers stand against the dark place, not on grey asphalt,
// and their thickness and gaps read; the place sunk to 0 (BENCHED's 0.12 left the street lit behind). x stays < 400.
const PLUG = { tx: 0, ty: 15, tz: 160, d: 960, az: 22, el: 14, fov: 34, shift: 45, side: 15, roll: 0, drift: 0.15, dof: 0 };

export default function acte2({ D, world }) {
  const { st, shot, cut, path, chip, punch, tl } = D;
  const A = world.sys.A;
  const t = D.times({
    tobench: "tobench", ouvre: "explode", saignee: "saignee", fil: "eclate:fil", tour: "eclate:tour", boucle: "ring",
    puis: "eclate:Puis", armoire: "cabinet", coin: "eclate:coin", et: "eclate:Et", la: "eclate:là", coeur: "heartw",
    detecteur: "detecteur", principe: "principe",
  });
  const end = t.principe - 0.1; // acte2b cuts here
  setAct(tl, 2, t.tobench);

  /* ── « Alors… » — the plug whole, in place, on its halo; almost still ── */
  cut(t.tobench, null, PLUG, { ...BENCHED, place: 0, wait: 9, go: 0, eddyY: 25 });
  shot(t.tobench, t.ouvre - t.tobench, { ...PLUG, d: 940, az: 21 }, "sine.inOut");

  /* ── « on l'ouvre. » — the cascade on the word, the camera pulls back and turns round the loop ── */
  st(t.ouvre, 1.2, { explode: 1 }, "power3.out");
  path([
    [t.ouvre, { ...PLUG, d: 940, az: 21 }],
    [t.saignee, { ty: 60, d: 930, az: 19, el: 9, shift: 48, side: 20 }], //  the whole cascade in 440–1160, against the dark
    [t.tour + 0.3, { ty: 55, d: 930, az: 13, el: 10, side: 28 }], //            « ce fil fait le tour »: round the wire
    [t.puis - 0.12, { ty: 40, d: 900, az: 6, el: 13, shift: 45, side: 32 }], //   the layers settle round it
  ], { from: "rest", to: "go" });

  /* « Dans cette saignée » — the groove, open, in the wearing course; « ce fil fait le tour » — the wire flares */
  chip("chip-saignee", new THREE.Vector3(-90, 42, 220), -170, 40, t.saignee - 0.1, t.fil + 0.5);
  st(t.fil - 0.05, 0.45, { loop: 1 }, "power2.out");
  /* « la boucle de détection » — the wire named, the layers settle back round it */
  chip("chip-boucle", A.wire, 30, -150, t.boucle - 0.1, t.puis - 0.3);
  punch(t.boucle, 0.05);
  st(t.boucle + 0.2, t.puis - t.boucle - 0.35, { explode: 0.5 }, "sine.inOut");

  /* ── « Puis il file jusqu'à l'armoire grise du coin. » — the lead, the pit, the duct, up into the cabinet ── */
  // Retouche 10/12: VIEW.route left the cabinet tiny in a corner. Now the duct runs up the frame into the cabinet, big,
  // its cable going down into the ground, under a slow push (az −51 → −50: the hero mast, on the straight line
  // plug → cabinet, stays out of frame; a glide from the pit swept it across the lens).
  const ROUTE = { tx: 320, ty: 60, tz: -280, d: 960, az: -51, el: 46, fov: 38, shift: -190, side: 0, roll: 0, drift: 0.15, dof: 0 };
  cut(t.puis - 0.12, null, ROUTE, { ...BENCHED, wait: 9, go: 0, eddyY: 25, explode: 0, dig: 1, place: 0.5, loop: 1, link: 0, fx: 300, fy: 5, fz: -200, fs: 900 });
  shot(t.puis - 0.12, t.et - t.puis + 0.02, { ...ROUTE, tx: 385, ty: 75, tz: -420, d: 860, az: -50, el: 44, shift: 0 }, "sine.inOut");
  st(t.puis + 0.35, t.coin - t.puis - 0.35, { link: 1 }, "sine.inOut");
  chip("chip-armoire", A.cabinet, 100, -90, t.armoire - 0.1, t.et - 0.3);

  /* ── « Et là… le cœur : le détecteur. » — the cabinet opens to X-ray, the card lights, the camera goes in ── */
  cut(t.et - 0.1, null, VIEW.cabinet, { ...BENCHED, wait: 9, go: 0, eddyY: 25, dig: 0, place: 0.5, loop: 0.4, link: 0, cab: 0, fx: 405, fy: 110, fz: -470, fs: 300 });
  st(t.la, 0.5, { cab: 1 }, "power2.inOut");
  st(t.coeur - 0.05, 0.35, { heart: 1 }, "power2.out");
  path([
    [t.et - 0.1, VIEW.cabinet],
    [t.coeur, { d: Math.round(VIEW.cabinet.d * 0.85), az: VIEW.cabinet.az - 3 }],
    [end, VIEW.card],
  ], { from: "go", to: "go" });
  chip("chip-coeur", A.heart, 70, -340, t.detecteur - 0.1, end - 0.2);
}
