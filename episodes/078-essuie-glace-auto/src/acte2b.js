// 02 · AUTOPSIE — principe, repos; toprincipe (24.76) → tozero (36.56). docs/078-actes.md › acte2b.js (+ 078-actes-maj.md).
// The principle shown ON the glass, in section, as ONE move (D.path): « Pourquoi ? » the beam is fired again, slowly — its
// head climbs to the first outer bounce on « 45 » (the giant 45 and the arc), « trop penchée pour sortir » it turns back
// into the glass instead of leaving it, « réflexion totale » it runs the whole zigzag back to the photodiode, lit.
// « Une goutte lui ouvre une sortie »: the drop lands on the bounce, signal light escapes into it, the return thins.
// Then three cuts, each matched on what moves: the sensor and its gauge (the level under its tick, the signal leaving down
// the wire) → the ECU and the motor through the cowl (the same signal arriving, the crank turning) → outside, grazing the
// windscreen: the blades finishing their stroke and the glass streaming under the jet arch, the clock running to « Zéro ».
// The autopsy keeps the glass calm (wet 0: « verre sec », flood 0); X-rays only while we look inside, the solid car outside.
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED } from "./world.js";

const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/* ── the section (sensor's beam plane x = 0); world points: bounce 1 [0, 131.71, −55.95], bounce 2 one cm up the glass ── */
const LOW0 = { ...VIEW.coupeLow, d: 6.2, az: -89, el: -5 }; //                 the head climbing to bounce 1 (raccord on the beam)
const LOW1 = { d: 6, az: -84, el: -6.5 }; //                                    « 45 degrés »: the bounce, the arc, under the figure
const TWO = { ...T(0, 131.8, -55.5), d: 8, az: -79, el: -8.5 }; //               two bounces: the light turned back in
const ZIG0 = { ...T(0, 131.97, -54.6), d: 11, az: -84, el: -7 }; //             « réflexion totale »: the zigzag running
const ZIG1 = { ...T(0, 131.97, -54.38), d: 13.5, az: -91, el: -7.6 }; //          all of it, back at the photodiode
const DROP0 = { ...T(0, 131.62, -55.8), d: 6.6, az: -84, el: -10 }; //             « une goutte »: on the bounce
const DROP1 = { d: 6, az: -78, el: -12.5 }; //                                  « une sortie »: leaning in, into the cut
/* ── the sensor and its gauge (keep az within 15° of −38.7: the gauge faces it) ── */
const GAUGE0 = { ...VIEW.sensor, d: 34, az: -35.5 };
const GAUGE1 = { d: 31, az: -44, el: -28 };
/* ── the ECU and the motor under the glass cowl (capteur's wider ecu) ── */
const ECU0 = { ...VIEW.ecu, ...T(28, 84, -97), d: 64, az: 28, el: 14 }; // the ECU low, the wire, the motor top right
const ECU1 = { ...T(28, 83, -96), d: 58, az: 20, el: 17 };
/* ── outside, beside the left A-pillar, grazing the windscreen: the water streaming down it, the blades finishing their
 *  stroke, the brush and the jets coming over the glass, a push toward it (planche p4 « rasant gauche », 35.7 s). From
 *  above (skim, the roof, the bonnet) the top brush fills the frame at clock −1.7 (planches p2, p3); act 3 cuts inside,
 *  on the same glass (raccord on the water) ── */
// (retouche 15/12: the grazing view was pale and soft at 35.0 and 36.45, neither blades nor brush read. Inside, low over
// the driver's side of the dashboard, a contre-jour: the blades finish their stroke and drop to their rest against the
// lit orange brush and the streaming glass; act 3 cuts to your POV on the same glass)
const OUT0 = { ...T(-20, 112, -200), d: 150, az: -15, el: 2, fov: 58, shift: -60, side: 0, roll: 0, drift: 0.3, dof: 0 };
const OUT1 = { d: 142, az: -10, el: 3 };

const L_GLASS = { fx: 0, fy: 131.6, fz: -54.0, fs: 8 };

export default function acte2b({ D }) {
  const { tl, st, cut, path, punch, chip } = D;
  const t = D.times({
    toprincipe: "toprincipe", deg: "deg", penchee: "principe:penchée", sec: "principe:sec", totale: "totale",
    totaleW: "principe:totale", une: "principe:une", goutte: "goutte", ouvre: "principe:ouvre", sortie: "principe:sortie",
    torepos: "torepos", lumiere: "repos:lumière", calcul: "calcul", lance: "repos:lance", balais: "repos:balais",
    sauf: "sauf", tozero: "tozero",
  });
  const toGauge = t.torepos - 0.01; //  in the breath 31.96–32.43, a few frames before « Moins »
  const toEcu = t.calcul - 0.2; //      in the breath 33.00–33.37, before « Le calculateur »
  const toOut = t.sauf - 0.13; //       a few frames before « Sauf »

  /* ───────────── « Pourquoi ? À 45 degrés, » — the beam fired again, its head to the first bounce ───────────── */
  // complete state: the autopsy (bay dimmed), the glass in section, the stack shut, the glass DRY (« verre sec »)
  cut(t.toprincipe, SET.SCENE, LOW0, {
    ...BENCHED, explode: 0, coupe: 1, beam: 0.1, angle: 0, drop: 0, leak: 0, seen: 1, gauge: 0, ecu: 0, wire: 0,
    cowl: 0, motor: 0, wet: 0, flood: 0, foam: 0.35, mist: 0.15, clock: -1.74,
    ...L_GLASS,
    bay: 0.25, spin: 0.35, // retouche 15/12: as act 2 hands over — the section's pale band on a grey bay → a darker ground
  });
  path([
    [t.toprincipe, LOW0],
    [t.deg + 0.25, LOW1],
    [t.penchee + 0.2, TWO],
    [t.totale - 0.1, ZIG0],
    [t.une - 0.05, ZIG1],
    [t.goutte + 0.85, DROP0], // 1.1 s from the zigzag: no dive (camera p1: 60 °/s at 31 s)
    [toGauge, DROP1],
  ], { from: "go", to: "go" });
  st(t.toprincipe, t.deg - t.toprincipe, { beam: 0.228 }, "sine.out"); // the head reaches bounce 1 on « 45 »
  keyFigure(tl, { at: t.deg - 0.15, hideAt: t.sec + 0.1, value: 45, unit: "degrés", kicker: "L'angle du faisceau", tone: "veille" });
  st(t.deg - 0.05, 0.7, { angle: 1 }, "power2.out");

  /* ───────────── « la lumière est trop penchée pour sortir du verre sec : » — it turns back in ───────────── */
  st(t.penchee - 0.1, t.sec - t.penchee - 0.3, { beam: 0.319 }, "sine.inOut"); // down to the inner face
  st(t.sec - 0.4, 0.55, { beam: 0.409 }, "sine.out"); //                           and up to bounce 2: none of it left
  st(t.sec + 0.2, 0.5, { angle: 0 }, "power2.in");

  /* ───────────── « c'est la réflexion totale. » — the whole zigzag, back at the photodiode ───────────── */
  st(t.totale - 0.08, t.totaleW - t.totale + 0.55, { beam: 1 }, "sine.in");
  chip("chip-reflexion", null, 96, 446, t.totale - 0.17, t.une - 0.13);
  punch(t.totaleW, 0.06);

  /* ───────────── « Une goutte lui ouvre une sortie. » — the drop, the light escaping into it ───────────── */
  st(t.goutte - 0.03, 0.25, { drop: 1 }, "power2.out");
  st(t.ouvre - 0.06, 0.5, { leak: 1 }, "power2.out");
  st(t.ouvre, 0.7, { seen: 0.75 }, "sine.inOut");
  punch(t.sortie, 0.06, { hold: 0.1, down: 0.3 }); // let go before the cut (≈ 32.24 < 32.30)

  /* ───────────── « Moins de lumière ? » — the gauge under its tick, the signal leaves down the wire ───────────── */
  cut(toGauge, SET.SCENE, GAUGE0, {
    ...BENCHED, explode: 0, coupe: 0, beam: 1, angle: 0, drop: 1, leak: 1, seen: 0.75, gauge: 1, ecu: 0, wire: 0,
    cowl: 0, motor: 0, wet: 0, flood: 0, foam: 0.35, mist: 0.15, clock: -1.74,
    bay: 0.25, // 15/12 : même fond sombre que l’ouverture derrière la jauge
  });
  path([[toGauge, GAUGE0], [toEcu, GAUGE1]], { from: "go", to: "go" });
  st(t.lumiere - 0.05, 0.45, { seen: 0.6 }, "sine.inOut");
  st(t.lumiere + 0.3, toEcu - t.lumiere - 0.3, { wire: 0.3 }, "none");

  /* ───────────── « Le calculateur lance les balais. » — the signal arrives, the motor turns the crank ───────────── */
  cut(toEcu, SET.SCENE, ECU0, {
    ...BENCHED, explode: 0, coupe: 0, beam: 1, angle: 0, drop: 0, leak: 0, seen: 0.6, gauge: 0, ecu: 0, wire: 0.3,
    cowl: 1, motor: 0, wet: 0.2, flood: 0, foam: 0.35, mist: 0.15, clock: -1.74,
  });
  path([[toEcu, ECU0], [toOut, ECU1]], { from: "go", to: "go" });
  st(toEcu, t.calcul - toEcu + 0.15, { wire: 0.65 }, "none");
  st(t.calcul - 0.04, 0.3, { ecu: 1 }, "power2.out");
  st(t.calcul + 0.15, t.lance - t.calcul, { wire: 1 }, "sine.out");
  st(t.lance - 0.06, 0.3, { motor: 1 }, "power2.out");
  st(t.lance, 1.4, { wipe: 12 }, "none"); // from act 1's 10.66: ≈ 1.04 s a cycle, parked on 12 (outside)
  chip("chip-calcul", null, 96, 446, t.calcul - 0.05, toOut - 0.16);
  punch(t.balais, 0.06, { hold: 0.1, down: 0.25 }); // let go before the cut

  /* ───────────── « Sauf que là, tout ruisselle. » — outside, the glass streams, the clock runs again ───────────── */
  cut(toOut, SET.SCENE, OUT0, {
    ...STAGED, seen: 0.6, alive: 1, driver: 1, thumb: 0, stalk: 1, wet: 0.8, flood: 0.5, jets: 0.6, foam: 0.6, clock: -1.74,
  });
  path([[toOut, OUT0], [t.tozero, OUT1]], { from: "go", to: "go" });
  st(toOut, t.tozero - toOut, { flood: 0.9, jets: 1 }, "sine.in");
  st(t.sauf - 0.03, t.tozero - t.sauf + 0.03, { clock: -1.74 + (t.tozero - t.sauf + 0.03) }, "none"); // real time, −0.12 at the seam
}
