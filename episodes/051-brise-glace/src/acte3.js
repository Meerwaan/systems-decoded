// 03 · RÉPONSE — `tozero` (49.99) → `toverdict` (67.29). The climax, in cuts: one shot per breath of the voice.
// Stuck: the pack piles into ridges along both flanks, grips the hull, the icebreaker stops. Then the Oden (a Swedish
// icebreaker, not the Xuelong: chip-oden names it): its heeling tanks, the water changing side in fifteen seconds
// (the header counts it), the hull rolls, the ice lets go of the plating; it backs off, comes again with its run, the
// stem lays its weight on the ridge ahead, the ice bends… and breaks — seen whole, no cut on it (a jolt), `mood` 0
// on « casse » and not before.
//
// The mechanism follows the VOICE: every number moves on its word, not on a kinematics nobody can check.
// The ship never moves in the world, the ice slides (`run`). `crack` / `tumble` / `bend` go back to 0 on a cut only.
//
// Where the camera stands, and why:
//   · high over the stopped ship, lower and closer than VIEW.high: the ridges rising along both flanks read as two
//     pale walls on the compact pack (« Elle s'empile en crêtes »);
//   · low from astern-port, at the ice's level: both ridges on either side of the hull, the grip line, the propellers'
//     boil astern (« Des deux bords. Elle serre la coque. Et le brise-glace… s'arrête. ») — one frame for three breaths;
//   · the transverse cutaway, wider than VIEW.section (d ≥ 12 000, or the ridges are out of frame): the two tanks,
//     the water crossing, the roll, the black water opening along the flanks;
//   · the bow in profile with the ridge ahead in frame (glace.js « éperonnage large »), the sea see-through at the
//     bow: the back-off, the run, the weight, the bend, the break — one shot, the camera closing on the stem.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, STAGED } from "./world.js";
import { APART } from "./plan.js";

/* ── the poses (found with `look`) ── */
const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };
// high over the ship, the pack compact: lower than VIEW.high (d 32 000, el 34) so the ridges have body
const HIGH0 = { ...P, tx: 0, ty: 0, tz: -400, d: 44000, az: -34, el: 52, fov: 34, shift: 110 };
const HIGH1 = { ...HIGH0, d: 40000, az: -44, el: 49 };
// low from astern-port: the two ridges either side of the hull, the boil astern
// (retouche : el 8 → 12, l'horizon et l'iceberg de l'habillage remontent hors de l'en-tête, le regard passe au-dessus des crêtes)
const AFT0 = { ...P, tx: 0, ty: 300, tz: -1500, d: 27000, az: -10, el: 12, fov: 30, shift: 120 };
const AFT1 = { ...AFT0, d: 23500, az: -24, el: 13 };
// the cutaway, wide: the section, its tanks, the ridges at both flanks
const SEC0 = { ...P, tx: 0, ty: 0, tz: 0, d: 17000, az: -24, el: 13, fov: 30, shift: 100 };
const SEC1 = { ...SEC0, d: 15500, az: -32, el: 14 };
// the bow in profile, the ridge ahead in frame; the camera closes on the stem as it lays its weight
// (retouche : plus loin, visée plus haute, de trois quarts avant : toute l'étrave sous l'en-tête, la crête et sa cassure devant)
const RAM0 = { ...P, tx: 0, ty: 1000, tz: -5600, d: 20000, az: -106, el: 13, fov: 30, shift: 100 };
const RAM1 = { ...RAM0, ty: 800, tz: -5900, d: 16000, az: -110, el: 14 };

/* ── the state ── */
// the ice as this act finds it, whatever came before: the pack compact, the channel closed, no trapped ship (this is
// an icebreaker in general), nothing of the bow ice broken
const HERE = {
  ...STAGED, apart: APART.hook, run: 0, close: 1, wake: 0, shok: 0, crowd: 0, line: 0, wind: 0, heli: 0,
  ridge: 0, crest: 0, grip: 0, bend: 0, crack: 0, crush: 0, tumble: 0, straight: 0, push: 0, section: 0,
  tanks: 0, pump: 0, heel: 0, bowWater: 0, prop: 0.6, days: 0, mood: 1,
};
// the light: what it stands around, and how wide
const L_SHIP = { fx: 0, fy: 300, fz: -600, fs: 15000 };
const L_SEC = { fx: 0, fy: 0, fz: 0, fs: 9000 };
const L_BOW = { fx: 0, fy: 100, fz: -6000, fs: 9000 };

const span = (from, to) => Math.max(0.05, to - from);

export default function acte3({ D }) {
  const { tl, st, shot, cut, jolt, punch, chip } = D;
  const t = D.times({
    zero: "zero", tozero: "tozero", cretes: "cretes", bords: "bords", serre: "serre2", brise: "zero:brise",
    arrete: "arrete", reponse: "reponse", oden: "oden", rollFrom: "rollFrom", rollTo: "rollTo", roule: "roule",
    libere: "libere", recule: "recule", elan: "elan", proue: "proue", pese: "reponse:pèse", plie: "plie2",
    trigger: "trigger", toverdict: "toverdict",
  });
  setAct(tl, 3, t.zero);

  /* « Elle s'empile en crêtes. » — high over the ship: the ridges rise along both flanks on « crêtes » */
  cut(t.tozero, SET.ICE, HIGH0, { ...HERE, ...L_SHIP, run: 4 });
  shot(t.tozero, span(t.tozero, t.bords), HIGH1, "sine.inOut");
  st(t.tozero, span(t.tozero, t.bords), { run: 6 }, "none"); // still creeping on
  st(t.cretes - 0.45, 0.9, { ridge: 1 }, "sine.inOut");

  /* « Des deux bords. Elle serre la coque. Et le brise-glace… s'arrête. » — low from astern, one frame, three breaths */
  const aft = t.bords - 0.12;
  cut(aft, SET.ICE, AFT0, { ...HERE, ...L_SHIP, ridge: 1, run: 6 });
  shot(aft, span(aft, t.reponse - 0.12), AFT1, "sine.inOut");
  st(aft, span(aft, t.arrete), { run: 8 }, "power1.out"); // the run dies…
  st(t.serre - 0.05, 0.5, { grip: 1 }, "power2.out"); // the ice presses the plating: the signal contact line
  punch(t.serre, 0.06);
  st(t.brise - 0.1, 0.6, { prop: 1 }, "sine.out"); // the propellers still churn: the boil astern grows
  jolt(t.arrete, 0.18, 0.45); // …and stops

  /* « Alors, les citernes de l'Oden. L'eau change de bord : quinze secondes. Il roule. La coque se libère. » */
  const sec = t.reponse - 0.12;
  cut(sec, SET.ICE, SEC0, { ...HERE, ...L_SEC, ridge: 1, grip: 1, section: 1, tanks: -1, prop: 0, run: 8 });
  shot(sec, span(sec, t.recule - 0.1), SEC1, "sine.inOut");
  st(t.oden - 0.1, 0.5, { litTanks: 1 }, "sine.out");
  chip("chip-oden", null, 96, 470, t.oden, t.recule - 0.35);
  st(t.rollFrom, span(t.rollFrom, t.rollTo), { tanks: 1 }, "sine.inOut"); // the water crosses: fifteen seconds
  st(t.rollFrom - 0.05, 0.25, { pump: 1 }, "sine.out");
  st(t.rollTo, 0.4, { pump: 0 }, "sine.in");
  st(t.roule - 0.05, 0.9, { heel: 6 }, "sine.inOut"); // the whole hull rolls
  punch(t.roule + 0.05, 0.06);
  st(t.libere - 0.05, 0.7, { grip: 0 }, "sine.out"); // a hand of black water opens along the flanks

  /* « Il recule… repart à l'élan. La proue pèse. La glace plie… et casse. » — the bow in profile, one shot */
  const ram = t.recule - 0.1;
  cut(ram, SET.ICE, RAM0, { ...HERE, ...L_BOW, ridge: 0, crest: 1, bowWater: 0, prop: 1, run: 0 });
  shot(ram, span(ram, t.toverdict), RAM1, "sine.inOut");
  st(t.recule, span(t.recule, t.elan + 0.15), { run: -16 }, "sine.inOut"); // backs off: the ridge draws away
  st(t.elan + 0.15, span(t.elan + 0.15, t.pese), { run: 0 }, "power2.in"); // and comes again, gathering speed
  st(t.pese - 0.1, 0.4, { push: 1 }, "power2.out"); // the weight, down
  st(t.pese, span(t.pese, t.plie + 0.3), { bend: 1 }, "sine.inOut"); // the ice bends under it…
  st(t.trigger, 0.7, { crack: 1 }, "power2.out"); // …and breaks: the ridge split in a V, blocks thrown both ways
  st(t.trigger, 0.25, { mood: 0 }, "power2.out"); // the system has won: veille, here and not before
  st(t.trigger + 0.2, span(t.trigger + 0.2, t.toverdict), { run: 3, push: 0.4 }, "sine.out"); // it goes on, through
  jolt(t.trigger, 0.45, 0.5);
}
