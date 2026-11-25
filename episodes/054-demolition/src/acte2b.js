// 02 · AUTOPSIE, THE TOWER — from the cut to the tower (totower) to the cut to « Onze heures trente » (tozero).
// docs/054-actes.md § acte2b.js, docs/054-actes-maj.md. Journal: docs/journal/054-acte2b.md.
//
// The principle's last sentence, then the system at rest. Low at the crate's corner, the lens wide: « 800 kilos
// d'explosif… » is the crate in the foreground, the glass wall of the tower rising out of frame behind it; on « pour
// 19 000 tonnes » a cut to the tower's lower half, the crate a speck at its foot, and the camera rises and backs off
// until the whole tower stands in the frame (between the header and the captions), and on
// « 10 niveaux sont minés » its ten mined levels light veille, their charges with them. A short cut to the bench for
// « Les détonateurs à retard »: the detonator in its charge, its ring drawing itself on « retard ». Back at the tower,
// the ten rings draw themselves bottom → top (« règlent l'ordre »), and the camera glides up along them (« chaque
// charge attend son tour ») to the top one, where it freezes: on « un seul » that ring and its level turn signal, on
// « trop tôt ? » the word hits. Everything has left at tozero (act 3 cuts). The whole act in veille (mood 0): only the
// crate's explosive and the ring that would go early are signal.
import { SET, VIEW, STAGED, BENCHED } from "./world.js";

/* ── the site (the tower's frame) ── */
// low at the crate's corner, wide lens: the crate bottom-left (≈ 160 px, above the captions), the tower's corner rising
// out of frame on the right — camera ≈ (−2650, 110, 2250)
const CRATE_LOW = { tx: -810, ty: 775, tz: -282, d: 3200, az: -36, el: -12, fov: 58, shift: 400, side: 0, roll: 0, drift: 0.15, dof: 0 };
const CRATE_IN = { ...CRATE_LOW, d: 2950, az: -39, el: -13 }; // a slow push round the crate, still moving at the cut
// « pour 19 000 tonnes »: cut to the tower's lower half, the crate a speck at its foot, the top out of frame; the
// camera rises and backs off until the roof comes in (a crane straight from the crate doubled every storey: too fast)
const TONNES = { tx: 300, ty: 2600, tz: 0, d: 11500, az: -32, el: -3, fov: 40, shift: 520, side: 40, roll: 0, drift: 0.2, dof: 0 };
// the X-ray tower whole, held between the header and the captions: the roof ≈ 415 px (nothing light behind the
// header's labels: check flagged « 03 RÉPONSE » at 45,4 s with the roof under it), the base ≈ 1215 px, the rings ≈ 690 px (left of the TikTok buttons). A lens a little wide (48): the crane and the
// glide change their distance less (the faster a ratio, the more the motion blur doubles the storeys)
const XR = { tx: 700, ty: 4500, tz: 0, d: 26000, az: -28, el: 4, fov: 48, shift: 135, side: -40, drift: 0.2 };
const XRB = { d: 25300, az: -24, el: 5 };
// back from the bench: the same tower from a little further right, the column of rings nearer the middle
const XR2 = { tx: 800, ty: 4500, tz: 0, d: 25500, az: -20, el: 3, fov: 48, shift: 135, side: -20, roll: 0, drift: 0.2, dof: 0 };
const XR2A = { d: 23500, az: -22, shift: 150 };
const UP = { tx: 1100, ty: 6200, tz: 0, d: 15000, az: -23, el: 4, shift: 60, side: 60 }; // up along the rings, the roof kept under the header
// the top mined level and its ring (« trop tôt »), the ring kept left of the TikTok buttons; frozen
const EARLY = { ...VIEW.early, d: 4000, fov: 44, side: 220, drift: 0 };
const TOWER = { town: 0, barrier: 0, you: 0, crowd: 0, cable: 0, mood: 0 }; // the tower alone, in veille

/* ── the bench: the delay detonator and its ring ── */
// the detonator lifted into the subject's band and kept left of the buttons
const DET = { ...VIEW.detClose, d: 58, shift: 260, side: 120 };
const DET_IN = { ...DET, d: 50, az: -41 };

export default function acte2b({ D, world }) {
  const { st, shot, cut, chip, path, punch } = D;
  const tw = world.tour.A;
  const sy = world.system.A;
  const t = D.times({
    totower: "totower", k800: "principe:800", pour: "principe:pour", tonnes: "principe:tonnes",
    repos: "repos", mines: "repos:minés", det: "repos:détonateurs", retard: "repos:retard", reglent: "repos:règlent",
    ordre: "repos:l'ordre", chaque: "repos:chaque", tour: "repos:tour", seul: "repos:seul", trop: "repos:trop",
    si: "repos:si", tot: "repos:tôt", tozero: "tozero",
  });
  const toBench = t.det - 0.1; // a few frames before « Les détonateurs »
  const back = t.reglent - 0.07; // a few frames before « règlent »

  /* 38,76 — « 800 kilos d'explosif… pour 19 000 tonnes »: the crate, then the cut to the tower and its rise */
  const toTonnes = t.pour - 0.08;
  cut(t.totower, SET.SITE, CRATE_LOW, { ...STAGED, ...TOWER, crate: 1 });
  shot(t.totower, toTonnes - t.totower, CRATE_IN, "none");
  chip("chip-crate", tw.crate, -70, -230, t.k800, toTonnes - 0.16);
  cut(toTonnes, null, TONNES);
  path([
    [toTonnes, TONNES],
    [t.repos - 0.06, XR],
    [toBench, XRB],
  ]);
  chip("chip-tonnes", null, 96, 470, t.pour + 0.18, t.repos - 0.16);

  /* 41,96 — « 10 niveaux sont minés »: the ten levels light, their charges with them */
  st(t.repos, t.mines + 0.24 - t.repos, { mined: 1, charges: 1 }, "sine.inOut");
  chip("chip-niveaux", tw.levels[6], -520, -40, t.repos + 0.05, toBench - 0.1);

  /* 43,10 — « Les détonateurs à retard »: the bench, the detonator in its charge, its ring drawn on « retard » */
  cut(toBench, SET.BENCH, DET, { ...BENCHED, explode: 1, litDet: 0.6 });
  shot(toBench, back - toBench, DET_IN, "sine.out");
  st(t.retard - 0.04, 0.4, { delays: 1 }, "sine.out");
  chip("chip-detonateur", sy.det, -230, -150, t.det + 0.06, back - 0.14);

  /* 44,38 — « règlent l'ordre »: back at the tower, the ten rings draw themselves bottom → top */
  cut(back, SET.SITE, XR2, { ...STAGED, ...TOWER, mined: 1, charges: 1 });
  st(t.reglent, t.ordre + 0.3 - t.reglent, { delays: 1 }, "none");
  chip("chip-retard", null, 96, 470, t.ordre, t.seul - 0.25);

  /* 45,43 — « chaque charge attend son tour »: up along the rings; then the top one, frozen (« tout se fige ») */
  const toEarly = t.si - 0.3; // a few frames before « Et si »
  path([
    [back, XR2],
    [t.chaque, XR2A],
    [toEarly, UP],
  ]);
  cut(toEarly, null, EARLY);

  /* 47,16 — « Et si un seul part trop tôt ? »: that ring alone turns signal, slowly beating; the word hits */
  st(t.seul, 0.3, { early: 1 }, "sine.out");
  chip("chip-tot", tw.early, -330, -110, t.trop - 0.04, t.tozero - 0.15);
  punch(t.tot, 0.06, { hold: 0.08, down: 0.22 });
}
