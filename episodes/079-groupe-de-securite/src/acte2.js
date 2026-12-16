// 02 · AUTOPSIE — « Alors… on l'ouvre » (tobench 15.80) → « Au bout… rien » (tozero 37.10).
//
// « Alors… » : a cut to the bench, the safety group WHOLE, solid brass on its oak bench and navy rag, already big (≈ 60 %
// of the width), three-quarter, the camera all but still. « …l'ouvre » : the cascade (model.js: robinet −x, manette +y,
// clapet −x, chapeau +y, ressort +y, the disc last, 0.096 s apart) and the camera pulls back and turns with it to the
// whole exploded row. « …par un robinet » : the robinet lights up IN the row (the label, the punch). Then the group comes
// home (the stream is only drawn assembled) while the camera dives onto the cut-open line: the cold water runs in through
// the robinet, pushes the clapet open (« Puis un clapet »), and the backflow stops dead on it, barred (« …vers le
// réseau »). « Et au bout… le cœur » : the camera follows the line to the valve, which opens in section — disc, spring,
// seat — « une soupape » lights it.
// THE PRINCIPLE, in the room: the tank in X-ray (the only X-ray of the act, three sentences), the red element, the hot
// layer coming down, the water swelling on « place », the piston that comes down on it and STOPS DEAD on « écraser »; a
// slow pull-back under « 200 litres » ; the paint comes back and the camera slides to the bottle on the machine, which
// fills to 3 L under « ≈ 3 litres de plus ».
// AT REST, in the room: the valve cut open, its spring holding (« 7 bars », veille), then down the dry hose to its end:
// nothing. Act 3 cuts from there (tozero).
import { setAct } from "@kit/overlay.js";
import { benchCut, keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED, STAGED, BENCH, AT, HM } from "./world.js";

const [BX, BY, BZ] = BENCH.at;
const B = (x, y, z) => ({ tx: x + BX, ty: y + BY + BENCH.lift, tz: z + BZ }); // a point of the GROUP frame, on the bench

/* ── on the bench ── */
// the group whole, big from the first frame of the cut (VIEW.whole at d 155 left it at ≈ 45 %)
const WHOLE = { ...VIEW.whole, ...B(-2.8, 1.5, 0.5), d: 104, az: -40, el: 15, shift: 0 };
// the exploded row, pulled back and turned (≈ VIEW.exploded)
const OPEN = { ...B(-4.5, 6, 0.5), d: 138, az: -27, el: 11, shift: 55 };
// the cut-open line, the stream and the clapet (VIEW.line, turned a little)
const LINE = { ...VIEW.line, ...B(-3.5, 1, 0), d: 50, az: -30, el: 16, shift: 120 };
// the valve cut open on the bench (VIEW.soupape)
const VALVE_B = { ...VIEW.soupape, shift: 70 }; // the cap and its lever stay under the header

/* ── in the room ── */
const TANK = [AT.tank[0], AT.tank[1] + 7, AT.tank[2]]; // the light stands round the tank's upper half (the dome, the piston)
// the tank in X-ray, framed low (the giant figure stands above it)
const XRAY = { ...VIEW.xray, az: -28, ty: 143, d: 345, shift: 14 }; // retouche 15/12: the whole tank 440–1600, nothing under
// the top dome, where the piston comes down
const DOME = { tx: 80, ty: 186, tz: 31, d: 170, az: -16, el: 5, shift: -60 };
// the bottle on the machine, the tank beside it, framed low under the figure
const BOTTLE = { ...VIEW.bottle, tx: 35, ty: 100, tz: 38, d: 190, az: -14, el: 4, shift: -80 };
// the valve cut open under the tank, low under the figure (VIEW.valve, shift down)
const VALVE = { ...VIEW.valve, az: -31, d: 64, shift: -150, side: -110 }; // right of the figure, its cap under 790
// the hose's dry end (VIEW.drip without its drop)
const END = { ...VIEW.drip, d: 42, az: -24, el: 12, shift: 40 };

export default function acte2({ D, world }) {
  const { tl, st, shot, cut, chip, punch, jolt, path } = D;
  const SA = world.system.A;
  const t = D.times({
    tobench: "tobench", explode: "explode",
    eclate: "eclate", robinet: "robinet", puis: "eclate:Puis", clapet: "clapet", elle: "eclate:elle", reseau: "reseau",
    bout: "eclate:Et", coeur: "coeur", soupape: "soupape", eclateEnd: "eclate$",
    toprincipe: "toprincipe", place: "place", ecraser: "ecraser", deuxcents: "deuxcents", environ: "principe:environ",
    trois: "trois", torepos: "torepos", sept: "sept", aubout: "aubout", rien: "rien", tozero: "tozero",
  });
  setAct(tl, 2, t.tobench);

  // the story clock runs on through the act, the pressure holds on the bench and climbs at rest (red only in act 3)
  const C0 = HM(3, 10, 40);
  st(t.tobench, t.tozero - t.tobench, { clock: HM(3, 11, 52) }, "none");

  /* ───────────── « Alors… » — the group whole on the bench, big, still ───────────── */
  const calm = {
    ...BENCHED, clock: C0, bar: 6.3, lit: 0, litRobinet: 0, litClapet: 0, litSoupape: 0, lever: 0, section: 0,
  };
  benchCut(D, { at: t.tobench, set: SET.BENCH, view: WHOLE, origin: [0, 0, 0], state: calm, pool: 0, grid: 0 });
  // all but still: a breath of a push, which comes to rest on « l'ouvre »
  shot(t.tobench + 0.02, t.explode - 0.08 - t.tobench - 0.02, { ...WHOLE, d: 101, az: -39 }, "sine.inOut");

  /* ───────────── « …on l'ouvre. » — the cascade, the camera pulls back with it ───────────── */
  st(t.explode, 1.2, { explode: 1 }, "none");
  // the row stands open until « robinet » has been said, then comes home (the stream is drawn assembled only)
  const home = t.robinet + 0.2;
  st(home, 0.6, { explode: 0 }, "sine.inOut");
  path([
    [t.explode - 0.08, { ...WHOLE, d: 101, az: -39 }],
    // the camera leads the parts that fly up (the manette, the cap): they never climb behind the header
    [t.explode + 0.8, { ...OPEN, d: 130, az: -32, el: 12, shift: 40, side: -20, ...B(-4.2, 5.5, 0.5) }],
    [t.robinet - 0.1, { ...OPEN, az: -22, side: -40 }],
    [home + 0.45, { ...B(-3.6, 2.6, 0.3), d: 86, az: -26, el: 14, shift: 110, side: 0 }],
    [t.clapet + 0.05, LINE],
    [t.reseau, { ...B(-3.2, 1.2, 0), d: 37, az: -40 }], // the backflow, stopped dead on the clapet
    [t.bout + 0.9, { ...B(1.5, 2.5, 0), d: 54, az: -33, el: 13, shift: 115 }],
    [t.coeur + 0.7, { ...VALVE_B, d: 58, az: -27, el: 12 }],
    [t.soupape, { ...VALVE_B }],
    [t.toprincipe, { ...VALVE_B, d: 47, az: -34 }],
  ], { from: "rest", to: "go" });

  /* « L'eau froide entre par un robinet. » — the robinet, lit in the row */
  st(t.robinet - 0.15, 0.3, { litRobinet: 1 }, "sine.out");
  chip("chip-robinet", SA.robinet, -40, -170, t.robinet - 0.12, t.clapet - 0.25);
  punch(t.robinet, 0.06);
  // the water comes in from the network as the group closes: through the robinet, pushing the clapet open
  st(home + 0.5, t.clapet + 0.35 - home - 0.5, { flow: 1 }, "none");
  st(t.clapet - 0.3, 0.3, { litRobinet: 0 }, "sine.inOut");

  /* « Puis un clapet : elle ne peut plus repartir vers le réseau. » */
  st(t.clapet - 0.1, 0.3, { litClapet: 1 }, "sine.out");
  chip("chip-clapet", SA.clapet, 30, -170, t.clapet - 0.08, t.bout - 0.2);
  // the backflow pushes back toward the network and stops dead on the shut clapet, barred
  st(t.elle + 0.2, t.reseau - t.elle - 0.2, { back: 1 }, "power2.in");

  /* « Et au bout… le cœur de ce groupe de sécurité : une soupape. » — the valve opens in section */
  st(t.bout, 0.5, { litClapet: 0 }, "sine.inOut");
  st(t.coeur + 0.1, 0.9, { section: 1 }, "sine.inOut");
  st(t.soupape - 0.15, 0.3, { litSoupape: 1 }, "sine.out");
  chip("chip-soupape", SA.soupape, 40, -200, t.soupape - 0.1, t.toprincipe - 0.15);
  punch(t.soupape, 0.06);

  /* ───────────── THE PRINCIPLE — in the room, the tank in X-ray ───────────── */
  cut(t.toprincipe, SET.SCENE, XRAY, {
    ...STAGED, skin: 0, room: 0.3, machine: 1, heat: 1, warm: 0.2, swell: 0, push: 0, press: 0, bottle: 0, litres: 0, shut: 0,
    hand: 0, plug: 0, section: 0, lever: 0, lift: 0, flow: 0, back: 0, jet: 0, drop: 0, drip: 0, bead: 0, tartre: 0,
    lit: 0, litRobinet: 0, litClapet: 0, litSoupape: 0, mood: 0, bar: 6.3, fx: TANK[0], fy: TANK[1], fz: TANK[2], fs: 140,
  });
  path([
    [t.toprincipe, XRAY],
    [t.place - 0.7, { az: -23, d: 341 }],
    [t.place + 0.4, { az: -19, d: 337, ty: 146, shift: 14 }],
    [t.ecraser, DOME],
    [t.deuxcents - 0.15, { ...XRAY, ty: 143, az: -21, d: 420, shift: -250 }], // the whole tank, its top under the figure
    [t.environ - 0.05, { ...XRAY, ty: 143, az: -26, d: 445, shift: -255 }],
    [t.trois + 0.4, BOTTLE],
    [t.torepos, { ...BOTTLE, az: -15, d: 238 }],
  ], { from: "go", to: "go" });

  /* « L'eau prend de la place en chauffant, » — the hot layer comes down, the water swells on « place » */
  st(t.place - 0.7, 1.3, { warm: 0.62 }, "sine.inOut"); // a gradient, hot on top, cold below (never one red fill)
  st(t.place - 0.15, 0.8, { swell: 1 }, "sine.inOut");
  /* « …et ne se laisse pas écraser. » — the piston comes down and stops dead on the water (model: at 0.8) */
  st(t.ecraser - 0.64, 0.8, { press: 1 }, "none");
  punch(t.ecraser, 0.06);
  jolt(t.ecraser + 0.02, 0.35);
  /* « Deux cents litres chauffés : environ trois litres de plus. » */
  keyFigure(tl, { at: t.deuxcents - 0.15, hideAt: t.environ - 0.2, value: 200, unit: "litres", kicker: "Ton ballon", tone: "ink" });
  st(t.environ - 0.15, 0.5, { press: 0 }, "sine.inOut");
  // the paint comes back as the camera leaves the tank (X-ray only to look inside): the heat band shows, plein
  st(t.environ, 0.6, { skin: 0.8, room: 0.4 }, "sine.inOut");
  st(t.environ, 0.3, { bottle: 1 }, "sine.out");
  st(t.trois, 0.85, { litres: 3 }, "none");
  keyFigure(tl, { at: t.trois - 0.12, hideAt: t.torepos - 0.3, count: 0.3, value: 3, prefix: "≈ ", unit: "litres de plus", kicker: "Après la chauffe", tone: "signal" });

  /* ───────────── AT REST — the valve cut open in the room, its spring holding ───────────── */
  cut(t.torepos, SET.SCENE, VALVE, {
    ...STAGED, skin: 1, room: 0.4, heat: 1, warm: 1, swell: 0, press: 0, bottle: 0, section: 1, lift: 0, lever: 0,
    flow: 0, back: 0, jet: 0, drop: 0, drip: 0, bead: 0, tartre: 0, lit: 0, litRobinet: 0, litClapet: 0, litSoupape: 0,
    mood: 0, bar: 6.3,
  });
  st(t.torepos, t.tozero - t.torepos, { bar: 6.75 }, "none"); // red (≥ 6.8) is act 3's, on « Sept bars »
  path([
    [t.torepos, VALVE],
    [t.sept + 0.2, { az: -25, d: 60 }],
    [t.aubout + 0.1, { az: -22, d: 54, ty: 58, shift: -60, side: -40 }],
    [t.rien - 0.1, END],
    [t.tozero, { ...END, d: 40, az: -21 }],
  ], { from: "go", to: "go" });
  // (no chip-ressort: the figure's kicker names it, « Le ressort tient » — a chip would share the top slot with it)
  keyFigure(tl, { at: t.sept - 0.15, hideAt: t.aubout - 0.05, value: 7, count: 0.4, unit: "bars", kicker: "Le ressort tient", tone: "veille" });
}
