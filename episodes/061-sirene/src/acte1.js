// 01 · MENACE — accroche, promesse, scene: from the first frame to « Alors… » (0 → tobench). Two cuts, both on the
// same frame (dawn → noon → dawn: the « même son » is shown as the same picture at another hour).
//
//   0 → avance     POSE0: the head from below at the mast's foot, the rotor a blur, the fronts leaving, the pigeons
//                  bursting off the parapet, the plume behind; the title card holds the top slot (until 4.04). The
//                  camera already pulls back: on « brûle » the plume's red foot comes out, on « avance » it is
//                  VIEW.hookWide and the plume runs to the frame's edge (plume 0.75 → 1).
//   meme (cut)     the same frame on a Wednesday at noon: clear sky, no plume, people in the street, the same fronts.
//   Quand (cut)    back to dawn, the same frame. On « tait » the siren stops: the rotor slows to its holes, no front.
//   panache        a crane up and back over the town: the roofs of Rouen in front, the siren's roof, the plume over it.
//   lance → k141   it comes down onto the head, level, the plume behind; the siren starts again on « lance » (the holes
//                  speed up into a blur, the fronts run across the town); « 1:41 » in the top slot, the clock runs.
//   test1 → dehors a dive into the street: you on the pavement, your head raised, the smoke coming down.
// Every move stays on the town's side of the head (the plume behind it): no swing round it, the cut to the bench
// (VIEW.mast) is reached from the same side.
//   tache → tobench back up the building's front to the mast's foot, then the head: VIEW.mast (act 2 cuts there).
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { POSE0, VIEW, HOME } from "./world.js";

const [HX, HY, HZ] = HOME;
const HW = VIEW.hookWide;
// the hook pulling back: on « brûle » the plume's foot comes out under the head
const BURN = { ...POSE0, d: 410, az: -29, el: -20, fov: 46, shift: -160, side: 40 };
// past hookWide, the same move carried on slowly across the two cuts (dawn → noon → dawn)
const HW1 = { ...HW, d: 570, az: -33, el: -15 };
const HW2 = { ...HW, d: 620, az: -36, el: -14 };
const HW3 = { ...HW, d: 660, az: -41, el: -12 };
// the head, level, the plume behind it, under the « 1:41 »
const HEAD1 = { tx: HX, ty: HY + 40, tz: HZ, d: 540, az: -42, el: 3, fov: 40, shift: -70, side: 0 };
const HEAD2 = { ...HEAD1, d: 480, az: -50, el: 6 };
// the dive: over the street, you in front, the street running away toward the school
const STREET = { tx: 180, ty: 90, tz: 1520, d: 1000, az: -100, el: 50, fov: 40, shift: 40, side: 0, roll: 0, drift: 0.3, dof: 0 };
const STREET2 = { ...STREET, d: 920, az: -96 };
// « Le panache passe sur Rouen »: low, from the town's side, the head in the band, the plume over it (retouche 01/12)
const PAN = { tx: HX, ty: HY, tz: HZ, d: 650, az: -26, el: -14, fov: 46, shift: 0, side: 0, dof: 0 }; // aimed at the head: ty HY + 200 / shift −40 left it at y ≈ 1 560
const PAN2 = { ...PAN, d: 600, az: -30, el: -12 };
// « Ta sirène lance »: the head, level, a little wider than HEAD1
const HEAD0 = { ...HEAD1, d: 600, az: -38, el: 2 };
// before « Alors… »: a little wider and lower than VIEW.mast, pushed into it (the head never rises into the header)
const MAST0 = { ...VIEW.mast, d: 440, el: 6, shift: -60 };

export default function acte1({ D, world }) {
  const { tl, st, path, cut, punch } = D;
  const t = D.times({
    hurle: "hurle", usine: "usine", choc: "choc", avance: "avance", meme: "meme", quand: "promesse:Quand",
    tait: "tait", quoi: "quoi", panache: "panache", rouen: "rouen", lance: "lance", k141: "k141", test1: "test1",
    dehors: "dehors", tache: "tache", compter: "compter", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ── the hook: one pull-back from the first frame, the pigeons and the fronts moving it ── */
  const tNoon = t.meme - 0.1;
  const tDawn = t.quand - 0.1;
  path([[0, POSE0], [t.choc, BURN], [t.avance + 0.3, HW], [tNoon, HW1]], { from: "go", to: "go" });
  st(0, 1.2, { pigeons: 0.9 }, "power1.out");
  st(1.2, 1.8, { pigeons: 1 }, "sine.out");
  st(t.hurle - 0.1, 0.8, { range: 0.6 }, "power2.out");
  st(t.usine, 2.4, { plume: 1 }, "sine.inOut");
  punch(t.choc, 0.06);

  /* ── « le même son que le test du mercredi »: the same frame at noon ── */
  cut(tNoon, null, HW1, { day: 1, plume: 0, crowd: 1, murk: 0 });
  path([[tNoon, HW1], [tDawn, HW2]], { from: "go", to: "go" });

  /* ── « Quand elle se tait… tu fais quoi ? »: back to dawn, and the siren stops ── */
  cut(tDawn, null, HW2, { day: 0, plume: 1, crowd: 0 });
  st(t.tait, 0.9, { spin: 0.2 }, "power2.out");
  st(t.tait, 1.4, { turns: 1.5 }, "power2.out");
  st(t.tait + 0.1, 0.5, { waves: 0 }, "power2.out");

  /* ── the scene: four shots, each a cut a few frames before its sentence, then a slow push (retouche 01/12:
     the one long move swung 1 000+ cm between poses: jerky at 10.0, 11.6, 14.9, 17.9, 19.5, a grey blur mid-dive) ── */
  const tPan = t.panache - 0.2; //   before « Le panache »
  const tHead = t.lance - 0.62; //   before « Ta sirène lance »
  const tStreet = t.dehors - 0.5; // before « tu restes dehors » (the « 1:41 » is out at test1 − 0.35)
  const tMast = t.tobench - 1.55; // before « Alors… »
  path([[tDawn, HW2], [tPan, HW3]], { from: "go", to: "go" });
  cut(tPan, null, PAN);
  path([[tPan, PAN], [tHead, PAN2]], { from: "go", to: "go" });
  cut(tHead, null, HEAD0);
  path([[tHead, HEAD0], [t.k141 - 0.1, HEAD1], [tStreet, HEAD2]], { from: "go", to: "go" });
  cut(tStreet, null, STREET);
  path([[tStreet, STREET], [tMast, STREET2]], { from: "go", to: "go" });
  cut(tMast, null, MAST0);
  path([[tMast, MAST0], [t.tobench, VIEW.mast]], { from: "go", to: "go" });

  // « lance »: the holes speed up into a blur, the fronts come back and run across the town
  st(t.lance - 0.15, 0.6, { turns: 3 }, "power2.in");
  st(t.lance - 0.15, 0.8, { spin: 1 }, "power2.in");
  st(t.lance + 0.2, 0.5, { waves: 1 }, "power2.out");
  st(t.lance + 0.2, 1.6, { range: 1 }, "sine.out");

  // « une minute quarante et une »: the cycle, and the header's clock starts
  keyFigure(tl, { at: t.k141 - 0.12, hideAt: t.test1 - 0.35, value: 41, prefix: "1:", count: 0, unit: "", kicker: "Un cycle", tone: "signal" });
  st(t.k141, t.tobench - t.k141, { chrono: 82 }, "none");

  // « tu restes dehors »: you raise your head, the smoke comes down into the street
  st(t.test1, 0.8, { look: 1 }, "sine.inOut");
  st(t.dehors - 0.3, 1.2, { murk: 0.35 }, "sine.inOut"); // after the dive: its puffs near the lens wash the picture grey
  st(t.compter, t.tobench - t.compter - 0.1, { murk: 0.2 }, "sine.inOut");
  punch(t.dehors, 0.06);
  D.chip("chip-toi", world.ville.A.you, 0, -70, t.dehors - 0.05, t.tache + 0.3); // gone before the rise leaves you out of the frame
}
