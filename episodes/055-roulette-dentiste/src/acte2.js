// 02 · AUTOPSIE — « Alors… on l'ouvre. » and the exploded view (tobench 20.62 → toprincipe 30.31).
//
// Act 1 leaves the full head on its halo, in the mouth. On « Alors » the act counter turns; at `tobench` the same
// head stands alone on the bench, whole, and on « on » it comes apart (the cap straight up, the bearings aside, the
// crown and the chuck-with-its-bur down) while the camera pulls back to the whole exploded view — no label.
// « Pas de moteur électrique » : the camera runs from the head along the neck and up the handle, seen through: two
// conduits, nothing else (« Moteur électrique · Aucun »). « La pédale ouvre de l'air » : the cabinet, the shoe
// presses the pedal on its word, the air leaves along the tube (its label rides the head of the light). Back on the
// bench on the same handle: the air runs down it into the head and hits the cups on « roue »; the wheel starts, and
// on « turbine » it melts into its blur. « Elle tient la fraise » : down the axis to the chuck, the bur in it, lit.
// « Et autour… » : the parts go home — the crown closes round the bur — and from below, the three nozzles light up on
// « trois », the jets leave on « jets », the punch on « d'eau ». Act 2b cuts from there to the turbine (VIEW.rotor).
// Air and water never meet: the air in its conduit above, the water only in the jets.
import { setAct } from "@kit/overlay.js";
import { benchCut } from "@kit/blocks.js";
import { CAB } from "./plan.js";
import { SET, VIEW, BENCHED, CABINED, BENCH_AT } from "./world.js";

const [, BY] = BENCH_AT;

/* ── the poses (bench: the bur's tip at BY above the bench top; the head's centre ≈ BY + 16) ── */
// down the neck and up the handle, seen through: the head (exploded) near, the handle running away up-right
const MOTOR = { tx: 30, ty: BY + 22, tz: 0, d: 180, az: -70, el: 12, fov: 28, shift: 140, side: 0, roll: 0, drift: 0.3, dof: 0 };
// the exploded view from above (retouche 21/11): the column of parts is short enough to stand ≈ 50 % of the width,
// the cap under the header, the bur above the captions, the turbine read as a toothed ring
const EXPLODED = { ...VIEW.exploded, d: 136, el: 45, shift: -15 };
// the neck into the head: the inlet, the cups (journal model.js)
const INLET = { tx: 8, ty: BY + 19, tz: 0, d: 74, az: -38, el: 18, fov: 28, shift: 140, side: 0, roll: 0, drift: 0.3, dof: 0 };
// the turbine in the open housing, its cups (the bearings aside, at its left)
const TURB = { tx: 1, ty: BY + 17, tz: 0, d: 62, az: -42, el: 16, fov: 28, shift: 140, side: 0, roll: 0, drift: 0.3, dof: 0 };
// « Elle tient la fraise » (retouche 21/11: a cut, no longer a pull-back): the turbine above, the chuck and the bur
// hanging under it (exploded: 10 lower), the head clear of the header, the bur above the captions — then a slow push
const BUR = { tx: 0, ty: BY + 4, tz: 0, d: 165, az: -36, el: 18, fov: 28, shift: 25, side: 0, roll: 0, drift: 0.3, dof: 0 };
const BUR_IN = { ...BUR, d: BUR.d * 0.96 };
// on the bench the head of the air runs down the handle's right-hand reach: its label is drawn this far to its left
const AIR_LEFT = 170;
// the head assembled again, from below: the crown of three nozzles round the bur
const NOZ = { ...VIEW.nozzles, el: -6, d: 58 };
const NOZ_IN = { ...NOZ, d: NOZ.d * 0.9, az: NOZ.az - 6 };

/* ── the light (what it stands around) ── */
const L_HEAD = { fx: 0, fy: BY + 16, fz: 0, fs: 18 };
const L_HANDLE = { fx: 38, fy: BY + 24, fz: 0, fs: 48 };
const L_LOW = { fx: 0, fy: BY + 8, fz: 0, fs: 16 };

/* ── the cabinet: where the head of the air is along the tube (air 0 → TUBE_END), for the label that rides it ── */
const TUBE_END = 0.22; // habillage.js: 0 → 0.22 the tube, 0.22 → 0.4 the hose
const TUBE = CAB.tube;
const TUBE_LEN = [0];
for (let i = 1; i < TUBE.length; i++) TUBE_LEN.push(TUBE_LEN[i - 1] + Math.hypot(...TUBE[i].map((v, k) => v - TUBE[i - 1][k])));

export default function acte2({ D, world }) {
  const { tl, st, shot, cut, chip } = D;
  const A = world.hero.A;
  const C = world.cabinet.A;
  const t = D.times({
    alors: "ouvre", tobench: "tobench", explode: "explode",
    pas: "eclate:Pas", moteur: "eclate:moteur", elec: "eclate:électrique$",
    topedalb: "topedalb", pedale: "eclate:pédale", ouvre: "eclate:ouvre", lair: "eclate:l'air",
    tobenchb: "tobenchb", souffle: "eclate:souffle", roue: "eclate:roue", turbine: "eclate:turbine", turbineEnd: "eclate:turbine$",
    elle: "eclate:Elle", tient: "eclate:tient", fraise: "eclate:fraise", fraiseEnd: "eclate:fraise$",
    autour: "eclate:autour", trois: "eclate:trois", jets: "eclate:jets", eau: "eclate:d'eau",
    toprincipe: "toprincipe",
  });
  setAct(tl, 2, t.alors);

  // ONE anchor for the « Air » label of this act: on the tube in the cabinet (the head of the light), on the head of
  // the air in the handpiece on the bench (stage.project reads getWorldPosition: no allocation, every frame)
  const airTag = {
    isObject3D: true,
    getWorldPosition(out) {
      const S = D.W;
      if (S.set !== SET.CABINET) {
        // moved AIR_LEFT px to the screen's left (along the camera's right axis): it never runs off the right edge
        A.airHead.getWorldPosition(out);
        const a = (D.C.az * Math.PI) / 180;
        const k = (AIR_LEFT * 2 * D.C.d * Math.tan((D.C.fov * Math.PI) / 360)) / 1920;
        return out.set(out.x - Math.cos(a) * k, out.y, out.z + Math.sin(a) * k);
      }
      const s = Math.min(1, Math.max(0, S.air / TUBE_END)) * TUBE_LEN[TUBE_LEN.length - 1];
      let i = 1;
      while (i < TUBE.length - 1 && TUBE_LEN[i] < s) i++;
      const u = (s - TUBE_LEN[i - 1]) / Math.max(1e-6, TUBE_LEN[i] - TUBE_LEN[i - 1]);
      const a = TUBE[i - 1];
      const b = TUBE[i];
      // up the column it holds at knee height: the label stays in the subject's band, never under the header
      return out.set(a[0] + (b[0] - a[0]) * u, Math.min(22, a[1] + (b[1] - a[1]) * u + 3), a[2] + (b[2] - a[2]) * u);
    },
  };

  /* ───────────── « …on l'ouvre. » — the head alone on the bench; on « on » it comes apart ───────────── */
  const whole = benchCut(D, {
    at: t.tobench, set: SET.BENCH, view: { ...VIEW.whole, shift: 100 },
    state: {
      ...BENCHED, ...L_HEAD,
      spin: 0, turn: 0, air: 0, water: 0, spray: 0, mist: 0, cool: 0, carry: 0, skin: 1, block: 0,
      litRotor: 0, litBur: 0, litNozzles: 0.35, litBearings: 0,
    },
  });
  st(t.explode, 1.2, { explode: 1 }, "none");
  // the camera leads the parts out (they never climb under the header on their way), by ratio: a pull-back
  const wide = t.pas - 0.15 - (t.tobench + 0.02);
  shot(t.tobench + 0.02, wide, EXPLODED, "sine.inOut", whole.d);
  st(t.explode, 1.2, { fs: 24 }, "sine.inOut");

  /* ───────────── « Pas de moteur électrique. » — along the neck and up the handle, seen through: two conduits ───────────── */
  const run = t.topedalb - (t.pas - 0.15);
  shot(t.pas - 0.15, run, MOTOR, "sine.inOut");
  st(t.pas - 0.15, 0.6, { skin: 0.3 }, "sine.inOut");
  st(t.pas - 0.15, run, L_HANDLE, "sine.inOut");
  chip("chip-moteur", null, 96, 470, t.moteur, t.topedalb - 0.14); // the camera travels: a fixed place in the top slot

  /* ───────────── « La pédale ouvre de l'air. » — the cabinet: the shoe presses, the air leaves along the tube ───────────── */
  const PEDAL = VIEW.pedal;
  cut(t.topedalb, SET.CABINET, PEDAL, { ...CABINED, room: 1, press: 0, foot: 1, air: 0, calm: 0.3, mood: 0 });
  shot(t.topedalb, t.tobenchb - t.topedalb, { ...PEDAL, d: PEDAL.d * 0.9, az: PEDAL.az - 5 }, "sine.inOut");
  st(t.pedale, 0.25, { press: 1 }, "power2.out");
  chip("chip-pedale", C.pedal, -60, 300, t.pedale, t.tobenchb - 0.14); // under the plate, on the dark floor (over the glass shoe: 1.89:1)
  st(t.ouvre, t.tobenchb - t.ouvre, { air: TUBE_END * 0.95 }, "sine.in");
  // the « Air » label: ONE follow for the act (two would fight: the last one placed wins every frame)
  D.follow("chip-air", airTag, 34, 30); // below-right of the head of the light: in the handle's upper reach it sits at y ≈ 460
  D.show("#chip-air", t.lair, 0.2);
  D.hide("#chip-air", t.tobenchb - 0.14, 0.12);

  /* ───────────── « Il souffle sur une petite roue : la turbine. » — back on the handle: the air runs into the head ───────────── */
  // the same frame the act left the bench on (raccord): the handle, seen through, the air coming down it
  cut(t.tobenchb, SET.BENCH, MOTOR, {
    ...BENCHED, ...L_HANDLE,
    explode: 1, skin: 0.3, air: 0.52, water: 0, spin: 0, turn: 0, spray: 0, mist: 0, // the head at the hose's end
    litRotor: 0, litBur: 0, litNozzles: 0.35, litBearings: 0, pool: 0.2, grid: 0.16,
  });
  // the head of the air reaches the cups on « roue »; the camera rides down the handle with it — ONE glide, by ratio,
  // to the inlet on « turbine » (retouche 21/11: the old push in 0,45 s after a held frame jolted at 25,7)
  st(t.tobenchb, t.roue - t.tobenchb, { air: 1 }, "none");
  shot(t.tobenchb, t.turbine - t.tobenchb, INLET, "sine.inOut", MOTOR.d);
  st(t.tobenchb, t.roue - t.tobenchb, L_HEAD, "sine.inOut");
  D.show("#chip-air", t.tobenchb + 0.58, 0.2); // once the head of the air is down out of the header
  D.hide("#chip-air", t.roue + 0.05, 0.12);
  // struck, the wheel starts — then on « turbine » it is a blur (the header reads 400 000)
  st(t.roue, t.turbine - t.roue + 0.1, { turn: 1.4 }, "power2.in");
  st(t.turbine, 0.8, { spin: 1 }, "power2.in");
  st(t.turbine, 0.25, { litRotor: 1 }, "sine.out");
  const toBur = t.elle - 0.06; // the cut of « Elle tient la fraise », a few frames before its first word
  shot(t.turbine, toBur - t.turbine, TURB, "sine.inOut");
  chip("chip-turbine", A.cups, 40, -120, t.turbine, toBur - 0.14);

  /* ───────────── « Elle tient la fraise. » — the turbine above, the chuck and the bur under it ───────────── */
  cut(toBur, null, BUR);
  shot(toBur, t.autour - toBur, BUR_IN, "sine.inOut");
  st(t.tient, t.autour - t.tient, L_LOW, "sine.inOut");
  st(t.fraise, 0.25, { litBur: 1 }, "sine.out");
  chip("chip-fraise", A.chuck, 70, 60, t.fraise, t.autour - 0.14); // out before the chuck climbs home (under the header)

  /* ───────────── « Et autour… trois jets d'eau. » — the parts go home; the crown, from below ───────────── */
  st(t.autour - 0.06, t.trois - t.autour - 0.04, { explode: 0, skin: 1 }, "sine.inOut");
  st(t.autour, 0.4, { litBur: 0, litRotor: 0 }, "sine.inOut");
  shot(t.autour - 0.04, t.trois - t.autour + 0.08, NOZ, "sine.inOut");
  shot(t.trois + 0.06, t.toprincipe - t.trois - 0.06, NOZ_IN, "sine.inOut");
  st(t.autour, t.trois - t.autour, { fy: BY + 8, fs: 16 }, "sine.inOut");
  st(t.trois, 0.25, { litNozzles: 1, water: 1 }, "sine.out");
  st(t.jets, 0.4, { spray: 0.6 }, "power2.out");
  chip("chip-buses", A.nozzles, -380, 60, t.trois, t.toprincipe - 0.12);
  D.punch(t.eau, 0.06);
}
