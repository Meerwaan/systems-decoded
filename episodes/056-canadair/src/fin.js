// DOSSIER 056 — Canadair · la fin (toverdict 63,38 → 90,93) : chute → ce qui est dû → le commentaire → like →
// prochain dossier → boucle. Nothing of the subject comes back after the announcement; a title or a panel has left
// before the cut that follows it.
//   chute        over the hill: the empty plane climbs away from the black, smoking band it left — « Une pompe »
//                struck on « pas » (the account name lights up) · the bench, the hull cut open in profile: the sea rushes
//                into the scoop and up the duct (« Sa vitesse le remplit ») · the camera comes down: on « vide » the doors
//                fall open and the water leaves by its own weight. Between the scoop and the doors, nothing: no pump.
//   ce qui est dû the map, seen from high: a new pass coming in; « plus d'un kilomètre » the axis draws itself; on
//                « reste » your boat turns out of it, 500 m, the dimension line follows it
//   commentaire  the plane skimming, its scoops drinking (« un Canadair peut aspirer… ») · a cut under the sea, to the
//                diver: the plane is far, nothing gives a scale between them · « Vrai… ou faux ? » asked, never answered
//   like         your friend standing in the axis, phone up, the plane coming back far behind him
//   prochain     the 057's washing machine on the bench: its drum starts, its concrete blocks; the panel says the fact on
//                « environ » · the camera pushes into the drum, which races
//   boucle       a cut on the circle: the drum's lip → the propeller's disc, seen from YOUR BOAT through a very long lens;
//                the lens opens (the eye never leaves the boat: nothing crosses it) onto the first frame — POSE0, FIRST —
//                the plane flying in at the speed act 1 starts with (run, alt, pitch run on into frame 0)
import { retitle, likeCall, nextFile, duelCall } from "@kit/blocks.js";
import {
  SET, VIEW, MAPVIEW, onMap, mapToWorld, STAGED, OVERHILL, BENCHED, NEXTED, FIRST, POSE0, HANDOFF,
  DEG, DROP_ALT, SCOOP, DIVER, PAL, ENGINE, PIVOT, BENCHAT, NEXT,
} from "./world.js";

const P = { roll: 0, side: 0, drift: 0.3, dof: 0 };
const BY = BENCHAT[1];

/* ── chute, over the hill (over 1, the plane at the origin): the band it left is aft (+z), under it ── */
// (three-quarter front-left, from high and far: the X-ray plane whole, emptied, under the title panel; the black
// smoking band 100 m under it and aft, low in the frame; the eye ahead of the band, out of its steam)
const CLIMB = { ...P, fov: 34, tx: 0, ty: -1500, tz: 0, d: 18500, az: -155, el: 22, shift: -200 };
const L_CLIMB = { fx: 0, fy: 200, fz: -60, fs: 3000 };

/* ── the bench: the hull cut open on its left side, in profile — the scoop, its duct, its tank; then lower, the doors ── */
const SECT = { ...P, fov: 30, tx: -SCOOP.x, ty: BY + 30, tz: -110, d: 1800, az: -90, el: 2, shift: 0 };
const L_SECT = { fx: -SCOOP.x, fy: BY - 20, fz: -130, fs: 1200 };

/* ── the map (map cm: pass through onMap with the run of the instant) ── */
// A (« …plus d'un kilomètre de mer libre ») low behind the plane, on its axis: the plane big at the near end of a lane
// of sea that runs to the horizon, your boat in it · B (« reste à cinq cents mètres »), a cut up and wide: the axis down
// the frame's left, your boat leaving it to the right, 500 m, the plane still on its run, small, lower left
const MAPA = { ...P, fov: 40, tx: 0, ty: 0, tz: -5000, d: 70000, az: 0, el: 10, shift: 150, drift: 0.1 }; // (your boat's label under the top slot's)
const MAPB = { ...P, fov: 40, tx: 24000, ty: 0, tz: -5000, d: 180000, az: -10, el: 40, shift: 0, drift: 0.1 };

/* ── the comment: the plane skimming (around the plane) · the diver (map cm) ── */
const FLANK = { ...VIEW.flank, ...P, d: 5400, az: -100, el: 3, shift: 60 };
const DIVE = { ...MAPVIEW.diver, d: 700, drift: 0 };
/* ── the like: your friend (map cm), the horizon low enough for the plane to stand under the panel ── */
// (aimed at him: he stands on his boat at ≈ (−105, 50, 38) from its centre — cote.js)
// (from behind him, a little to his left: the plane coming back stands left of his head, under the like panel)
const PALV = { ...MAPVIEW.pal, tx: PAL.x - 105, ty: 180, tz: PAL.z + 38, el: 2, shift: -120, az: 187, drift: 0 };

/* ── the next file: the machine under the panel (#next ends at y ≈ 880) ── */
const NEXT0 = { ...VIEW.next, ...P, d: 520, az: -30, el: 13, shift: -180 };
const L_NEXT = { fx: NEXT.drum[0], fy: NEXT.drum[1], fz: NEXT.drum[2], fs: 90 };

/* ── the loop: the eye on your boat (POSE0's), a lens that opens from the propeller's disc to the whole plane ── */
const dirOf = (az, el) => [Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG)];
const eyeOf = (p) => {
  const [x, y, z] = dirOf(p.az, p.el);
  return [p.tx + p.d * x, p.ty + p.d * y, p.tz + p.d * z];
};
const aimAt = (eye, tgt) => {
  const dx = eye[0] - tgt[0], dy = eye[1] - tgt[1], dz = eye[2] - tgt[2];
  const d = Math.hypot(dx, dy, dz);
  return { tx: tgt[0], ty: tgt[1], tz: tgt[2], d, az: Math.atan2(dx, dz) / DEG, el: Math.asin(dy / d) / DEG };
};
const EYE = eyeOf(MAPVIEW.prow); // map cm: on your boat's fore-deck
const PROP = [-ENGINE.x, ENGINE.y, ENGINE.propZ - 30]; // the left propeller's disc, plane frame (canadair.js A.engineL)
/** The propeller's disc in the scene, for a pitch (the plane turns about PIVOT, nose up +). */
const propAt = (pitch) => {
  const c = Math.cos(pitch * DEG), s = Math.sin(pitch * DEG);
  const y = PROP[1] - PIVOT[1], z = PROP[2] - PIVOT[2];
  return [PROP[0], PIVOT[1] + y * c - z * s, PIVOT[2] + y * s + z * c];
};

export default function fin({ D, world }) {
  const { tl, st, cut, path, chip, punch } = D;
  const A = world.plane.A;
  const C = world.cote.A;
  const M = world.mer.A;
  const t = D.times({
    touch: "touch",
    toverdict: "toverdict", verdict: "verdict", sa: "chute:Sa", vitesse: "chute:vitesse", fills: "fills", et: "chute:Et",
    poids: "chute:poids", vide: "vide", tocta: "tocta",
    toi: "comment:toi", il: "comment:Il", kilometre: "kilometre", libre: "comment:libre", reste: "reste", cinq: "comment:500",
    moins: "moins", commentaire: "commentaire", canadair: "comment:Canadair", aspirer: "comment:aspirer", plongeur: "plongeur",
    vrai: "vrai", faux: "faux",
    like: "like", ami: "ami", filmer: "filmer", likeEnd: "like$",
    abo: "abo", prochain: "prochain", machine: "machine", environ: "abo:environ", beton: "beton", sol: "sol", aboEnd: "abo$",
    toloop: "toloop",
  });
  const V = (0 - FIRST.run) / t.touch; // act 1's speed on the run before the touch (m/s): the loop flies in at it

  /* ═════════ CHUTE · « Voilà son secret : il n'a *pas* de pompe. » — the empty plane climbs off the band ═════════ */
  const toBench = t.sa - 0.12; // in the breath before « Sa vitesse »
  cut(t.toverdict, SET.SEA, CLIMB, {
    ...OVERHILL, run: 70, alt: DROP_ALT + 60, pitch: 7, water: 0, scoops: 0, intake: 0, doors: 0, release: 0,
    douse: 1, fire: 0.4, smoke: 0.3, mood: 0, ...L_CLIMB,
  });
  st(t.toverdict, toBench - t.toverdict, { run: 105, alt: DROP_ALT + 72 }, "none");
  path([
    [t.toverdict, CLIMB],
    [t.verdict, { az: -152, el: 21.5, d: 18200 }],
    [toBench, { az: -149, el: 21, d: 17800 }],
  ]);
  retitle(tl, { showAt: t.toverdict + 0.22, strikeAt: t.verdict, swapAt: t.vitesse - 0.05, hideAt: t.tocta - 0.42 });
  D.verdict(t.verdict);
  punch(t.verdict, 0.06);

  /* ═════════ « Sa vitesse le remplit. Et le poids de l'eau le +vide+. » — the bench, the hull cut open ═════════ */
  cut(toBench, SET.BENCH, SECT, {
    ...BENCHED, section: 1, stream: 1, scoops: 1, intake: 1, water: 0.12, doors: 0, release: 0, ...L_SECT,
  });
  st(toBench, t.vide - 0.1 - toBench, { water: 0.5 }, "sine.out"); // the sea pushes the water up into the tank
  st(t.et, 0.5, { intake: 0, stream: 0.25 }, "sine.inOut"); // « Et le poids… » : the filling stops, the emptying reads alone
  st(t.vide, 0.5, { doors: 1 }, "power2.out"); // the doors fall open under the water's weight…
  st(t.vide, 1.0, { release: 1 }, "power1.in"); // …and the water leaves by them, to the floor
  st(t.vide + 0.1, 0.8, { water: 0 }, "sine.in");
  path([
    [toBench, SECT],
    [t.et, { ty: BY + 5, tz: -130, d: 1850, az: -85, el: -1 }],
    [t.vide, { ty: BY - 25, d: 1950, az: -81, el: -4 }],
    [t.tocta, { ty: BY - 40, d: 2050, az: -78, el: -5 }],
  ]);
  chip("chip-vitesse-f", A.scoopL, -440, 70, t.fills - 0.05, t.et + 0.2);
  chip("chip-poids-f", A.curtain, -520, 60, t.poids - 0.05, t.tocta - 0.2);
  punch(t.vide, 0.05, { up: 0.08, hold: 0.18, down: 0.45 });

  /* ═════════ CE QUI EST DÛ · « Et toi, tu t'écartes de combien ? Il lui faut plus d'un kilomètre de mer libre :
               reste à cinq cents mètres, au moins. » — the map ═════════ */
  const toFlank = t.commentaire - 0.3; // in the breath before « En commentaire »
  const run0 = -300, run1 = run0 + V * (toFlank - t.tocta); // a new pass coming in, at its real speed
  const altAt = (u) => 12 - 6 * u;
  const runAt = (time) => run0 + (run1 - run0) * ((time - t.tocta) / (toFlank - t.tocta));
  const onRun = (time, pose) => onMap(pose, runAt(time), 0, altAt((time - t.tocta) / (toFlank - t.tocta)));
  const toWide = t.reste - 0.12; // in the breath before « reste »: the cut up to the 500 m
  const lit = (pose, time) => {
    const [x, y, z] = mapToWorld(pose.tx, 0, pose.tz, runAt(time), 0, altAt((time - t.tocta) / (toFlank - t.tocta)));
    return { fx: x, fy: y, fz: z, fs: 100000 };
  };
  cut(t.tocta, SET.SEA, onRun(t.tocta, MAPA), {
    ...STAGED, run: run0, alt: altAt(0), pitch: 2, scoops: 0, intake: 0, water: 0, spray: 0, wake: 0,
    strip: 1, axis: 0, gap500: 0, boatX: 17, boatYaw: 0, mood: 0, ...lit(MAPA, t.tocta),
  });
  st(t.tocta, toFlank - t.tocta, { run: run1, alt: altAt(1) }, "none");
  path([
    [t.tocta, onRun(t.tocta, MAPA)],
    [t.il, onRun(t.il, { ...MAPA, az: -1, el: 10.5 })],
    [t.kilometre, onRun(t.kilometre, { ...MAPA, az: -2, el: 11, d: 68000 })],
    [toWide, onRun(toWide, { ...MAPA, az: -3, el: 11.5, d: 66000 })],
  ]);
  cut(toWide, null, onRun(toWide, MAPB), lit(MAPB, toWide));
  path([
    [toWide, onRun(toWide, MAPB)],
    [t.cinq, onRun(t.cinq, { ...MAPB, az: -8.5 })],
    [toFlank, onRun(toFlank, { ...MAPB, az: -7, d: MAPB.d * 0.97 })],
  ]);
  st(t.il, t.libre + 0.3 - t.il, { axis: 1 }, "sine.inOut"); // the axis draws itself, end to end
  st(t.reste, 0.45, { boatYaw: -90 }, "sine.inOut"); // your boat turns out of the axis…
  st(t.reste + 0.12, t.moins + 0.1 - t.reste - 0.12, { boatX: 500 }, "sine.inOut"); // …and goes 500 m off
  st(t.reste + 0.12, 0.4, { gap500: 1 }, "sine.out"); // the dimension line follows it
  chip("chip-toi-f", C.boat, 26, -86, t.toi - 0.05, toFlank - 0.15);
  chip("chip-axe-f", null, 96, 470, t.kilometre - 0.05, toWide - 0.1); // (gone before the cut: in B the axis ends there)
  chip("chip-500-f", M.gapMid, -300, 40, t.cinq - 0.05, toFlank - 0.15);

  /* ═════════ COMMENTAIRE · « En commentaire : un Canadair peut aspirer un plongeur. Vrai… ou faux ? » ═════════ */
  const toDiver = t.plongeur - 0.22; // before « un plongeur »
  const toLike = t.like - 0.12; //      in the breath before « Like »
  const r0 = 140, rL = r0 + (V / 6) * (toLike - toFlank); // the slow motion again, far from the diver (at 260 m)
  const runC = (time) => r0 + (rL - r0) * ((time - toFlank) / (toLike - toFlank));
  cut(toFlank, SET.SEA, FLANK, {
    ...STAGED, run: r0, alt: -0.35, pitch: 4, spray: 1, wake: 1, scoops: 1, intake: 1, water: 0.32, boat: 0, you: 0, mood: 0,
  });
  st(toFlank, toLike - toFlank, { run: rL, water: 0.36 }, "none");
  path([
    [toFlank, FLANK],
    [t.aspirer, { az: -92, el: 5, d: 5100 }],
    [toDiver, { az: -86, el: 6, d: 4900 }],
  ]);
  chip("chip-canadair-f", A.cockpit, 60, -170, t.canadair - 0.05, toDiver - 0.1);
  // the diver, under the sea (glass round him): the plane is ≥ 90 m off, out of the picture — no scale between them
  const [dx, dy, dz] = mapToWorld(DIVER.x, -DIVER.depth, DIVER.z, runC(toDiver), 0, -0.35);
  cut(toDiver, null, onMap(DIVE, runC(toDiver), 0, -0.35), { diver: 1, clear: 1, fx: dx, fy: dy, fz: dz, fs: 700 });
  path([
    [toDiver, onMap(DIVE, runC(toDiver), 0, -0.35)],
    [t.vrai, onMap({ ...DIVE, az: -52, el: -2 }, runC(t.vrai), 0, -0.35)],
    [toLike, onMap({ ...DIVE, az: -45, el: 0, d: 640 }, runC(toLike), 0, -0.35)],
  ]);
  chip("chip-plongeur-f", C.diver, 30, -100, t.plongeur - 0.05, toLike - 0.15);
  duelCall(tl, { from: t.vrai - 0.5, aAt: t.vrai, bAt: t.faux, to: t.like - 0.3, toneA: null, toneB: null });

  /* ═════════ LIKE · « Like : pour ton ami qui reste dans l'axe pour le filmer. » ═════════ */
  const toNext = t.abo - 0.12;
  const p0 = -300, p1 = p0 + V * (toNext - toLike); // the plane coming back, far behind him
  const runL = (time) => p0 + (p1 - p0) * ((time - toLike) / (toNext - toLike));
  const altL = (time) => 14 - 4 * ((time - toLike) / (toNext - toLike));
  const onPal = (time, pose) => onMap(pose, runL(time), 0, altL(time));
  const [qx, qy, qz] = mapToWorld(PAL.x, 160, PAL.z, p0, 0, altL(toLike));
  cut(toLike, SET.SEA, onPal(toLike, PALV), {
    ...STAGED, run: p0, alt: altL(toLike), pitch: 2, scoops: 0, intake: 0, water: 0, spray: 0, wake: 0,
    boat: 0, you: 0, pal: 1, mood: 0, fx: qx, fy: qy, fz: qz, fs: 3000,
  });
  st(toLike, toNext - toLike, { run: p1, alt: altL(toNext) }, "none");
  path([
    [toLike, onPal(toLike, PALV)],
    [t.ami, onPal(t.ami, { ...PALV, az: 185, el: 2.5 })],
    [toNext, onPal(toNext, { ...PALV, az: 183, el: 3, d: PALV.d * 0.93 })],
  ]);
  chip("chip-ami-f", C.pal, -330, -70, t.ami - 0.05, toNext - 0.2);
  likeCall(tl, { from: t.like, to: t.likeEnd + 0.12, count: 5, label: (n) => `${n} personnes` });
  punch(t.filmer, 0.05);

  /* ═════════ PROCHAIN DOSSIER · « Abonne-toi : prochain dossier, ta machine à laver, et environ vingt-cinq kilos de
               béton qui la gardent au sol. » — the 057 on the bench, last ═════════ */
  cut(toNext, SET.NEXT, NEXT0, { ...NEXTED, drum: 0, ...L_NEXT });
  // the drum starts on « machine » and gathers speed into the loop — ≤ 0.8 turn/s at the end: its holes and lifters,
  // close up, must not strobe (the race to 3.4 turns was the film's most jerky motion, 88.6–89.07)
  st(t.machine - 0.1, t.toloop - t.machine + 0.1, { drum: 1.65 }, "power1.in");
  path([
    [toNext, NEXT0],
    [t.machine, { az: -22, el: 11, d: 500 }],
    [t.beton, { az: -14, el: 8, d: 470 }],
    [t.aboEnd + 0.1, { az: -9, el: 5, d: 420, shift: -150 }],
    [t.toloop, { ...VIEW.drum, d: 340 }], // (a gentle push, not to d 150: the lip ≈ 57 % of the width, as the disc at F0)
  ]);
  nextFile(tl, { showAt: t.prochain - 0.15, factAt: t.environ - 0.05, hideAt: t.toloop - 0.38, railFrom: t.abo + 0.1, railTo: t.aboEnd + 0.15 });
  chip("chip-tambour-f", C.drum, 120, -40, t.machine - 0.05, t.toloop - 0.45);
  chip("chip-beton-f", C.blocks, -230, -30, t.beton - 0.05, t.toloop - 0.45);
  punch(t.sol, 0.05, { up: 0.08, hold: 0.12, down: 0.4 });

  /* ═════════ BOUCLE · « Et pendant qu'elle essore… » — a cut on the circle, then the lens opens on the first frame ═════════ */
  const tEnd = D.tEnd;
  const span = tEnd - t.toloop;
  // run, alt and pitch fly in at act 1's own rates, to reach FIRST on the last frame: frame 0 goes on at the same speed
  const altV = (FIRST.alt - HANDOFF.alt) / t.touch, pitchV = (HANDOFF.pitch - FIRST.pitch) / t.touch;
  const runAtL = (time) => FIRST.run - V * (tEnd - time);
  const altAtL = (time) => FIRST.alt + altV * (tEnd - time);
  const pitchAtL = (time) => FIRST.pitch - pitchV * (tEnd - time);
  const F0 = 1.9, F1 = POSE0.fov, zoomEnd = tEnd - 0.3; // (F0 1.9: the disc ≈ 57 % of the width, as the drum's lip)
  const keyAt = (time, u) => {
    const run = runAtL(time), alt = altAtL(time);
    const fov = F0 * (F1 / F0) ** u;
    const s = (fov - F0) / (F1 - F0); // the aim stays on the disc while the lens is long, and comes to POSE0's as it opens
    const eye = mapToWorld(...EYE, run, 0, alt);
    const a = propAt(pitchAtL(time));
    const b = mapToWorld(MAPVIEW.prow.tx, MAPVIEW.prow.ty, MAPVIEW.prow.tz, run, 0, alt);
    const tgt = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
    return { roll: 0, side: 0, drift: 0, dof: 0, fov, shift: VIEW.drum.shift * (1 - u), ...aimAt(eye, tgt) };
  };
  const keys = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => {
    const time = t.toloop + u * (zoomEnd - t.toloop);
    return [time, keyAt(time, u)];
  });
  keys.push([tEnd, { ...POSE0 }]);
  cut(t.toloop, SET.SEA, keys[0][1], {
    ...STAGED, ...FIRST, run: runAtL(t.toloop), alt: altAtL(t.toloop), pitch: pitchAtL(t.toloop),
  });
  st(t.toloop, span, { run: FIRST.run, alt: FIRST.alt, pitch: FIRST.pitch }, "none");
  path(keys, { from: "go", to: "go" });
  D.loop({ at: t.toloop, rewindAt: tEnd });
}
