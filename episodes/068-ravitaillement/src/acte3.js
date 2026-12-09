// 03 · RÉPONSE — zero, reponse (`tozero` → `toverdict`). In cuts, one shot a breath — except the contact, seen whole in
// the shot that brings the probe in (no cut on it: the camera takes the knock).
//
// « Tu avances. Le panier danse devant ta perche. Et à l'approche de ton nez… il s'écarte. » — ONE shot riding with the
// Rafale, just behind and above the probe tip: the probe stays put in the frame, the basket grows because the Rafale
// closes (never a basket that rushes at the nose); on « nez » the camera rises and steps back (by ratio) so that the
// radome comes into the frame under the probe; on « s'écarte » the basket slides off to the right, no cause drawn (the
// bow wave is fin.js's answer).
// « Tu tiens l'axe. Deux nœuds. Il grossit… Contact. » — cut closer behind the probe: the basket comes back into the
// axis, the Rafale climbs into it and closes at ≈ 0.5 m/s (never faster than two knots), the camera pushes along the
// probe; on « Contact » the probe goes home IN THE FRAME, carries the basket 1.6 m forward, the hose throws its slack,
// the camera takes the knock.
// « L'enrouleur avale le mou. » — cut into the open pod: the drum turns back, the slack goes.
// « Les valves s'ouvrent ensemble. » — cut to the coupling, close, rear-left: the poppet recedes, the probe's nozzle and
// the ring light veille.
// « Et le carburant coule. Cinq minutes : environ trois tonnes. » — THE SHOT OF THE FILM, uncut from the valves: the fuel
// runs, the mood turns veille, and the camera pulls back from the coupling (by ratio, ×14) up the full hose to the pod
// under the Phénix's wing, then swings round behind the plugged Rafale into the low sun — the hook's angle, answered.
// On « cinq minutes » the Rafale goes X-ray, its tank fills to two thirds; the giant « ≈ 3 tonnes » above it.
// The Rafale is the camera's frame of reference while it moves: poses are written relative to the probe tip (`at`).
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, STAGED, VIEW, POD, flownOver, reelTurns } from "./world.js";

const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
const LIGHT = (x, y, z, fs) => ({ fx: x, fy: y, fz: z, fs });
const [PX, PY, PZ] = POD.at;

/** A pose that rides with the Rafale: `rel.tx` / `rel.ty` are measured from the probe tip (gap, below). */
const at = (rel, gap, below = 0) => ({ ...rel, tx: rel.tx + gap * 100, ty: rel.ty - below });

/* ── the poses ── */
// « Tu avances » — VIEW.probe (set at gap 1.5): behind the tip, a little left and above, along the probe at the basket
const RIDE = { ...P, ...VIEW.probe, tx: VIEW.probe.tx - 150 };
// « Et à l'approche de ton nez… » — VIEW.face: ahead-left of the basket, looking back at the nose that comes, front-lit by
// the low sun (the most « Rafale » frame of the sets); the basket in the foreground slides off on « s'écarte »
const FACE = { ...P, ...VIEW.face, tx: 50, ty: -10, tz: -20, d: 900 };
// « Tu tiens l'axe… Contact » — closer behind the probe, the coupling at the end of it
const AXIS = { ...P, tx: -120, ty: -5, tz: 0, d: 600, az: 96, el: 6, fov: 40, shift: 30 };
// « L'enrouleur avale le mou » — VIEW.reel, in the open pod
const REEL = { ...VIEW.reel };
// « Les valves s'ouvrent » — VIEW.contact on the coupling (which rides 1.6 m forward on the probe)
const PUSH = -1.6;
const VALVES = { ...VIEW.contact, tx: VIEW.contact.tx + PUSH * 100, d: 330, az: 40, el: 13 };
// the climax: behind the plugged Rafale, into the sun; the Rafale low in the frame under the giant figure
// retouche 07/12 (point 7): lower (el 12 → 6) and wider (d 2 000) — the sun's halo in the frame behind the plugged Rafale,
// the full hose pouring up to the pod; the camera keeps pushing in to the end (the most mobile, most lit shot of the film)
const SUNWARD = { ...P, tx: 450, ty: -20, tz: 30, d: 2000, az: 100, el: 6, fov: 40, shift: -70 };

export default function acte3({ D }) {
  const { tl, cut, st, path, punch, jolt } = D;
  const t = D.times({
    tozero: "tozero", tu0: "zero:tu", danse: "danse", nez: "nez", ecarte: "ecarte",
    toreponse: "toreponse", axe: "axe", grossit: "grossit", trigger: "trigger",
    et0: "zero:et", enrouleur: "reponse:l'enrouleur", mou: "mou", les: "reponse:les", valves: "valves", souvrent: "reponse:s'ouvrent",
    et: "reponse:et", coule: "coule", minutes: "minutes", tonnes: "tonnes", toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);

  // the cuts, each a few frames before its phrase
  const cZero = t.tozero;
  const cFace = t.et0 - 0.12;
  const cAxis = t.toreponse;
  const cReel = t.enrouleur - 0.12;
  const cValves = t.les - 0.12;
  const end = t.toverdict;

  // the first cut comes before anything that tweens from it (a tween starting on the cut reads the cut's values)
  const F0 = flownOver(cZero - 3);
  cut(cZero, SET.SKY, at(RIDE, 3), {
    ...STAGED, flown: F0, streak: 0.6, turb: 0.7, trail: 1, reel: 0, brake: 1, cowl: 0, gap: 3, below: 25, abeam: 0,
    jetSkin: 1, tank: 0.25, contact: 0, valve: 0, flow: 0, mood: 1, clock: -6, knots: 2, fuel: 0, ...LIGHT(150, -10, 0, 220),
  });

  /* ───────────── the story in numbers, across the cuts ───────────── */
  // the sky flies on the whole act (one linear tween: the drogue's dance and the clouds never jump inside a shot)
  st(cZero, end - cZero, { flown: F0 + flownOver(end - cZero) }, "none");
  // the Rafale closes: 3 → 1.75 m by « s'écarte », then 1.75 → 0 by « Contact » (≈ 0.5 m/s: under two knots), climbing
  // into the axis; on « Contact » it carries the basket 1.6 m forward in half a second
  const G1 = 1.75;
  st(cZero, t.ecarte - cZero, { gap: G1 }, "none");
  st(cAxis, t.trigger - cAxis, { gap: 0 }, "none");
  st(cAxis, t.trigger - cAxis - 0.2, { below: 0 }, "sine.inOut");
  st(t.trigger, 0.5, { gap: PUSH }, "power2.out");
  // the story clock: T−6 → T 0 on « Contact », a few seconds of plugged time, then five minutes in a phrase
  st(cZero, t.trigger - cZero, { clock: 0 }, "none");
  st(t.trigger, t.minutes - t.trigger, { clock: 4.5 }, "none");
  st(t.minutes, t.tonnes + 0.2 - t.minutes, { clock: 300 }, "power1.in");
  // the closing speed (header): two knots, then nothing once plugged; « Reçu » takes over when the fuel runs
  st(t.trigger + 0.1, 0.4, { knots: 0 }, "power2.out");
  st(t.coule - 0.1, t.minutes - t.coule + 0.1, { fuel: 0.05 }, "none");
  st(t.minutes, t.tonnes + 0.2 - t.minutes, { fuel: 3 }, "power1.in");

  /* ───────────── « Tu avances. Le panier danse… il s'écarte. » — riding with the probe ───────────── */
  const gAt = (time) => 3 + ((G1 - 3) * (time - cZero)) / (t.ecarte - cZero);
  path([
    [cZero, at(RIDE, 3)],
    [t.danse, at({ ...RIDE, d: 470, az: 96, el: 5.6 }, gAt(t.danse))],
    [cFace, at({ ...RIDE, d: 450, az: 99, el: 6.5 }, gAt(cFace))],
  ]);
  cut(cFace, null, FACE, { ...LIGHT(150, -30, 30, 300) });
  path([[cFace, FACE], [t.ecarte, { d: 860, az: -73, el: 6 }], [cAxis, { d: 840, az: -70, el: 6.5 }]]);
  st(t.danse - 0.3, 0.6, { turb: 1 }, "sine.inOut");
  st(t.ecarte - 0.06, 0.55, { dodge: 1 }, "power2.out");
  punch(t.ecarte, 0.06, { hold: 0.18, down: 0.4 });

  /* ───────────── « Tu tiens l'axe. Deux nœuds. Il grossit… Contact. » — one shot, the contact in it ───────────── */
  cut(cAxis, null, at(AXIS, G1, 25), { ...LIGHT(100, -10, 0, 180) });
  st(cAxis + 0.05, t.axe + 0.75 - cAxis - 0.05, { dodge: 0, turb: 0.55 }, "sine.inOut");
  st(t.axe + 0.75, t.trigger - t.axe - 0.75, { turb: 0.3 }, "sine.inOut");
  const gAx = (time) => G1 * (1 - (time - cAxis) / (t.trigger - cAxis));
  path([
    [cAxis, at(AXIS, G1, 25)],
    [t.grossit, at({ ...AXIS, d: 520, az: 94, el: 5 }, gAx(t.grossit), 3)],
    [t.trigger, at({ ...AXIS, d: 470, az: 93, el: 5 }, 0)],
    [cReel, at({ ...AXIS, d: 520, az: 91, el: 6 }, PUSH)],
  ]);
  st(t.trigger - 0.04, 0.12, { contact: 1 }, "power2.out");
  st(t.trigger, 0.5, { slack: 1 }, "power2.out");
  st(t.trigger, 0.3, { ring: 1, alarm: 0 }, "sine.out"); // the coupling's ring: plugged, waiting (veille), still shut
  jolt(t.trigger, 0.9);
  punch(t.trigger + 0.04, 0.06, { hold: 0.16, down: 0.4 });

  /* ───────────── « L'enrouleur avale le mou. » — in the open pod ───────────── */
  cut(cReel, null, REEL, { cowl: 1, brake: 0, ...LIGHT(PX + POD.reel.at[0], PY, PZ, 90) });
  path([[cReel, REEL], [cValves, { d: 240, az: -33, el: 14 }]]);
  // over the whole shot, evenly (the spokes turning 0.8 turn in 1.2 s read as a heurt at 57.2: retouche 07/12)
  st(cReel + 0.05, cValves - 0.08 - cReel - 0.05, { reel: -reelTurns(-PUSH), slack: 0 }, "power1.inOut");

  /* ───────────── « Les valves s'ouvrent ensemble. Et le carburant coule… trois tonnes. » — ONE move ───────────── */
  cut(cValves, null, VALVES, { cowl: 0, brake: 1, slack: 0, turb: 0.3, ...LIGHT(PUSH * 100, 0, 0, 60) });
  path([
    [cValves, VALVES],
    // one pull-back at an even pace from the coupling to the sun (it went 360 → 1 000 → 4 400 → 1 500: heurt at 60.0)
    [t.et, { d: 400, az: 50, el: 13 }],
    [t.coule, { d: 750, az: 62, el: 11, dof: 0 }],
    [t.minutes + 0.45, SUNWARD],
    [end, { d: 1750, az: 104, el: 5.5 }],
  ]);
  st(t.souvrent - 0.05, 0.45, { valve: 1 }, "power2.inOut");
  D.chip("chip-ouvertes", null, 96, 470, t.souvrent + 0.05, t.coule - 0.25);
  // the fuel: on « coule » the dashes run down the hose, through the coupling, into the probe; the mood turns veille
  st(t.coule - 0.15, 0.35, { flow: 1 }, "sine.out");
  st(t.coule - 0.05, 0.3, { mood: 0 }, "sine.inOut");
  punch(t.coule, 0.05, { hold: 0.14, down: 0.35 });
  // the light follows the move: the coupling → the whole hose → the Rafale
  st(t.et, t.minutes + 0.45 - t.et, LIGHT(-600, 200, 0, 1500), "sine.inOut");
  st(t.minutes + 0.45, t.tonnes - 0.25 - t.minutes - 0.45, LIGHT(450, -40, 50, 1300), "sine.inOut");
  // « Cinq minutes : environ trois tonnes. » — the Rafale in X-ray, its tank to two thirds; solid again before the cut
  st(t.minutes + 0.4, 0.3, { jetSkin: 0 }, "sine.inOut");
  st(t.minutes + 0.45, t.tonnes + 0.1 - t.minutes - 0.45, { tank: 0.89 }, "power1.inOut");
  st(t.tonnes + 0.3, 0.35, { jetSkin: 1 }, "sine.inOut");
  keyFigure(tl, { at: t.tonnes - 0.15, hideAt: end - 0.1, value: 3, count: 0, prefix: "≈ ", unit: "tonnes", kicker: "En cinq minutes", tone: "veille" });
}
