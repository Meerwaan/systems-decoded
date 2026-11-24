// 02 · AUTOPSIE — `tobench` (22.06) → `torepos` (43.43). docs/051-actes.md, « ## acte2.js » (and 051-actes-maj.md).
//
// Act 1 leaves the solid icebreaker in the pack, from its port bow (VIEW.bow). On « on » the same ship stands on the
// bench at the same place of the picture (benchCut) and comes apart: hull up off its tanks, the belt up and open,
// the superstructure higher, the stem forward — the camera pulls back with it to the whole exploded view.
// ONE camera move from there to the end of the act (D.path: it never brakes on a pose):
//   « Une ceinture d'acier épais » the belt lights up in the exploded view; « court à sa flottaison » the ship closes on
//   it and the camera dives to the belt, home at the waterline, then slides along it.
//   « Dedans… des citernes, de chaque bord. » the hull turns to glass: the tanks inside; on « chaque bord » the water
//   crosses from the port ones to the starboard ones (act 3's gesture, shown already).
//   « Et devant… le cœur : l'étrave inclinée, qui pose son poids. » the camera runs forward to the bow; the stem lights
//   up on « cœur », its weight (the veille arrow, down) on « pose ».
//   « Pourquoi ça casse ? » the plate of the principle slides in under the stem, the camera turns to profile.
//   « …qu'on l'écrase » the « presque droite » stem pushes forward (signal): the edge crumbles, nothing gives.
//   « …pas qu'on la plie. » the inclined stem is back; « vingt degrés »; « pèse » the arrow down, the plate bends, cracks
//   in the breath, its blocks turn on edge — and the gauge: 60 % less.
// Act 2b cuts from this profile to the same stem in the ice.
import { setAct } from "@kit/overlay.js";
import { benchCut } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, LOOK } from "./world.js";

const CLOSE = { dof: LOOK.dof };
const WIDE = { dof: 0 };

// the light: what it stands around (ship frame on the bench), and how wide
const L_ALL = { fx: 0, fy: 900, fz: -1500, fs: 9000 }; //      the exploded view
const L_BELT = { fx: -1300, fy: 0, fz: -2200, fs: 4500 }; //   the belt at the port waterline
const L_TANKS = { fx: 0, fy: -350, fz: 0, fs: 5500 }; //       the four tanks inside
const L_STEM = { fx: 0, fy: 0, fz: -4800, fs: 3200 }; //       the stem, its plate

export default function acte2({ D, world, co }) {
  const { tl, st, chip, punch, path } = D;
  const A = world.ship.A;
  const t = D.times({
    ouvre: "ouvre", tobench: "tobench", explode: "explode",
    ceinture: "ceinture", flottaison: "eclate:flottaison", dedans: "eclate:Dedans", citernes: "citernes1",
    chaque: "eclate:chaque", bord: "bord1", devant: "devant", coeur: "coeur", pose: "eclate:pose", poids: "poids",
    principe: "principe", supporte: "principe:supporte", ecrase: "ecrase", plie: "plie1", vingt: "vingt",
    pese: "pese1", dessus: "principe:dessus", environ: "environ", soixante: "principe:soixante", droite: "droite",
    torepos: "torepos",
  });
  setAct(tl, 2, t.ouvre);

  /* ───────────── « …on l'ouvre. » — the same ship on the bench, at the same place; it comes apart on « on » ───────────── */
  benchCut(D, {
    at: t.tobench, set: SET.BENCH, view: VIEW.bow,
    state: { ...BENCHED, explode: 0, litBelt: 0, litTanks: 0, litStem: 0, slab: 0, bowWater: 0, tanks: -1, pump: 0, ...L_ALL, fs: 15000 },
  });
  st(t.explode, 1.5, { explode: 1 }, "sine.out");
  st(t.explode, 1.3, L_ALL, "sine.inOut");

  /* ───────────── THE CAMERA: one move, from the cut to the hand-over ───────────── */
  path([
    [t.tobench + 0.02, { ...VIEW.bow, ...WIDE }],
    // the whole exploded view: the four ensembles under the header
    // (retouche 15/11: reached later, and the dive to the belt in one stretch — the qa jerks at 23,0 and 24,9)
    [t.ceinture + 0.25, { tx: 0, ty: 1600, tz: -2200, d: 42000, az: -147, el: 20, fov: 28, shift: -60 }],
    // the ship closes on its belt and the camera goes down to it: the belt, home at the port waterline, whole, low,
    // the superstructure under the header (wider and lower than VIEW.belt)
    [t.dedans - 0.15, { tx: -1300, ty: -300, tz: -1800, d: 23000, az: -120, el: 9, shift: -150, ...CLOSE }],
    // …and along it, aft, rising
    [t.citernes - 0.1, { tz: -1300, d: 27000, az: -112, el: 20, shift: -130 }],
    // up over the glass hull: the whole ship, the four tanks against the sides (not near: the tanks view is dense)
    [t.bord + 0.2, { tx: 0, ty: -300, tz: -1000, d: 46000, az: -128, el: 36, shift: -120, ...WIDE }],
    // « Et devant… » : forward, coming down
    [t.coeur - 0.35, { tx: 0, ty: 0, tz: -3000, d: 24000, az: -100, el: 18, shift: 20 }],
    // THE STEM: the bow in near-profile, its 20° rake a silhouette on the pool
    [t.coeur + 0.9, { tz: -4600, d: 15000, az: -114, el: 10, shift: 60, ...CLOSE }],
    [t.poids + 0.2, { tz: -4700, d: 13500, az: -106, el: 9 }],
    // « Pourquoi ça casse ? » : round to the profile, the plate coming under the stem
    // (retouche 15/11: wider and higher — the whole stem and its plate, the plate read from above, under the header)
    [t.supporte, { tx: 0, ty: -400, tz: -5900, d: 21000, az: -95, el: 24, shift: -60 }],
    [t.plie, { d: 20000, az: -91, el: 23 }],
    [t.dessus, { tz: -5600, d: 14000, az: -92, el: 15, shift: -10 }],
    // the hand-over to act 2b, unchanged: the stem in profile on the bench
    [t.torepos - 0.02, { tx: 0, ty: 0, tz: -5100, d: 8400, az: -88, el: 9, shift: 30 }],
  ], { from: "go", to: "go" });

  /* ───────────── « Une ceinture d'acier épais court à sa flottaison. » ───────────── */
  st(t.ceinture - 0.05, 0.3, { litBelt: 1 }, "sine.out");
  // the ship closes on its belt — it sits home at the waterline on « flottaison »
  const home = t.ceinture + 0.45;
  st(home, t.flottaison + 0.3 - home, { explode: 0 }, "sine.inOut");
  st(home, t.flottaison + 0.3 - home, L_BELT, "sine.inOut");
  const cBelt = co.add({ title: "Ceinture de glace", x: 470, y: 480, align: "end", tone: "system", anchor: A.belt });
  cBelt.show(tl, t.ceinture + 0.05);
  cBelt.hide(tl, t.dedans - 0.25);

  /* ───────────── « Dedans… des citernes, de chaque bord. » — the hull turns to glass; the water crosses ───────────── */
  st(t.dedans - 0.25, 0.3, { litBelt: 0 }, "sine.inOut");
  st(t.dedans - 0.05, 0.4, { litTanks: 1 }, "sine.out");
  st(t.dedans, t.bord - t.dedans, L_TANKS, "sine.inOut");
  const cTanks = co.add({ title: "Citernes de gîte", x: 470, y: 480, align: "end", tone: "system", anchor: A.tankPort });
  cTanks.show(tl, t.citernes - 0.05);
  cTanks.hide(tl, t.devant - 0.2);
  st(t.chaque - 0.05, 0.12, { pump: 1 }, "sine.out");
  st(t.chaque, t.devant - t.chaque, { tanks: 1 }, "sine.inOut");
  st(t.devant - 0.1, 0.25, { pump: 0 }, "sine.inOut");

  /* ───────────── « Et devant… le cœur : l'étrave inclinée, qui pose son poids. » ───────────── */
  st(t.devant, 0.45, { litTanks: 0 }, "sine.inOut"); // the hull solid again
  st(t.devant, t.coeur + 0.5 - t.devant, L_STEM, "sine.inOut");
  st(t.coeur - 0.04, 0.3, { litStem: 1 }, "sine.out");
  punch(t.coeur, 0.06);
  chip("chip-coeur", null, 96, 470, t.coeur, t.principe - 0.2);
  st(t.pose, t.poids + 0.35 - t.pose, { push: 1 }, "power2.out");

  /* ───────────── « Pourquoi ça casse ? » — the plate of the principle under the stem ───────────── */
  st(t.principe, 0.3, { push: 0 }, "sine.inOut");
  st(t.principe + 0.1, 0.9, { slab: 1, bowWater: 1 }, "sine.inOut");
  st(t.principe + 0.6, 0.4, { litStem: 0 }, "sine.inOut");

  /* ───────────── « La glace de mer supporte qu'on l'écrase, » — the « presque droite » stem: it crushes, nothing gives ───────────── */
  st(t.supporte - 0.1, 0.45, { straight: 1 }, "sine.inOut");
  st(t.ecrase - 0.3, 0.35, { push: 1 }, "power2.out");
  st(t.ecrase, 0.75, { crush: 1 }, "power2.out");

  /* ───────────── « pas qu'on la plie. » — the inclined stem back ───────────── */
  st(t.plie - 0.12, 0.2, { push: 0 }, "sine.in");
  st(t.plie, 0.45, { straight: 0 }, "sine.inOut");
  st(t.plie + 0.1, 0.4, { crush: 0 }, "sine.inOut");
  punch(t.plie, 0.06);

  /* ───────────── « Inclinée à vingt degrés, l'étrave pèse dessus : » — the arrow down, the plate bends, cracks ───────────── */
  chip("chip-vingt", null, 96, 470, t.vingt - 0.05, t.environ - 0.3);
  st(t.pese - 0.04, 0.35, { push: 1 }, "power2.out");
  st(t.pese + 0.06, 0.95, { bend: 1 }, "sine.inOut");
  st(t.dessus + 0.3, 0.8, { crack: 1 }, "power1.out"); // in the breath before « environ »
  st(t.soixante + 0.3, t.droite - t.soixante, { tumble: 0.5 }, "sine.inOut");

  /* ───────────── « environ 60 pour cent de résistance en moins qu'une étrave presque droite. » ───────────── */
  D.panel("#gauge", t.environ, t.torepos - 0.4);
  tl.fromTo("#gauge-b", { scaleX: 2.5 }, { scaleX: 1, duration: 0.55, ease: "power2.out", immediateRender: true }, t.soixante);
  tl.fromTo("#gauge-k", { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: true }, t.soixante + 0.15);
}
