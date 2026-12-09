// DOSSIER 069 — 02 AUTOPSIE (1/2) : « Alors… on l'ouvre. » and the exploded anti-bélier (tobench → principe).
//
// Act 1 leaves the anti-bélier just screwed on the tap, in the low sun (VIEW.system). The cut puts it alone on the bench,
// whole, solid, three quarters, on its pool of light — and NOTHING moves through « Alors… on l' » (the camera is set a few
// frames before « Alors », the halo comes up, that is all). On « ouvre » it comes apart along its axis, top first (cap,
// spring, piston, seals, then the swivel nut backs off; body and tee stay: model.js staggers the parts ≈ 0.05 s apart
// under the 1.2 s power2.out), and the camera pulls back with the parts, the same ease, without turning (2°): one gesture.
// « L'anti-bélier : un cylindre de laiton » — a slow orbit on the open column, the body named and lit. « L'eau y entre » —
// the parts close again WHILE the brass turns to glass (explode 1 → 0 with inside 0 → 1: that tween is the water rising
// from the tee), and the camera goes in to the piston (« bute sur un piston »). « Derrière lui… le cœur » — round and up
// behind it: the air lights veille, then the spring. Act 2b cuts to the scene at principe − 0.12: nothing to hand back.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, BENCHED, BENCH } from "./world.js";

const [BX, BY, BZ] = BENCH.at;
/** The light around a point of the anti-bélier's frame (its tee's centre = 0), on the bench. */
const L = (x, y, z, fs) => ({ fx: x + BX, fy: y + BY + BENCH.lift, fz: z + BZ, fs });

// whole, still, a little roomier than VIEW.whole (d 38): the cap leaves fast on « ouvre » and must not reach the header
const WHOLE = { ...VIEW.whole, ty: VIEW.whole.ty + 0.4, d: 42, shift: 100 };
// the column apart (cap top ≈ y 470, the tee at the captions' edge), then the same column turning slowly (≈ 9°)
// (retouche 08/12: model.js now opens it as a rising diagonal, ≈ 12 cm wide: held big, ≥ 50 % of the width, the cap
// under the header — and alive: a slow orbit with a push, the parts floating)
const EXPLODED = { ...VIEW.exploded, ty: VIEW.exploded.ty - 0.55, d: 70, shift: 80 };
// (retouche 08/12, 2nd pass: 21,5 → 24,5 moved 0.07 to 0.5 a frame — a turntable: 72° round, a little up, a little in)
const EXPLODED_B = { ...EXPLODED, ty: EXPLODED.ty + 1, az: -112, el: 12, d: 66 }; // el ≤ 12, d ≥ 66, the aim 1 cm up: higher or closer, the cap rose into the header
// in to the piston as the parts close (the glass body, the water coming up under it)
// (VIEW.pistonBench d 26 shift 110 put the glass cap's rim through the header: a little further, lower)
const PISTON = { ...VIEW.pistonBench, ty: VIEW.pistonBench.ty + 0.6, d: 30, shift: 60, az: -92 }; // az −40 → −92: the column is round, only the tee turns; the way back from the orbit stays ≈ 20°
// round and up behind the piston: the air chamber and the spring — then a slow drift while they light up
// (shift 110 → 10: the subject leaves the top slot to chip-coeur)
const AIR = { ...VIEW.airBench, shift: 10, az: -78 }; // az −30 → −78 with PISTON (retouche 08/12): the turn to the air stays ≈ 14°
const AIR_B = { ...AIR, az: -70, el: 19, d: 23.5, shift: 0 };

export default function acte2({ D, world, co }) {
  const { tl, st, shot, cut, punch, path } = D;
  const A = world.system.A;
  const t = D.times({
    ouvre: "ouvre", tobench: "tobench", explode: "explode",
    eclate: "eclate", cylindre: "eclate:cylindre", laiton: "eclate:laiton",
    entre: "eclate:entre", piston: "eclate:piston", derriere: "eclate:Derrière", coeur: "coeur",
    air: "eclate:air", ressort: "eclate:ressort", principe: "principe",
  });
  const out = t.principe - 0.12; // act 2b cuts here
  setAct(tl, 2, t.ouvre);

  /* ───────────── « Alors… on l' » — alone on the bench, whole, still ───────────── */
  cut(t.tobench, SET.BENCH, WHOLE, { ...BENCHED, piston: 0, air: 0, explode: 0, inside: 0, pool: 0, grid: 0, ...L(0, 3, 0, BENCH.size) });
  st(t.tobench + 0.02, 0.6, { pool: 0.2, grid: 0.16 }, "sine.out"); // the halo comes up: the only thing that moves

  /* ───────────── « ouvre » — top first, along its axis; the camera pulls back with the parts ───────────── */
  // 1.8 s: model.js's windows then put the parts ≈ 0.07–0.1 s apart, and the cap tops out (≈ +0.6 s) as the camera arrives
  st(t.explode, 1.8, { explode: 1 }, "power1.out"); // power1 (retouche 08/12): the parts still travel past 22 s
  st(t.explode, 1.8, L(0, 5.6, 0, 12.5), "power2.out"); // the light opens with the column
  const settled = t.explode + 0.9;
  // expo.out: the camera kicks back WITH the cap (it leaves fast: power2.out on its own window), then eases onto the column
  // no fromD: with it, d and the aim follow the kit's own sine ratio and the cap outran the camera into the header
  // (retouche 08/12, 2nd pass) no longer an expo.out shot then an eased orbit — the two stopped dead at ≈ 22 s (0.07):
  // ONE path, leaving at speed with the cap (90 % of the pull-back at + 0.35 s, as expo.out did), flowing into the orbit
  const KICK = { ...EXPLODED, ty: WHOLE.ty + 0.9 * (EXPLODED.ty - WHOLE.ty), d: 66.6, az: -39.8, el: 10.2, shift: 82 };

  /* ───────────── « L'anti-bélier : un cylindre de laiton. » — the open column turns slowly; the body is named, lit ───────────── */
  // the parts close as the water comes — over ≈ 1.6 s, not 1 (25,5 s was heurté, retouche 08/12)
  const closeAt = Math.min(t.entre - 0.12, Math.max(t.laiton + 0.3, t.entre - 0.65));
  // the turntable (retouche 08/12): 72° round the open column at ≈ 27°/s, down to rest in the last 0.4 s before it closes
  path([[t.explode, WHOLE], [t.explode + 0.35, KICK], [settled, { ...EXPLODED, ty: EXPLODED.ty + 0.5, az: -46 }], [closeAt - 0.4, { ty: EXPLODED.ty + 1, az: -106, el: 11.8, d: 66.4 }], [closeAt, EXPLODED_B]], { from: "go", to: "rest" });
  const cBody = co.add({ title: "Corps", sub: "Laiton", x: 140, y: 470, tone: "system", anchor: A.body });
  cBody.show(tl, t.cylindre - 0.1);
  st(t.laiton - 0.1, 0.35, { litBody: 1 }, "sine.out");
  cBody.hide(tl, closeAt - 0.05);

  /* ───────────── « L'eau y entre, et bute sur un piston. » — the parts close as the brass turns to glass; in to the piston ───────────── */
  const shut = t.piston - 0.5; // inside and explode end together, ≈ 1 s
  st(closeAt, shut - closeAt, { explode: 0, inside: 1, litBody: 0 }, "sine.inOut");
  st(closeAt, shut - closeAt, L(0, 2.8, 0, BENCH.size), "sine.inOut");
  shot(closeAt, t.piston - 0.05 - closeAt, PISTON, "sine.inOut", EXPLODED_B.d);
  st(t.piston - 0.12, 0.3, { litPiston: 1 }, "sine.out");
  const cPiston = co.add({ title: "Piston", sub: "Deux joints", x: 990, y: 520, align: "end", tone: "system", anchor: A.piston });
  cPiston.show(tl, t.piston - 0.12);
  cPiston.hide(tl, t.derriere - 0.1);

  /* ───────────── « Derrière lui… le cœur : de l'air enfermé, et un ressort. » — behind the piston, the air lights ───────────── */
  st(t.derriere, 0.5, { litPiston: 0.35 }, "sine.inOut");
  // round to the air over ≈ 1.2 s (0.8 s was heurté at 27,5 s, retouche 08/12)
  const toAir = Math.max(t.piston + 0.25, t.derriere - 0.45);
  shot(toAir, t.coeur - toAir, AIR, "sine.inOut");
  st(toAir, t.coeur - toAir, L(0, 4.6, 0, BENCH.size), "sine.inOut");
  shot(t.coeur, out - t.coeur, AIR_B, "sine.inOut");
  st(t.coeur - 0.1, 0.4, { air: 1 }, "power2.out");
  D.chip("chip-coeur", null, 96, 470, t.coeur - 0.05, out - 0.2);
  punch(t.air, 0.05);
  st(t.ressort - 0.12, 0.35, { litSpring: 1 }, "sine.out");
  // held to the cut: explode 0, inside 1 (act 2b's cut sets everything)
}
