// 02 AUTOPSIE — principe, repos (principe − 0.12 → tozero). docs/077-actes.md « acte2b.js », docs/077-actes-maj.md.
//
// « Pourquoi, d'habitude, tu n'entends rien ? » : a cut, in the breath, from the controller to the part it drives — the
// transformer, open in the fan, the tight bars of the switching running into its windings, steady (burst 0: it chops
// without a pause), nothing around it (no ring). The camera turns slowly round it toward the lit side and sinks it low in
// the frame: « Ton oreille s'arrête vers vingt mille » — THE GIANT FIGURE, alone in the top slot, the part under it.
// « Lui découpe plus vite : silence. » — THE EAR: the band « TON OREILLE » sharp at 20 000, the tight wave beyond it, in
// « MUET »; under it the same bars, still beating. « Mais plus ta batterie se remplit, moins il donne. » — a cut, closed
// up and X-rayed: the charger, its cable, the phone; the green thread thins down the cable while the camera climbs it to
// the phone. acte3 cuts at tozero (36.80).
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, BENCHED } from "./world.js";

const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/* ── the poses ── */
// the transformer in the fan (world.js VIEW.transformer: az +15, the rear shell kept out of the frame), turning slowly
// toward the key light (−x), then sinking low in the frame under the giant figure (the part in y ≈ 800–1160)
const TRANS_A = { ...VIEW.transformer, d: 12, az: 22, el: 26, shift: 120, dof: 0 };
const TRANS_B = { az: 15, el: 24, d: 11.6 };
const LOW_A = { ...VIEW.transformerLow, d: 16.5, az: 8, el: 30, shift: 0 };
const LOW_B = { az: -5, el: 25, d: 15.8 };
// up the bars to the part that chops them (raccord on the bars): the transistor LOW in the frame, its bars running DOWN
// into the transformer, nothing of the current behind the ear's band
// (retouche 15/12: az −34 → −72, along the wall — from the front the socket plate and the skirting stood light grey behind
// « TON OREILLE »; along the wall the band stands on the dark of the room, the bars still running down)
const TR_A = { ...VIEW.transistor, d: 12, az: -72, el: 12, shift: -20, dof: 0 };
const TR_B = { az: -66, el: 14, d: 11.4 };
const TR_C = { az: -61, el: 16, d: 11 };
// closed up, X-rayed (see 1): the phone that fills, the green thread arriving down the cable (raccord on the current)
const PH_A = { ...VIEW.xray, ...T(25, 49, 31), d: 38, az: -36, el: 28, fov: 36, shift: -60, dof: 0 };
const PH_B = { az: -27, el: 31, d: 34 };
// back down the cable to the charger that gives (raccord on the cable): the X-rayed shell, the thread thinning
const XR_A = { ...VIEW.xray, ...T(0.5, 20.5, 3.5), d: 22, az: -38, el: 13, fov: 36, shift: 0, dof: 0 };
const XR_B = { az: -28, el: 18, d: 19.5 };

export default function acte2b({ D }) {
  const { tl, st, cut, path, punch } = D;
  const t = D.times({
    principe: "principe",
    rien: "principe:rien",
    oreille: "principe:oreille",
    vingt: "principe:20",
    seconde: "principe:seconde",
    lui: "principe:lui",
    vite: "principe:vite",
    silence: "principe:silence",
    repos: "repos",
    batterie: "repos:batterie",
    moins: "repos:moins",
    donne: "repos:donne",
    tozero: "tozero",
  });
  const IN = t.principe - 0.12; // 27.49, in the breath before « Pourquoi » (acte2 ends here)
  const OUT = t.tozero; // 36.80, acte3 cuts here
  const toTransistor = t.lui - 0.12; // 31.84, in the breath before « Lui » (the figure has gone at 31.80)
  const toRepos = t.repos - 0.12; // 34.31, in the breath after « silence »
  const toCharger = t.moins - 0.14; // 35.70, in the breath before « moins »

  /* ── « Pourquoi, d'habitude, tu n'entends rien ? » : the part the controller drives, chopping, mute ── */
  cut(IN, SET.SCENE, TRANS_A, {
    ...BENCHED, explode: 1, see: 0, flow: 0.4, chop: 1, gate: 1, burst: 0, buzz: 0, heart: 0.6, whine: 0, charge: 99,
  });
  path([
    [IN, TRANS_A],
    [t.rien + 0.1, TRANS_B],
    [t.oreille + 0.15, LOW_A], // the part sinks under the slot before the figure comes in (29.54)
    [toTransistor, LOW_B],
  ], { from: "go", to: "go" });

  /* ── « Ton oreille s'arrête vers vingt mille vibrations par seconde. » : the giant figure, alone in the top slot ── */
  keyFigure(tl, {
    at: t.vingt - 0.14, hideAt: toTransistor - 0.04, value: 20000, count: 0.5,
    unit: "vibrations par seconde", kicker: "Ton oreille s'arrête vers", tone: "ink",
  });
  // (retouche 15/12) the bars rose up the slot behind the « 20 000 »: the current thins to a thread while the figure is
  // there (it leaves the zone to the figure alone), and comes back on the cut to the transistor
  st(t.vingt - 0.5, 0.36, { flow: 0 }, "sine.inOut");
  D.now(t.vingt - 0.14, { chop: 0 }); // the tight bars off under the figure (on its first frame, the transformer seen steady)

  /* ── « Lui découpe plus vite : silence. » : up the bars to the transistor; the ear, the switching beyond its band, MUET ── */
  // (retouche 15/12) the light's pool on the transistor, small: the socket plate and the skirting behind the ear's band
  // were left in the dark (they read light grey behind « TON OREILLE »); BENCHED comes back with the next cut (34.31)
  cut(toTransistor, null, TR_A, { flow: 0.4, chop: 1, room: 0.08, fx: 2.0, fy: 24.0, fz: 5.6, fs: 5 });
  path([
    [toTransistor, TR_A],
    [t.silence, TR_B],
    [toRepos, TR_C],
  ], { from: "go", to: "go" });
  st(t.lui + 0.09, 0.25, { ear: 1, cad: 0, gaps: 0 }, "sine.out");
  punch(t.silence, 0.06);
  st(toRepos - 0.31, 0.24, { ear: 0 }, "sine.in"); // gone before the cut

  /* ── « Mais plus ta batterie se remplit, » : closed, X-rayed, the phone filling, the thread arriving ── */
  cut(toRepos, SET.SCENE, PH_A, {
    ...BENCHED, explode: 0, see: 1, room: 0.6, screen: 1, charge: 99, flow: 1, chop: 1, gate: 1, burst: 0, buzz: 0, heart: 0,
  });
  path([[toRepos, PH_A], [toCharger, PH_B]], { from: "go", to: "go" });
  st(t.batterie, t.moins - t.batterie, { charge: 99.4 }, "sine.inOut"); // never 99.5: the screen would read 100 before « Zéro »

  /* ── « …moins il donne. » : back down the cable to the charger, the thread thins ── */
  cut(toCharger, null, XR_A);
  path([[toCharger, XR_A], [OUT, XR_B]], { from: "go", to: "go" });
  st(t.batterie + 0.4, t.donne + 0.25 - t.batterie - 0.4, { flow: 0.3 }, "sine.inOut");
  punch(t.donne, 0.06, { hold: 0.12, down: 0.34 }); // relaxed before the cut (36.80)
}
