// 02 · AUTOPSIE — « Alors… on l'ouvre. » and the exploded tag: from `tobench` to `toprincipe` (docs/065-actes.md → acte2.js).
//
// Act 1 leaves the tag under the box, in the bag. On `tobench` (just before « Alors… ») the picture cuts to the bench:
// the same tag, alone on its pool of light, three-quarter, nothing moving. On « on » it comes apart (the coque lifts,
// the lamelle rises out of its cavity, the bias strip stays) and the camera pulls back with it. From there ONE move,
// never stopping (D.path, a key per idea, 6–15° of angle each): down onto the coque as it is named, under it to the dark
// bias strip whose field lines light on « bande », up the side to the lamelle lying free in the outline of its cavity
// (it trembles, vib 0.08: the header stays « muette »), and onto THE CORE on « cœur » — the rest ghosts, the lamelle
// glows, the lens closes (the one punch of the act). Act 2b cuts from there, on the lamelle closer still.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, BENCHED, LIFT, TAG } from "./world.js";

// the keys of the move (all on the bench: the tag lies on the origin, coque up; exploded: bias 0, lamelle 1.5, coque 3.0)
// the camera leads the opening: it is already rising when the coque lifts, so the coque never climbs into the header
const RISE = { tx: 0.1, ty: 1.1, tz: 0, d: 15.5, az: -67, el: 28 };
const OPENED = { ...VIEW.exploded, az: -72, el: 24 }; // the three layers apart (az kept off −30…−50: the key light glares on the lamelle there)
const COQUE = { tx: -0.2, ty: LIFT.coque + TAG.h, tz: 0, d: 14.5, az: -60, el: 38 }; // the coque, top layer, from above
const BANDE = { tx: 0.1, ty: 0.3, tz: 0, d: 12.5, az: -76, el: 11, shift: 70 }; // low, under the lamelle: the dark strip, its arcs
const CAVITE = { tx: 0, ty: LIFT.strip, tz: 0, d: 12, az: -66, el: 22, shift: 140 }; // the lamelle in the outline of its cavity
const CORE_END = { ...VIEW.core, d: 11.5, az: -68, el: 27 }; // still closing in when 2b cuts

export default function acte2({ D, world }) {
  const { tl, st } = D;
  const A = world.hero.A;
  const t = D.times({
    tobench: "tobench", explode: "explode", eclate: "eclate", coque: "coque", bande: "bande", reglage: "reglage",
    cote: "eclate:côté", libre: "eclate:libre", cavite: "cavite", coeur: "coeur", lamelle: "lamelle", toprincipe: "toprincipe",
  });
  setAct(tl, 2, t.tobench);

  /* ───── « Alors… » — the bench, the tag alone and whole, still ───── */
  D.cut(t.tobench, SET.BENCH, VIEW.benchTag, { ...BENCHED });

  /* ───── « …on l'ouvre. » — it comes apart on « on », the camera pulls back with it ───── */
  st(t.explode, 1.6, { explode: 1 }, "power1.inOut");
  const opened = t.explode + 1.6;

  /* ───── one move through the parts the voice names ───── */
  D.path(
    [
      [t.explode, VIEW.benchTag],
      [t.explode + 0.7, RISE],
      [opened, OPENED],
      [t.coque + 0.1, COQUE],
      [t.bande + 0.35, BANDE],
      [t.cavite, CAVITE],
      [t.coeur + 0.3, { ...VIEW.core, az: -62 }],
      [t.toprincipe, CORE_END],
    ],
    { from: "go", to: "go" },
  );

  // « sous une coque de plastique » : the coque lights, its label
  st(t.coque - 0.15, 0.35, { litShell: 1 }, "sine.out");
  D.chip("chip-coque", A.coque, -470, -470, t.coque, t.bande - 0.2);
  // « une bande aimantée, le réglage » : the coque goes out, the strip lights, its field lines draw
  st(t.bande - 0.1, 0.4, { litShell: 0, litBias: 1 }, "sine.inOut");
  D.chip("chip-reglage", A.bias, -600, -190, t.reglage - 0.1, t.cavite - 0.3);
  // « Et juste à côté, libre dans sa cavité… » : the strip goes back down, the lamelle trembles free (vib < 0.1)
  st(t.cote, 0.6, { litBias: 0 }, "sine.inOut");
  st(t.libre - 0.1, 0.5, { vib: 0.08 }, "sine.out");
  // « …le cœur : une lamelle de métal. » : the rest ghosts, the lamelle glows; the one punch of the act
  st(t.coeur - 0.05, 0.5, { core: 1, litStrip: 1 }, "sine.out");
  D.punch(t.coeur, 0.06);
  D.chip("chip-coeur", A.strip, -150, -250, t.lamelle - 0.1, t.toprincipe - 0.15);
}
