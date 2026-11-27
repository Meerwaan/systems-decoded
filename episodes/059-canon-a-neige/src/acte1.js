// 01 · MENACE — from the first frame (POSE0 / FIRST) to « Alors… » (tobench). docs/059-actes.md « acte1.js » and
// docs/059-actes-maj.md. Three cuts, each three frames before the sentence it opens: the cabinet (« Il n'est pas en
// panne »), the scene (« Sous la gerbe ») and the drop (« Chaque goutte »). Between them, ONE move per place (D.path:
// the camera never brakes on a pose).
//
// THE HOOK. « Plus deux degrés, ce canon neige. » — POSE0: low behind the cannon, its plume blasting away down the
// piste, white, over the grass; the drops fly from the first frame. A slow orbit (6°), the word that hits on « neige ».
// « Moins deux, parfois, ta piste reste verte. » — the header dives +2 → −2 and the giant −2 lands; the camera cranes
// up and back (the cannon drops under the figure) while the cannon gives up: its valves shut one by one, the plume runs
// empty to the ground, the fan winds down to a stop (its blades come out of the blur), the fog rolls up from the valley.
// THE PROMISE. A cut to the cabinet on the tower — it faces downhill: from behind its lamp is hidden, 124° round, a
// cut —: its lamp lit veille blinks on « panne », « Il refuse » on « refuse ». Pull back to the whole cannon, three
// quarters front: « plus deux » — the header back to +2, the fog back down, the valves open, the plume runs out again
// (« Oui »); « moins deux » — −2, the fog, the valves shut, the plume empties (« Non »).
// THE SCENE: under the plume at the height of the grass, the snow falling into it (« herbe ») → the camera cranes up and
// right to the sign at the piste's edge (« Samedi ») → a cut: ONE drop, lit, on the floodlight's halo (the sign stands
// 6 m off the plume: no move gets there in a second) — it flies at us, the camera backing away with it, its ice opens
// on « vol » and grows on « geler » → « Sinon… » : a cut, the same frame on the halo, the dark drop that stays water;
// it falls, the camera goes down with it → a cut to the grass where it splashes (« eau ») → « Suis-la » : a slow push
// on the splash, then a cut on « tête » to the cannon's head on the floodlight's halo, held until act 2 cuts to the bench.
// (Retouche 26/11: the tilt down with the drop lost it on black, the climb along the plume was a blur at 9 m/s: cuts.)
// The cabinet and the drop are cuts the plan did not have (see docs/journal/059-acte1.md).
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { POSE0, VIEW, STAGED, DRY, FOGGY, SIGN, SPLASH, DROP, plumeAt, plumeR } from "./world.js";

/* ── the poses (worked out on plan.js's landmarks, checked with `look`) ── */
// « Moins deux » : up and back from POSE0 — the cannon low, under the giant figure; the plume across to the left
// (retouche: VERTE at d 1700 left the cannon at 25 % of the width under the −2: d 1150, slid toward the centre)
const RISE = { tx: -250, ty: 260, tz: 0, d: 1200, az: 62, el: 10, shift: -120, side: 130 };
const VERTE = { tx: -230, ty: 250, tz: 0, d: 1250, az: 60, el: 13, shift: -230, side: 320 };
// the cabinet and its lamp…
const CAB = VIEW.cabinet;
// …then the whole cannon 3/4 front, low in the frame: the chips « Oui » / « Non » above it, the plume leaving on the left
const WHOLE = { tx: -300, ty: 230, tz: 0, d: 1250, az: -36, el: 16, fov: 38, shift: -190, side: 230, dof: 0 };
// under the plume, 20 cm over the grass, 18 m downhill, looking up the plume at 14°: the grass across the bottom third,
// the white plume rising from the cannon (whole, small, left of centre) over it (retouche: from 2 m up and 4 m away
// the plume was out of the frame and the tower cut by its left edge)
const UNDER = { tx: -1169, ty: -108, tz: 51, d: 650, az: -91, el: -14, fov: 44, shift: 0, side: 0, roll: 0, drift: 0.3, dof: 0 };
// the sign at the piste's edge, from downhill: a crane up and right from UNDER (the plate's centre aimed at)
const SIGNP = { tx: SIGN.at[0], ty: SIGN.at[1] + 165, tz: SIGN.at[2], d: 800, az: -95, el: 12, fov: 36, shift: -40, side: 0, dof: 0 };
// the splash, seen from the side the drop was followed from (az −69): the cannon and the floodlight out of the frame
// (at az −95 the cannon hung at the top of the frame)
const SPLASHP = { ...VIEW.splash, az: -68, el: 14 };
// the head 3/4 front ON the floodlight's halo (VIEW.head at el −12: docs/journal/059-piste.md), clear of the header
// (at d 520–600 the ring filled the frame, cut by its left edge, its top under the header)
const HEAD = { ...VIEW.head, d: 820, az: -62, el: -12, shift: -20, side: -40 };
// the head where the cut on « tête » lands: a little further, pushed in to HEAD then VIEW.head
const HEAD0 = { ...HEAD, d: 900, az: -66, el: -13 };

// the hero drop's flight: from over the sign to where the dark one drops out beside it — linear, the camera follows it
const F0 = 0.25;
const F1 = 0.55;

/* ── the light: what it stands around, and how wide ── */
const L_CAB = { fx: -33, fy: 125, fz: 6, fs: 220 };
const L_CANON = { fx: STAGED.fx, fy: STAGED.fy, fz: STAGED.fz, fs: STAGED.fs };
const L_UNDER = { fx: -1150, fy: -150, fz: 50, fs: 750 };
const L_SIGN = { fx: SIGN.at[0], fy: SIGN.at[1] + 165, fz: SIGN.at[2], fs: 500 };
const L_SPLASH = { fx: SPLASH[0], fy: SPLASH[1] + 20, fz: SPLASH[2], fs: 360 };
const L_HEAD = { fx: -30, fy: 300, fz: 0, fs: 450 };

export default function acte1({ D, world }) {
  const { tl, st, now, cut, path, punch, chip } = D;
  const t = D.times({
    choc: "choc", dry: "dry", verte: "verte", promesse: "promesse", panne: "panne", refuse: "refuse",
    plusdeux: "plusdeux", oui: "oui", moinsdeux: "moinsdeux", non: "non", toscene: "toscene", herbe: "herbe",
    ta: "scene:Ta", samedi: "samedi", goutte: "goutte", vol: "vol", geler: "geler", sinon: "sinon", eau: "eau", suis: "suis",
    tete: "tete", canon: "scene:canon", sceneEnd: "scene$", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  // the fan: `turns` only grows — half a turn a second at full speed, winding down and up with `fan`
  // (fan (1 − u)² ↔ turns power2.out; fan u² ↔ turns power2.in: the blades' angle never jumps)
  let T = 0;
  const spin = (at, dur) => st(at, dur, { turns: (T += 0.5 * dur) }, "none");
  const spinDown = (at, dur) => {
    st(at, dur, { fan: 0 }, "power1.out");
    st(at, dur, { turns: (T += dur / 6) }, "power2.out");
  };
  const spinUp = (at, dur) => {
    st(at, dur, { fan: 1 }, "power1.in");
    st(at, dur, { turns: (T += dur / 6) }, "power2.in");
  };
  const cab = t.promesse - 0.08; // the cut to the cabinet
  const stop = t.dry + 0.2;
  const down2 = t.moinsdeux + 0.1;
  spin(0, stop);
  spinDown(stop, 2.0);
  spinUp(t.plusdeux, 1.0);
  spin(t.plusdeux + 1.0, down2 - (t.plusdeux + 1.0));
  spinDown(down2, 1.2);
  spin(t.toscene, t.tobench - t.toscene); // the scene: STAGED, full speed

  /* ═════════════ « Plus deux degrés, ce canon neige. Moins deux, parfois, ta piste reste verte. » ═════════════ */
  path([
    [0, POSE0],
    [t.choc - 0.2, { az: 64, el: -3, d: 870 }],
    [t.dry + 0.05, RISE],
    [t.verte, VERTE],
    [cab, { tx: -240, d: 1300, az: 58, el: 14 }],
  ]);
  punch(t.choc, 0.06);
  // « Moins deux » : the header dives, the giant figure lands (it has left before the cut)
  st(t.dry, 0.4, { thermo: FOGGY.thermo, humid: FOGGY.humid }, "power2.inOut");
  keyFigure(tl, { at: t.dry + 0.09, hideAt: cab, value: 2, prefix: "−", unit: "degrés", kicker: "Au thermomètre", tone: "signal", count: 0 });
  // …and the cannon gives up: valves, plume, fan — and the fog comes up from the valley
  st(t.dry + 0.1, 1.0, { valves: 0 }, "sine.inOut");
  st(t.dry + 0.3, 1.3, { spray: 2 }, "sine.inOut");
  st(t.dry + 0.1, 2.2, { fog: 0.7 }, "sine.inOut");
  punch(t.verte, 0.05);

  /* ═════════════ « Il n'est pas en panne : il refuse. » ═════════════ */
  cut(cab, null, CAB, L_CAB);
  path([
    [cab, CAB],
    [t.refuse, { d: 192, az: -60, el: 7 }],
    // (retouche: d 186 → 1 250 in 1,15 s was heurté at 7,9 s; the pull-back now takes 2,1 s, from « refuse »)
    [t.oui - 0.1, WHOLE],
    [t.toscene, { d: 1400, az: -28, el: 17 }],
  ]);
  st(t.panne - 0.05, 0.12, { ready: 1.4 }, "power2.out");
  st(t.panne + 0.12, 0.6, { ready: 1 }, "sine.inOut");
  chip("chip-refuse", world.canon.A.lamp, -480, -340, t.refuse - 0.05, t.refuse + 0.7);
  punch(t.refuse, 0.06);
  st(t.refuse + 0.55, 1.1, L_CANON, "sine.inOut");

  /* ═════════════ « Alors pourquoi plus deux, oui… et moins deux, non ? » ═════════════ */
  st(t.plusdeux, 0.4, DRY, "power2.inOut");
  st(t.plusdeux, 0.7, { fog: 0 }, "sine.inOut");
  now(t.plusdeux, { spray: 0 }); // (2 and 0 look the same: the plume can run out again)
  st(t.plusdeux, 0.4, { valves: 1 }, "sine.out");
  st(t.plusdeux + 0.1, 0.8, { spray: 1 }, "sine.out");
  chip("chip-oui", null, 110, 470, t.oui - 0.05, t.moinsdeux - 0.2);
  st(t.moinsdeux, 0.4, FOGGY, "power2.inOut");
  st(t.moinsdeux, 1.0, { fog: 0.7 }, "sine.inOut");
  st(t.moinsdeux, 0.6, { valves: 0 }, "sine.inOut");
  st(t.moinsdeux + 0.15, 1.1, { spray: 2 }, "sine.inOut");
  chip("chip-non", null, 110, 470, t.non - 0.05, t.toscene - 0.22);
  punch(t.non, 0.05, { hold: 0.15, down: 0.4 });

  /* ═════════════ THE SCENE ═════════════ */
  const cutDrop = t.goutte - 0.38; // the cut to the drop, three frames before « Chaque »
  const f0 = cutDrop;
  const rate = (F1 - F0) / (t.sinon - f0);
  const fl = (time) => F0 + rate * (time - f0);
  const dropAt = (time) => {
    const p = plumeAt(fl(time));
    return { tx: p[0] + DROP.off[0], ty: p[1] + DROP.off[1], tz: p[2] + DROP.off[2] };
  };
  const lDrop = (time) => {
    const p = dropAt(time);
    return { fx: p.tx, fy: p.ty, fz: p.tz, fs: 300 };
  };
  const f1 = t.sinon + 0.6;
  const cutSign = t.ta - 0.1; // the cut to the sign, three frames before « Ta »
  const cutWet = t.sinon - 0.1; // the cut to the drop that stays water, three frames before « Sinon »
  const cutSplash = t.eau - 0.1; // the cut to the grass where it lands, three frames before « eau »
  const cutHead = t.tete - 0.1; // the cut to the head, three frames before « tête »
  const atHead = t.tete + 1.2;
  // the drop that stays water (gerbe.js: from WET0 to SPLASH, x and z linear, y in tf²; it lands at t.eau − 0.07)
  const W0 = plumeAt(0.5);
  W0[1] -= 0.45 * plumeR(0.5);
  W0[2] = SPLASH[2];
  const wet0 = cutWet - 0.04;
  const wetAt = (time) => {
    const tf = Math.min(1, Math.max(0, (time - wet0) / (t.eau - 0.07 - wet0)));
    return { tx: W0[0] + (SPLASH[0] - W0[0]) * tf, ty: W0[1] + (SPLASH[1] + DROP.r - W0[1]) * tf * tf, tz: W0[2] + (SPLASH[2] - W0[2]) * tf };
  };
  const lWet = (time) => {
    const p = wetAt(time);
    return { fx: p.tx, fy: p.ty, fz: p.tz, fs: 300 };
  };
  // on the floodlight's halo like the hero (az −69, el −13 to −14: the lamp just over the drop, the cannon off the frame)
  const WET = (time, d, el) => ({ ...wetAt(time), d, az: -69, el, fov: 32, shift: 60, side: 0, roll: 0, drift: 0.3, dof: 8 });
  cut(t.toscene, null, UNDER, { ...STAGED, ...DRY, powder: 0.12, ...L_UNDER });
  path([
    // « Sous la gerbe, encore de l'herbe. » — at the height of the grass, the plume over it
    [t.toscene, UNDER],
    [t.herbe, { d: 600, az: -92, el: -12.5 }],
    [cutSign, { d: 575, az: -92.5, el: -12 }],
  ]);
  // « Ta station ouvre samedi. » — a cut to the sign (from the grass to the sign, 7 m up and across: the crane left the
  // plume before « herbe » was over), pushed in
  cut(cutSign, null, { ...SIGNP, d: 900, az: -99, el: 13 }, L_SIGN);
  path([
    [cutSign, { ...SIGNP, d: 900, az: -99, el: 13 }],
    [t.samedi - 0.45, SIGNP],
    [cutDrop, { d: 740, az: -92, el: 11 }],
  ]);
  // « Chaque goutte n'a que son vol pour geler. » — a cut: ONE drop, lit, on the floodlight's halo; it flies at the
  // lens and the camera backs away with it (the halo, 40 m away, stays behind it)
  cut(cutDrop, null, { ...dropAt(cutDrop), d: 230, az: -67, el: -13, fov: 34, shift: 60, side: 0, drift: 0.3, dof: 8 }, { flight: F0, hero: 1, ...lDrop(cutDrop) });
  path([
    [cutDrop, { ...dropAt(cutDrop), d: 230, az: -67, el: -13, fov: 34, shift: 60, side: 0, drift: 0.3, dof: 8 }],
    [t.vol, { ...dropAt(t.vol), d: 125, az: -69, el: -12, fov: 32 }],
    [t.geler, { ...dropAt(t.geler), d: 110, az: -71, el: -11 }],
    [cutWet, { ...dropAt(cutWet), d: 110, az: -73, el: -10 }],
  ]);
  // « Sinon… elle retombe en eau. » — a cut, the same frame: the dark drop on the halo; it falls (y in tf²), the camera
  // goes down with it, then brakes 30 cm over the grass (the drop slides to the bottom of the frame) until the cut…
  const wetEnd = { ...WET(cutSplash, 110, -13) };
  wetEnd.ty += 20;
  cut(cutWet, null, WET(cutWet, 110, -13), { hero: 0, ...lWet(cutWet) });
  path([
    [cutWet, WET(cutWet, 110, -13)],
    [cutWet + 0.38, WET(cutWet + 0.38, 112, -13.5)],
    [cutWet + 0.73, WET(cutWet + 0.73, 115, -14)],
    [cutWet + 0.98, WET(cutWet + 0.98, 116, -14)],
    [cutSplash, wetEnd],
  ], { to: "rest" });
  // …a cut to the grass where it lands: the splash (signal) on « eau », a slow push
  cut(cutSplash, null, SPLASHP, L_SPLASH);
  path([
    [cutSplash, SPLASHP],
    [cutHead, { d: 205, az: -64, el: 16 }],
  ]);
  // « Suis-la, depuis la tête du canon. » — a cut on « tête »: the head on the floodlight's halo, pushed in to act 2
  cut(cutHead, null, HEAD0, L_HEAD);
  path([
    [cutHead, HEAD0],
    [atHead, HEAD],
    [t.tobench, { d: 770, az: -57, el: -10 }],
  ]);
  punch(t.herbe, 0.06);
  // the light walks with the subject: the drop, the falling drop (the sign, the splash and the head: set at their cuts)
  st(cutDrop, cutWet - cutDrop, lDrop(cutWet), "none");
  st(cutWet, cutSplash - cutWet - 0.03, lWet(cutSplash), "power2.in"); // (done a frame before the cut sets L_SPLASH)
  chip("chip-samedi", world.piste.A.sign, -170, -330, t.samedi - 0.12, cutDrop - 0.15);
  // the hero drop: lit, its ice opens on « vol » and grows on « geler »; it goes at the cut to the other drop
  st(f0, f1 - f0, { flight: fl(f1) }, "none");
  st(t.vol - 0.05, 0.3, { ice: 0.15 }, "sine.out");
  st(t.geler - 0.15, 0.6, { ice: 0.6 }, "sine.inOut");
  // the drop that stays water: it falls (linear: gerbe.js gives it its weight) and splashes on « eau »
  st(wet0, t.eau - 0.07 - wet0, { splash: 0.8 }, "none");
  st(t.eau - 0.07, 0.6, { splash: 1 }, "power2.out");
  chip("chip-eau", world.gerbe.A.splash, 60, -330, t.eau - 0.05, t.suis + 0.02);
  // (no punch on « eau »: it would fall three frames after the cut)
  punch(t.canon, 0.04);
}
