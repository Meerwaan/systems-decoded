// 02 · AUTOPSIE (1/2) — « Alors… on l'ouvre. » and the exploded view, IN the kitchen (no bench): tobench → principe.
//
// The cut lands on the kettle whole, solid, three quarters, the kitchen dimmed around it — and nothing moves through
// « Alors… on ». On « l'ouvre » it comes apart along its axis, outside in (lid, body + handle, floor, controller, ≈ 0.09 s
// apart: the cascade is plan.js explodeOf, the number itself runs linear), while the camera pulls back with the parts.
// Then ONE move, never stopping, names each part on its word: down under the floor (the element blushes and dies),
// up to the lid (it snaps shut on « ferme »), round to the handle in glass where the conduit lights from the top
// (« qui descend jusqu'en bas »), and on down to the controller stepped out at the foot — « le cœur »: the disc lights
// veille, the key light closes on it, the camera pushes in. Act 2b leaves from VIEW.heart without a cut.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, BENCHED, EXPLODE, DISC } from "./world.js";

// where the parts stand once apart (plan.js EXPLODE: body +16, floor +8, controller +8/+3)
const BY = EXPLODE.body.d[1], FY = EXPLODE.floor.d[1];
const CX = EXPLODE.controller.d[0], CY = EXPLODE.controller.d[1];
const DISC_X = DISC.at[0] + CX, DISC_Y = DISC.at[1] + CY; // the disc once the controller has stepped out

/* ── the poses (complete; path keys only say what changes) ── */
// (VIEW.whole d 92 put the lid behind the header: d 124 holds it in 440–1160)
const WHOLE = { ...VIEW.whole, d: 124 };
// el 24, not 30: the camera turns 6° of az and 14° of el while it pulls back (≤ 15°)
// (retouche 09/12) the stack is tighter (plan.js EXPLODE, stand 0 … lid ≈ 43): d 180, el 20, the parts ≈ 47 % of the width
// (35 % at d 215); 6° of az and 10° of el while it pulls back
// (retouche 09/12, ouverture) az −28: the controller, now under the stack on its axis, turns toward the lens
const EXPL = { ...VIEW.exploded, tx: 5, ty: 19.5, d: 180, az: -28, el: 20 };
// under the floor, from a little below: the element's ring under the plate (above el ≈ 0 the plate hides it)
const FLOOR = { tx: 0, ty: FY + 4.6, tz: 0, d: 64, az: -22, el: -5, fov: 34, shift: 110, side: 0, roll: 0, drift: 0.3, dof: 0 };
// the lid apart, from the front: its hinge turns in profile (« ferme »), the body's rim under it
const LIDP = { tx: 0, ty: BY + 27, tz: 0, d: 70, az: -10, el: 14, shift: 60 };

// the key light: what it stands around (fx, fy, fz) and its size
const L = (x, y, z, s) => ({ fx: x, fy: y, fz: z, fs: s });
// the callouts at the size of the XL labels (data-labels="xl": 62 px), each on the last .co the director added
const xl = () => {
  const all = document.querySelectorAll("#callouts .co .co__t");
  const el = all[all.length - 1];
  if (el) el.style.fontSize = "62px";
};

export default function acte2({ D, world, co }) {
  const { tl, st, shot, cut, chip, path } = D;
  const K = world.kettle.A, C = world.control.A;
  const t = D.times({
    ouvre: "ouvre", tobench: "tobench", explode: "explode",
    sous: "eclate", resist: "eclate:résistance", couv: "eclate:couvercle", ferme: "eclate:ferme",
    sauf: "eclate:sauf", conduit: "eclate:conduit", bas: "eclate:bas", et: "eclate:Et", coeur: "coeur", disque: "eclate:disque",
    principe: "principe",
  });
  const END = t.principe - 0.11; // act 2b takes the camera from here (VIEW.heart, no cut)
  setAct(tl, 2, t.ouvre);

  /* ───────────── « Alors… on » — the kettle whole, solid, still ───────────── */
  cut(t.tobench, SET.SCENE, WHOLE, {
    ...BENCHED, water: 0.45, lid: 0, rocker: 0, hot: 0, disc: 0, warm: 0, trip: 0, current: 0, ...L(0, 14, 0, 60),
  });

  /* ───────────── « …l'ouvre. » — the cascade, the camera pulls back with it ───────────── */
  // linear: each group eases itself (explodeOf, power3.out over 1.14 s), 0.12 s apart: lid, body, floor, controller
  st(t.explode, 1.5, { explode: 1 }, "none");
  // the camera leaves with them and always a step ahead (power3.out in 0.9 s leads the lid's power3.out in 1.14 s):
  // the lid never climbs behind the header on its way up (seen with expo.out; power3.out is softer, ≈ 70 px of margin
  // by the numbers). No fromD: the ratio move has its own sine ease and lagged 0.3 s behind the lid (the lid went
  // behind the header 19.55 → 20.05); a 1.7× pull-back reads fine linear.
  shot(t.explode, 0.9, EXPL, "power3.out");
  st(t.explode, 1.0, L(3, 22, 0, 110), "sine.inOut"); // the light opens on the whole exploded view

  /* ───────────── through the parts, each on its word: a cut a few frames before it ───────────── */
  // (retouche 09/12) ONE path from the exploded view to the heart turned 12–16 °/s at 21.2, 22.8, 24.3 and 26.9 (qa:
  // heurté) and passed the conduit and the controller small in a half-black frame (24.5, 27). Now the exploded view
  // breathes, then four cuts in the axis of each part, each shot a slow push
  const floorCut = t.resist - 0.25, lidCut = t.couv - 0.12, ductCut = t.sauf - 0.12, heartCut = t.et - 0.12;
  // (retouche 09/12, ouverture) the exploded view stays alive: a slow quarter-orbit that cranes down toward « Sous la cuve »
  // (9° of az, 5° of el, d × 0.95 in 1.3 s: ≈ 8 °/s; qa read < 1 of motion from 19.4 to 23 s with 2°)
  path([[t.explode + 0.9, { ...EXPL }], [floorCut, { d: EXPL.d * 0.95, az: EXPL.az + 9, el: EXPL.el - 5 }]], { from: "rest", to: "go" });
  cut(floorCut, SET.SCENE, FLOOR, {});
  path([[floorCut, FLOOR], [lidCut, { d: 56, az: -13, el: -3 }]], { to: "go" }); // 9° of az (was 5°: the frame read still)
  const LIDC = { ...FLOOR, ...LIDP };
  cut(lidCut, SET.SCENE, LIDC, {});
  path([[lidCut, LIDC], [ductCut, { d: 62, az: 0, el: 16 }]], { to: "go" }); // 10° of az (was 5°)
  // the conduit, close: the handle's glass around it fills the frame; the camera goes down with the jet's head
  const DUCTC = { ...FLOOR, tx: 9.4, ty: BY + 17, tz: 0, d: 50, az: 20, el: 8, shift: 110 };
  cut(ductCut, SET.SCENE, DUCTC, {});
  path([[ductCut, DUCTC], [t.conduit, { ty: BY + 15.5, az: 22 }], [t.bas, { ty: BY + 9.5, d: 47, az: 27, el: 10 }], [heartCut, { ty: BY + 8.5, d: 46, az: 29 }]], { to: "go" });
  // « Et au bout… le cœur »: the controller stepped out, close, then VIEW.heart (act 2b leaves from it, at rest)
  const HEARTC = { ...VIEW.heart, d: 21, az: 32, el: 22, dof: 4 };
  cut(heartCut, SET.SCENE, HEARTC, {});
  path([[heartCut, HEARTC], [t.coeur - 0.15, { d: 17, az: 35, el: 24 }], [END, { ...VIEW.heart }]], { to: "rest" });

  // « Sous la cuve, la résistance » — it blushes on its word and dies (its gesture), under the plate
  st(t.sous + 0.4, 0.8, L(0, FY + 4.4, 0, 46), "sine.inOut");
  st(t.resist - 0.05, 0.4, { hot: 0.62 }, "power2.out");
  st(t.resist + 0.55, 0.5, { hot: 0 }, "sine.inOut");
  const cRes = co.add({ title: "Résistance", x: 130, y: 760, tone: "danger", anchor: C.element });
  xl();
  cRes.show(tl, t.resist - 0.2).hide(tl, t.couv - 0.5); // (retouche 09/12) its ≈ 0.3 s exit ends before the lid's cut (22.79)

  // « Le couvercle ferme tout » — ajar as the camera rises, it snaps shut on « ferme »
  st(t.resist + 0.5, 0.5, { lid: 0.3 }, "sine.inOut");
  st(t.ferme, 0.22, { lid: 0 }, "power3.in");
  st(t.couv - 0.5, 0.9, L(0, BY + 27, 0, 46), "sine.inOut");
  const cLid = co.add({ title: "Couvercle", x: 130, y: 480, anchor: K.lid });
  xl();
  cLid.show(tl, t.couv - 0.1).hide(tl, t.sauf - 0.5); // out before the conduit's cut (- 0.16: still on screen after it, 23.97 / 24.00)

  // « sauf un petit conduit, qui descend jusqu'en bas » — the handle turns to glass, the jet runs down it
  st(t.sauf - 0.2, 0.5, { inside: 1 }, "sine.inOut");
  st(t.conduit, t.bas - t.conduit, { jet: 1 }, "sine.inOut");
  st(t.sauf, 1.0, L(9, BY + 14, 0, 46), "sine.inOut");
  st(t.conduit + 0.4, t.bas - t.conduit, L(10, BY + 6, 0, 46), "sine.inOut");
  const cDuct = co.add({ title: "Conduit", x: 950, y: 480, align: "end", tone: "system", anchor: C.conduitMid });
  xl();
  cDuct.show(tl, t.conduit - 0.15).hide(tl, t.et - 0.5); // out before the heart's cut

  // « Et au bout… le cœur : un disque de métal » — the key light closes on it, the disc lights veille
  st(t.et, 0.9, L(DISC_X, DISC_Y, 0, 22), "sine.inOut");
  st(t.coeur - 0.05, 0.35, { litDisc: 1 }, "power2.out");
  chip("chip-coeur", C.disc, -60, -300, t.coeur + 0.05, END - 0.15);

  // the header's nav over the body's cream top and the lid (the camera on the handle, 23.9 → 26.7): the shade reaches
  // further down for that stretch only (check: nav « 03 Réponse » 2.86:1 at 24.36 s), the exploded view keeps its lid bright
  const shade = document.getElementById("hud-shade");
  const h0 = parseFloat(getComputedStyle(shade).height) || 496;
  tl.fromTo(shade, { height: h0 }, { height: h0 + 120, duration: 0.45, ease: "sine.inOut", immediateRender: false }, t.ferme + 0.25);
  tl.fromTo(shade, { height: h0 + 120 }, { height: h0, duration: 0.45, ease: "sine.inOut", immediateRender: false }, t.et + 0.1);
}
