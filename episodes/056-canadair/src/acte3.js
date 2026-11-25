// 03 · RÉPONSE — « Zéro. Plein. » → « …sur le feu. » (tozero → toverdict). The climax, in cuts: one shot per breath,
// each cut laid a few frames before its words, each pose complete; a cut to a new place sets the whole state (the
// doors and the drop keep the hill as « La colline » left it: only the camera jumps).
//
//   « Zéro. Plein. »                          the tanks under the floor, from above-left: brim-full, the clock at 0,0 s
//   « Si les écopes restent sorties, l'eau entre encore. »   the hull's left side over the glass sea: the scoops still
//       out, still drinking — their mouths and ducts turn signal as the tanks brim over (the header turns with them)
//   « Et l'avion devient trop lourd. »        the whole plane from ahead, the burning hill behind it: it settles deeper
//       and the right wing goes down to the sea (its float bites) — punch on « lourd »
//   « Elles remontent. Seules. »              back on the scoops, in profile: they slide up into the belly by themselves
//   « Il quitte la mer. »                     from ahead on the fire's glow, as for « lourd »: the hull rises off the lit sea
//   « La colline. »                           over the hill (over 1), in profile, far: the slope, the front, the plane heading for it
//   « Quatre trappes se déverrouillent… et c'est le poids de l'eau qui les ouvre. »   under the belly, looking up at
//       the four doors — four ticks, then, on « ouvre », the doors swing open in the shot (no cut on it), the dampers
//       stretch, the first water leaves, the camera takes the knock
//   « Environ six tonnes, sur le feu. »       wide, from the left and above: the curtain falls on the front and lands
//       (douse), the flames there die under the steam — mood back to veille on « feu »
// Run: on the sea the story's pace goes on past 410 m (the clock holds 0,0 s); over the hill −160 → 40 m.
// Your boat is 200 m behind the plane from « Zéro » on: never ahead of it; at the take-off nothing is under the plane.
import * as THREE from "three";
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, STAGED, OVERHILL, MPS, WATER, TANKS, DOORS } from "./world.js";

const TZ = (TANKS.z0 + TANKS.z1) / 2;
// a damper of the left aft door, half-way along, the door open (canadair.js: from the keel beam to the door's face)
const DAMPER = new THREE.Vector3(-46, -8, DOORS.list[1][1]);

/* ── the poses (scene frame: the plane at the origin, nose −z, right wing +x) ── */
const P = { fov: 30, side: 0, roll: 0, drift: 0, dof: 0 };
// « Zéro. Plein. » : the tanks from above-left (the floor stepped aside), turning slowly round them
const TANKS0 = { ...P, ...VIEW.tanksSea, tz: TZ, dof: 6 };
const TANKS1 = { az: -60, el: 40, d: 1360 };
// « Si les écopes restent sorties » : the scoops over the glass sea, from the left · « l'eau entre encore » : pulling
// back and up to the tanks that brim over (the camera stays over the wing: under it the glass is a white slab)
// (low, el ≈ 9, and the frame shifted down: the hull's lit flank above the scoops stays out of the frame — it burned white)
const SCOOP0 = { ...P, tx: -42, ty: -10, tz: 46, d: 750, az: -100, el: 9, shift: 190, dof: 6 };
// no pull-back to the tanks any more (every wider pose brought the lit flank back): the camera stays on the scoops and
// turns slowly round them; « l'eau entre encore » is their mouths and ducts turning signal (`brim`) with the header
const SCOOP1 = { az: -103, el: 9.5, d: 720 };
const SCOOP2 = { az: -107, el: 10, d: 700, shift: 200 };
// « Et l'avion devient trop lourd » : the whole plane from ahead-left, low, the hill burning behind it
// (head-on: the wings across the frame, so that their tilt reads; the hill's glow on the sea under it)
const HEAVY0 = { ...P, tx: 0, ty: 250, tz: 0, d: 11500, az: 178, el: 2, fov: 26, shift: 120 };
const HEAVY1 = { az: 173, el: 3, d: 10600 };
// « Elles remontent. Seules. » : the left scoop in profile, close, over the glass sea
const UP0 = { ...P, tx: -42, ty: -10, tz: 46, d: 820, az: -104, el: 9, shift: 190, dof: 6 }; // low: the lit flank out of the frame
const UP1 = { az: -97, el: 10, d: 760 };
// « Il quitte la mer » : back to « trop lourd »'s frame, from ahead, low, on the fire's glow on the sea: the hull and its
// falling spray rise off the lit water (from the side the sea stayed black); the camera follows the climb a little
const OFF0 = { ...P, tx: 0, ty: 250, tz: 0, d: 10000, az: 176, el: 2, fov: 26, shift: 120 };
const OFF1 = { ty: 450, az: 172, el: 2.5, d: 9600 };
// « La colline » (over 1): in profile from the left, far and low — the slope and its grid against the sky, the front
// on the flank, the plane small and high heading for it (from behind and high it read as a field of flames); the same
// side as dropWide
const HILL0 = { ...P, tx: 0, ty: -6000, tz: -7000, d: 76000, az: -90, el: 3, fov: 30, shift: 0 };
const HILL1 = { az: -87, el: 3.5, d: 72000 };
// « Quatre trappes… » : under the belly, looking up at the doors (doorsUnder), turning slowly round them
const DOORS0 = { ...P, ...VIEW.doorsUnder };
const DOORS1 = { az: -66, el: -41, d: 1420 };
const DOORS2 = { az: -72, el: -40, d: 1480 };
// « Environ six tonnes, sur le feu » : wide from the left and above — the plane, the curtain, the front under it
const DROP0 = { ...P, ...VIEW.dropWide };
const DROP1 = { az: -82, el: 24, d: 12200 };

/* ── the light: what it stands around, and how wide ── */
const L_TANKS = { fx: 0, fy: 70, fz: TZ, fs: 900 };
const L_HULL = { fx: 0, fy: 30, fz: -40, fs: 1600 };
const L_PLANE = { fx: 0, fy: 250, fz: 0, fs: 3000 };
const L_HILL = { fx: 0, fy: -3000, fz: -12000, fs: 40000 };
const L_DOORS = { fx: 0, fy: 0, fz: -157, fs: 900 };
const L_DROP = { fx: 0, fy: -1800, fz: -1000, fs: 9000 };

/** A length of time between two cues, whatever the voice does to them. */
const span = (from, to) => Math.max(0.05, to - from);

export default function acte3({ D, world }) {
  const { tl, st, now, cut, chip } = D;
  const A = world.plane.A;
  const t = D.times({
    tozero: "tozero", plein: "plein", si: "zero:Si", sorties: "sorties", leau: "zero:l'eau", encore: "encore",
    avion: "zero:l'avion", trop: "zero:trop", lourd: "lourd",
    elles: "reponse:Elles", remontent: "remontent", seules: "seules", quitte: "quitte", colline: "colline",
    quatre: "reponse:Quatre", trappes: "trappes", deverrouillent: "deverrouillent", poids: "poids", trigger: "trigger",
    leau2: "reponse:l'eau", environ: "reponse:Environ", tonnes: "tonnes2", sur: "reponse:sur", feu: "feu", toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);

  // the cuts, each in the breath before its words
  const cHull = t.si - 0.1; //            « Si les écopes… »
  const cHeavy = t.avion - 0.14; //       « Et l'avion… » (52.64 is « Et »: the cut sits before it)
  const cUp = t.elles - 0.12; //          « Elles remontent »
  const cOff = t.quitte - 0.26; //        « Il quitte la mer »
  const cHill = t.colline - 0.24; //      « La colline »
  const cDoors = t.quatre - 0.12; //      « Quatre trappes »
  const cDrop = t.environ - 0.1; //       « Environ six tonnes »
  const RUN_SEA = WATER.run + MPS * (cHill - t.tozero); // the story's pace goes on past 410 m on the sea

  /* ───────────── « Zéro. Plein. » ───────────── */
  cut(t.tozero, SET.SEA, TANKS0, {
    ...STAGED, run: WATER.run, water: 1, alt: -0.55, shell: 0.6, seethru: 0, floatL: 1, litTanks: 0.7, ...L_TANKS,
  });
  st(t.tozero, span(t.tozero, cHill), { run: RUN_SEA }, "none"); // the sea keeps rushing under it to the take-off
  D.path([[t.tozero, TANKS0], [cHull - 0.02, TANKS1]], { from: "go", to: "go" });
  st(t.plein, 0.25, { litTanks: 1 }, "sine.out"); // « Plein » : both tanks glow, brim-full
  chip("chip-plein-c", A.tanks, -300, 120, t.plein, cHull - 0.12);

  /* ───────────── « Si les écopes restent sorties, l'eau entre encore. » ───────────── */
  cut(cHull, SET.SEA, SCOOP0, {
    ...STAGED, alt: -0.55, water: 1, shell: 0.6, seethru: 1, floatL: 1, litScoops: 1, litTanks: 0.6, ...L_HULL,
  });
  D.path([[cHull, SCOOP0], [t.sorties + 0.3, SCOOP1], [cHeavy - 0.02, SCOOP2]], { from: "go", to: "go" });
  chip("chip-sorties-c", A.scoops, -330, 110, t.sorties, t.leau + 0.05);
  st(t.leau, 0.6, { brim: 1 }, "sine.inOut"); // « l'eau entre encore » : the water climbs on over the line — signal

  /* ───────────── « Et l'avion devient trop lourd. » ───────────── */
  cut(cHeavy, SET.SEA, HEAVY0, {
    ...STAGED, alt: -0.55, water: 1, brim: 1, shell: 1, floatL: 1, floatR: 0, ...L_PLANE,
  });
  D.path([[cHeavy, HEAVY0], [cUp - 0.02, HEAVY1]], { from: "go", to: "go" });
  st(t.avion, span(t.avion, t.lourd + 0.3), { alt: -0.7 }, "sine.inOut"); // it settles deeper
  st(t.avion + 0.1, span(t.avion + 0.1, t.lourd + 0.2), { bank: 2 }, "sine.inOut"); // the right wing goes down to the sea
  now(t.avion + 0.1, { floatL: 0, floatR: 1 }); // the right float bites (its spray follows its contact)
  chip("chip-lourd-c", null, 96, 470, t.trop, cUp - 0.12);
  D.punch(t.lourd, 0.06, { hold: 0.12, down: 0.45 }); // let go before the cut of « Elles »

  /* ───────────── « Elles remontent. Seules. » ───────────── */
  cut(cUp, SET.SEA, UP0, {
    ...STAGED, alt: -0.7, bank: 2, water: 1, brim: 1, shell: 0.6, seethru: 1, floatR: 1, litScoops: 1, ...L_HULL,
  });
  D.path([[cUp, UP0], [cOff - 0.02, UP1]], { from: "go", to: "go" });
  st(t.remontent, 0.7, { scoops: 0, intake: 0 }, "sine.inOut"); // they slide back into the belly, by themselves
  st(t.remontent, 0.35, { brim: 0 }, "sine.out"); //                   the header back to veille
  st(t.remontent, span(t.remontent, cOff), { bank: 0.6, alt: -0.6 }, "sine.inOut");
  chip("chip-remontent-c", A.scoops, -330, 110, t.seules, cOff - 0.12);

  /* ───────────── « Il quitte la mer. » ───────────── */
  cut(cOff, SET.SEA, OFF0, {
    ...STAGED, alt: -0.6, bank: 0.6, scoops: 0, intake: 0, water: 1, shell: 1, floatR: 0.6, ...L_PLANE,
  });
  D.path([[cOff, OFF0], [cHill - 0.02, OFF1]], { from: "go", to: "go" });
  st(t.quitte - 0.1, span(t.quitte - 0.1, cHill), { alt: 7, pitch: 8 }, "sine.in"); // the hull leaves the water
  st(t.quitte - 0.1, 0.4, { bank: 0, floatR: 0 }, "sine.inOut");
  st(t.quitte + 0.05, 0.4, { spray: 0 }, "sine.inOut"); // the sheets fall back as the step leaves the sea

  /* ───────────── « La colline. » ───────────── */
  cut(cHill, SET.SEA, HILL0, { ...OVERHILL, ...L_HILL });
  st(cHill, span(cHill, t.toverdict), { run: 40 }, "none"); // the drop point comes under it
  D.path([[cHill, HILL0], [cDoors - 0.02, HILL1]], { from: "go", to: "go" });
  chip("chip-colline-c", null, 96, 470, t.colline, cDoors - 0.12);

  /* ───────────── « Quatre trappes se déverrouillent… et c'est le poids de l'eau qui les ouvre. » ───────────── */
  cut(cDoors, SET.SEA, DOORS0, { litDoors: 0, ...L_DOORS }); // same state, same run: only the camera jumps
  D.path([[cDoors, DOORS0], [t.poids, DOORS1], [cDrop - 0.02, DOORS2]], { from: "go", to: "go" });
  st(t.quatre, 0.3, { litDoors: 0.7 }, "sine.out");
  chip("chip-trappes-c", A.doors, -300, 140, t.quatre + 0.05, t.poids - 0.1);
  st(t.deverrouillent, 0.75, { unlatch: 1 }, "none"); // four ticks, one latch after the other — the doors stay shut
  chip("chip-poids-c", null, 96, 470, t.poids, cDrop - 0.12);
  // on « ouvre »: the water's weight swings them open, in the shot (no cut on it); the camera takes the knock
  st(t.trigger, 0.5, { doors: 1 }, "power2.out");
  st(t.trigger, 0.4, { litDoors: 0.3 }, "sine.out");
  st(t.trigger, span(t.trigger, t.tonnes + 0.08), { release: 0.55 }, "power2.in"); // the water falls faster and faster
  st(t.trigger, 0.5, { water: 0.6 }, "power2.out");
  D.jolt(t.trigger + 0.04, 0.9, 0.4); // settled before the cut
  chip("chip-amortisseur-c", DAMPER, -300, 60, t.leau2, cDrop - 0.12); // named from « l'eau », stretching on « ouvre »: ≈ 0,85 s

  /* ───────────── « Environ six tonnes, sur le feu. » ───────────── */
  cut(cDrop, SET.SEA, DROP0, { ...L_DROP });
  D.path([[cDrop, DROP0], [t.toverdict - 0.02, DROP1]], { from: "go", to: "go" });
  st(cDrop, span(cDrop, t.toverdict - 0.1), { water: 0 }, "sine.inOut");
  const land = t.tonnes + 0.08; // the curtain reaches the ground (release 0.55): the water lands on the front
  st(land, span(land, t.toverdict - 0.1), { release: 1 }, "sine.inOut");
  st(land, 0.3, { douse: 0.3 }, "power2.out"); //                  the burst
  st(land + 0.3, span(land + 0.3, t.toverdict - 0.05), { douse: 1 }, "sine.inOut"); // the steam, the flames there die
  chip("chip-feu-c", null, 96, 470, t.sur, t.toverdict - 0.12);
  D.punch(t.feu, 0.05, { hold: 0.12, down: 0.4 });
  st(t.feu, 0.3, { mood: 0 }, "sine.inOut"); // the system has won: veille, frankly
}
