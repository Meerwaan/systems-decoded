// CR03 — acte2b.js · t3 → t5 (tot3 → tot6): the tyre, the fire, the engine. Three strong moments, no cut on any.
// REPRISE 15/11 (docs/CR03-actes-maj.md): the subject fills the frame in every shot (the rebuilt Concorde: gear, skin, nacelles, a
// real fire); no empty ochre or black plane; the fire seen from beside or from ahead, never close in enfilade.
//   A1 tot3 → (lamelle)   cut (the V1 line → the same ground, further on): a long lens dead ahead of the left bogie, at ground
//                         level; the Concorde comes at you down the runway, tyre 2 turns red on « pneu », the strip is circled
//                         where it lies; the tyre reaches it on « lamelle ». Then a cut 0.45 s before « Il éclate ».
//   A2 → tot4             close on the bogie (VIEW.pneu, carried with the aircraft): it bursts ON « éclate » (the roll slows to a
//                         crawl: slow motion from the contact on); the camera tilts up with the piece of tyre, without a cut, to
//                         the intrados — the hit ON « frappe », the camera takes it (jolt); tank 5 red, circled on « dessous ».
//   B1 tot4 → « Ton »     cut: the shot of the first image (low three-quarter rear, the delta across the frame); the jet of
//                         kerosene already trails; the fire takes ON « flammes ».
//   B2 → « Là »           cut (closer, the same side): under the left wing, the fire at its source; the gauge: 4 then 60 ON
//                         « soixante »; the mark 4 dips on « quatre ».
//   B3 → tot5             cut (reverse: from ahead, low): the Concorde comes at you, rotating, the fire swelling behind it on
//                         « dix fois ».
//   C  tot5 → tot6        cut: below the left wing, ahead and outboard, airborne: one approach from the whole wing (« L'alarme
//                         feu » chip) to the two left nacelles on « moteur » — engine 2 red, circled; its dart shortens on
//                         « avale », dies out on « coupe »; engine 1's falters in steps on « s'étouffer ».
// Hands over at tot6 (acte2c cuts and sets everything): AT.air-ish (run ≈ 15 400, alt ≈ 70), n1 0.35, n2 0, culprit 4.
// The aircraft moves in every shot: the camera's aim and the light are computed from where it is (onPlane) at each key.
import * as THREE from "three";
import { feutre } from "@kit/reconstitution.js";
import { glide } from "@kit/direct.js";
import { STAGED, SET, VIEW, AT, onPlane, lit } from "./world.js";
import { RUN } from "./plan.js";

const TYRE2 = [-4.2, 3, 17.5]; // tyre n° 2 (local), its centre
const NOZ2 = [120, 13.5, 26]; // engine 2's nozzle (inboard; engine 1 is outboard, z 34)
const ALL_ON = { n1: 1, n2: 1, n3: 1, n4: 1 };
const aim = ([tx, ty, tz]) => ({ tx, ty, tz });
const CAM = { fov: 30, side: 0, roll: 0, drift: 0, dof: 0 };

export default function acte2b({ D, world }) {
  const { tl, st, cut, path, chip, punch, jolt } = D;
  const t = D.times({
    tot3: "tot3", pneu: "t3:pneu", lamelle: "t3:lamelle", eclate: "eclate", morceau: "t3:morceau", frappe: "frappe1",
    dessous: "t3:dessous",
    tot4: "tot4", flammes: "flammes", ton4: "t4:Ton", fuit: "t4:fuit", soixante: "soixante", souviens: "t4:Souviens",
    quatre: "t4:quatre", la: "t4:Là", dixfois: "dixfois",
    tot5: "tot5", alarme: "alarme1", sonne: "t5:sonne", apres: "t5:après", ton: "t5:Ton", moteur: "t5:moteur", avale: "t5:avale",
    coupe: "coupe", le: "t5:Le#2", etouffer: "etouffer", tot6: "tot6",
  });

  /* ───────────── A · 16:43:10 — the tyre ───────────── */
  // the roll: fast down the runway, tyre 2 on the strip ON « lamelle », slowing to a crawl by « éclate », then a crawl
  const S0 = 1.3, S1 = 0.35; // glide: leaves at 1.3 × its mean speed, reaches « éclate » at 0.35 ×
  const fA = glide(S0, S1);
  const durA = t.eclate - t.tot3;
  const LA = 240; // units rolled from the cut to « éclate »
  const R0 = RUN.strip - fA((t.lamelle - t.tot3) / durA) * LA; // so that tyre 2 is ON the strip at « lamelle »
  const R1 = R0 + LA;
  const vEnd = (S1 * LA) / durA; // the crawl (units / s)
  const R2 = R1 + vEnd * (t.tot4 - t.eclate);
  const runA = (time) =>
    time <= t.eclate ? R0 + fA(Math.max(0, (time - t.tot3) / durA)) * LA : R1 + vEnd * (time - t.eclate);
  const atA = (time) => ({ run: runA(time), alt: 0, pitch: 0, bank: 0 });
  const litTyre = (run) => lit(onPlane({ run }, [-4, 3, 17.5]), 40);

  // A1 — the long lens, dead ahead of the left bogie, at ground level: the aircraft comes at you
  const strip = world.piste.A.strip;
  const SX = -RUN.strip + TYRE2[0]; // the strip's x (the contact point of tyre 2)
  // retouche 15/11 (cadre plein): the zoom follows the approach — the frame holds ≈ HA units of height at the gear all along,
  // so the bogie and the wing are as big at 45 s as at the contact; shift −130 brings the wheels down to ≈ 1 200 px
  const HA = 52;
  const fovA = (time, d) => (2 * Math.atan(HA / 2 / Math.max(60, d + RUN.strip - runA(time))) * 180) / Math.PI;
  const TELE = { ...CAM, tx: SX, ty: 4, tz: 17.5, d: 250, az: -92, el: -0.5, fov: fovA(t.tot3, 250), shift: -130 };
  cut(t.tot3, SET.PISTE, TELE, {
    ...STAGED.piste, ...litTyre(R0), ...atA(t.tot3), ...ALL_ON, culprit: 0, fault: 0, ok: 0, gauge: 0, debit: 0, mark: 0,
    gear: 1, burst: 0, chunk: 0, tear: 0, leak: 0, fire: 0, surge: 0, cutaway: 0,
    stop: 0, v1: 1, ruler: 0, found: 0, soot: 0, traj: 0, bourget: 0, inspect: 0, depuis: 0,
  });
  st(t.tot3, durA, { run: R1, fx: litTyre(R1).fx }, fA);
  st(t.eclate, t.tot4 - t.eclate, { run: R2, fx: litTyre(R2).fx }, "none");
  // where it will happen: the strip circled on the asphalt, until the tyre is on it
  feutre(D, { id: "f2b-strip", anchor: strip, w: 230, h: 120, dy: -10, from: t.tot3 + 0.35, to: t.lamelle + 0.2, seed: 4 });
  // « pneu »: tyre 2 red
  st(t.pneu, 0.12, { culprit: 3, fault: 1 }, "none");
  const cutA2 = t.eclate - 0.45; // the cut, a few frames before « Il éclate »
  const tmA = (t.tot3 + t.pneu) / 2;
  path([
    [t.tot3, TELE],
    [tmA, { ty: 4.2, d: 241, az: -90.3, fov: fovA(tmA, 241), shift: -130 }],
    [t.pneu, { ty: 4.5, d: 232, az: -88.5, fov: fovA(t.pneu, 232), shift: -130 }],
    [t.lamelle, { ty: 4.8, d: 218, az: -86.2, fov: fovA(t.lamelle, 218), shift: -130 }],
    [cutA2, { ty: 5, d: 210, az: -85, fov: fovA(cutA2, 210), shift: -130 }],
  ]);

  // A2 — close on the bogie (VIEW.pneu carried with the aircraft), then up with the piece to the intrados, in one move
  const pneuAt = (time, local = [TYRE2[0] - 3, 8, TYRE2[2]]) => aim(onPlane(atA(time), local));
  const PNEU = { ...VIEW.pneu, ...pneuAt(cutA2), shift: 210, drift: 0 }; // the bogie above the captions
  cut(cutA2, null, PNEU);
  st(t.eclate, 0.15, { burst: 1 }, "power2.out");
  punch(t.eclate, 0.06);
  // the piece flies from « morceau » and hits ON « frappe » (chunk 0.85 = the contact), then drops and vanishes
  st(t.morceau, t.frappe - t.morceau, { chunk: 0.85 }, "sine.in");
  st(t.frappe, 0.5, { chunk: 1 }, "none");
  jolt(t.frappe, 0.7, 0.45);
  // « le dessous de l'aile »: tank 5 red, circled
  st(t.dessous - 0.12, 0.12, { culprit: 2, fault: 1 }, "none");
  feutre(D, { id: "f2b-panel", anchor: world.concorde.A.panel, w: 250, h: 150, from: t.dessous - 0.1, to: t.tot4 - 0.15, seed: 7 });
  const UP = [-8, 10, 17.5]; // the piece's flight, up to the intrados (docs/journal/CR03-concorde.md, reprise)
  path([
    [cutA2, PNEU],
    [t.morceau, { ...pneuAt(t.morceau), d: 77, az: -121, el: -3, shift: 190 }],
    [t.frappe, { ...pneuAt(t.frappe, UP), d: 84, az: -130, el: -6, shift: 50 }],
    [t.tot4 - 0.02, { ...pneuAt(t.tot4 - 0.02, UP), d: 80, az: -135, el: -7, shift: 50 }],
  ]);

  /* ───────────── B · 16:43:13 — the fire ───────────── */
  // the aircraft rolls on, rotating; the fire takes ON « flammes »
  const RB0 = AT.first.run, RB1 = RB0 + 1800;
  const runB = (time) => RB0 + ((RB1 - RB0) * (time - t.tot4)) / (t.tot5 - t.tot4);
  const pitchB = (time) => (time < t.flammes ? 2 : Math.min(9.5, 8 + (1.5 * (time - t.flammes - 0.8)) / 9));
  const atB = (time) => ({ run: runB(time), alt: 0, pitch: pitchB(time), bank: 0 });
  const onB = (time, local) => aim(onPlane(atB(time), local));
  const litB = (time) => lit(onPlane(atB(time), [0, 20, 0]), 160);
  // B1 — the first image's shot (POSE0's family)
  const B1 = { ...CAM, ...onB(t.tot4, [70, 20, 0]), d: 420, az: 52, el: 3, shift: 40 };
  cut(t.tot4, SET.PISTE, B1, {
    ...STAGED.piste, ...litB(t.tot4), ...atB(t.tot4), ...ALL_ON, culprit: 0, fault: 0, ok: 0, gauge: 0, debit: 0, mark: 1,
    gear: 1, burst: 1, chunk: 1, tear: 1, leak: 1, fire: 0, surge: 0, cutaway: 0, stop: 0, v1: 1, ruler: 0,
  });
  st(t.tot4, t.tot5 - t.tot4, { run: RB1, fx: litB(t.tot5).fx, fz: litB(t.tot5).fz }, "none");
  st(t.flammes, 0.6, { fire: 0.85 }, "power2.out");
  st(t.flammes, 0.8, { pitch: 8 }, "sine.out");
  st(t.flammes + 0.8, t.tot5 - t.flammes - 0.8, { pitch: pitchB(t.tot5) }, "none");
  punch(t.flammes, 0.06);
  // engine 2 starts to lose thrust, the intakes lick the fire (the first image's state: n2 0.7, surge 0.3)
  st(t.flammes + 1, 2, { n2: 0.7, surge: 0.3 }, "sine.inOut");
  const cutB2 = t.ton4 - 0.12;
  path([
    [t.tot4, B1],
    [t.flammes, { ...onB(t.flammes, [70, 20, 0]), d: 400, az: 47, el: 4 }],
    [cutB2, { ...onB(cutB2, [70, 20, 0]), d: 390, az: 43, el: 4.5 }],
  ]);
  // B2 — closer, the same side: under the left wing, the fire at its source; the gauge
  // retouche 15/11: closer and lower in the frame (shift −320) — the wing fills the lower half, the gauge keeps the top
  const B2 = { ...CAM, ...onB(cutB2, [20, 8, 0]), d: 270, az: 60, el: 1, shift: -320 };
  cut(cutB2, null, B2);
  st(t.fuit, 0.25, { gauge: 1 }, "power2.out");
  st(t.fuit, 0.3, { debit: 4 }, "power1.out");
  st(t.fuit + 0.3, t.soixante - t.fuit - 0.3, { debit: 60 }, "power2.in");
  punch(t.soixante, 0.06);
  // « quatre »: the mark 4 dips and comes back, once
  st(t.quatre - 0.05, 0.2, { mark: 0.15 }, "power2.out");
  st(t.quatre + 0.15, 0.45, { mark: 1 }, "sine.inOut");
  const cutB3 = t.la - 0.12;
  path([
    [cutB2, B2],
    [t.soixante, { ...onB(t.soixante, [24, 8, 0]), d: 258, az: 64, el: 1.5, shift: -320 }],
    [t.souviens, { ...onB(t.souviens, [28, 9, 0]), d: 246, az: 68, el: 2, shift: -320 }],
    [cutB3, { ...onB(cutB3, [32, 9, 0]), d: 236, az: 72, el: 2.5, shift: -320 }],
  ]);
  // B3 — back, three-quarter, from higher (retouche 15/11: el 8 → 19, d 420 → 270, shift −260): the delta seen by its plan fills
  // the lower half, the whole fire behind the wing, swelling on « dix fois »; the camera pulls back along it
  const B3 = { ...CAM, ...onB(cutB3, [80, 18, 5]), d: 270, az: 30, el: 19, shift: -260 };
  cut(cutB3, null, B3);
  st(t.dixfois, 0.5, { fire: 1 }, "power2.out");
  punch(t.dixfois, 0.06);
  st(t.tot5 - 0.35, 0.25, { gauge: 0 }, "power2.in");
  path([
    [cutB3, B3],
    [t.tot5 - 0.02, { ...onB(t.tot5 - 0.02, [100, 18, 5]), d: 295, az: 24, el: 18, shift: -260 }],
  ]);

  /* ───────────── C · 16:43:22 — the engine ───────────── */
  // airborne; one approach from the whole left wing to its two nacelles, arriving ON « moteur »
  const RC0 = AT.air.run, RC1 = RC0 + 900;
  const runC = (time) => RC0 + ((RC1 - RC0) * (time - t.tot5)) / (t.tot6 - t.tot5);
  const altC = (time) => AT.air.alt + (10 * (time - t.tot5)) / (t.tot6 - t.tot5);
  const atC = (time) => ({ run: runC(time), alt: altC(time), pitch: AT.air.pitch, bank: 0 });
  const onC = (time, local) => aim(onPlane(atC(time), local));
  const litC = (time) => lit(onPlane(atC(time), [90, 13, 28]), 130);
  const C0 = { ...CAM, ...onC(t.tot5, [60, 13, 22]), d: 400, az: -38, el: -14, shift: 40 };
  cut(t.tot5, SET.PISTE, C0, {
    ...STAGED.piste, ...litC(t.tot5), ...atC(t.tot5), n1: 1, n2: 0.7, n3: 1, n4: 1, culprit: 0, fault: 0, ok: 0,
    gauge: 0, debit: 60, mark: 1, gear: 1, burst: 1, chunk: 1, tear: 1, leak: 1, fire: 1, surge: 0.3, cutaway: 0,
  });
  const lC = litC(t.tot6);
  st(t.tot5, t.tot6 - t.tot5, { run: RC1, alt: altC(t.tot6), fx: lC.fx, fy: lC.fy, fz: lC.fz }, "none");
  chip("chip-feu", null, 96, 470, t.alarme - 0.1, t.ton - 0.12);
  // the circle follows engine 2's nozzle (an empty point on the aircraft)
  const noz2 = new THREE.Object3D();
  noz2.position.set(...NOZ2);
  world.concorde.group.add(noz2);
  // « moteur »: engine 2 red, circled; « avale »: it chokes (its dart shortens); « coupe »: its blades and its dart die out
  st(t.moteur, 0.12, { culprit: 4, fault: 1 }, "none");
  feutre(D, { id: "f2b-engine", anchor: noz2, w: 230, h: 200, from: t.moteur + 0.05, to: t.le - 0.05, seed: 9 });
  st(t.avale, 0.4, { surge: 1, n2: 0.5 }, "power2.out");
  st(t.coupe, 1.5, { n2: 0 }, "power1.out");
  punch(t.coupe, 0.06);
  // « s'étouffer »: engine 1, beside it, falters in steps
  st(t.etouffer, 0.9, { n1: 0.35 }, "steps(3)");
  path([
    [t.tot5, C0],
    [t.sonne, { ...onC(t.sonne, [70, 13, 24]), d: 360, az: -33, el: -13 }],
    [t.apres, { ...onC(t.apres, [85, 13, 27]), d: 260, az: -31, el: -12 }],
    [t.moteur, { ...onC(t.moteur, [100, 13, 30]), d: 175, az: -29, el: -11 }],
    [t.coupe, { ...onC(t.coupe, [96, 13, 30]), d: 170, az: -31, el: -11 }],
    [t.le, { ...onC(t.le, [96, 13, 31]), d: 172, az: -33, el: -11 }],
    [t.tot6 - 0.02, { ...onC(t.tot6 - 0.02, [96, 13, 32]), d: 176, az: -35, el: -11 }],
  ]);
  void tl;
}
