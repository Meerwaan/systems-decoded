// 02 · AUTOPSIE — the principle and the rest (27.6 → 41.03). docs/075-actes.md « acte2b.js », 075-actes-maj.md « Go » § 2.
//
// THE PRINCIPLE, in the section, very close: the nickel pin in the brass clip, the contact point at the centre. Acte2 hands the
// macro on the lip (VIEW.point, pull 1.05, heat 0.6): the act re-lays that exact state on a cut nobody sees, and the camera
// draws back and turns until the pin and the clip read at 270 px — two XL callouts, « Pince » and « Broche », nothing else.
// « Ton courant ne s'arrête pas sur commande »: the pin slides back, the clip lets go, the last point holds and melts.
// « Donc il saute l'écart en emportant du métal »: the molten bridge stretches and bursts, THE ARC (the only neon) lights in the
// tiny gap, the droplets fly on « métal ». « Il s'éteint quand le courant s'annule »: the camera sinks under the top slot, the
// current's curve comes up there and its dot rides down to zero on `flick` — the arc dies on « s'annule ». « Cent fois par
// seconde »: the giant figure, the point cooling under it.
// THE REST: a cut to the vacuum cleaner, solid and running (« Mais ton aspirateur… »); on « moteur » its shell turns to glass
// (the film's one X-ray), the motor solid inside; the camera closes on it, the copper field coil lights on « bobine » and the
// current leaves it for the cord on « refuse »; the X-ray holds until acte3 cuts back to the solid socket (`tozero` 41.03).
//
// `flick` (ms of the story, ramps in "none"): 10/s while nothing burns (the header's « Courant » breathes), 21/s while the arc
// burns, 5/s once the curve is up — it reaches 100, a zero of the current, exactly on « s'annule », where `arc` dies.
import { anchor } from "@kit/build3d.js";
import { keyFigure } from "@kit/blocks.js";
import { VIEW, BENCHED, SET, SECTION, VAC } from "./world.js";

const L = SECTION.x; // the cut plane: the left pin, its clip, its last point

/* ── the principle (section) ── */
// handed by acte2 (its last shot ends on VIEW.point), re-laid as is
const POINT = { ...VIEW.point };
// « Pourquoi ? … Ton courant… »: drawn back and turned to profile: the whole pin (right) entering the clip's lips (left)
const PIN_CLIP = { ...POINT, tx: L, ty: 19.95, tz: -1.0, d: 8.5, az: -84, el: 5, shift: 0 };
// « …sur commande »: a step closer, from a touch higher, the point melting at the centre
const MELT = { tx: L, ty: 19.95, tz: -1.15, d: 7, az: -76, el: 9, shift: 0 };
// « Donc il saute l'écart… c'est un arc »: the arc at the centre
const ARC = { tx: L, ty: 20.0, tz: -1.2, d: 6.2, az: -70, el: 6, shift: 0 };
// « Il s'éteint quand le courant s'annule »: lower in the frame (the curve, then the figure, above y 790)
const LOW = { ...VIEW.pointLow, dof: 0 };
const LOW_END = { tx: L, ty: 20.0, tz: -0.95, d: 9.4, az: -92, el: -2, shift: -170 };

/* ── the rest (the vacuum) ── */
const VAC_WIDE = { ...VIEW.vacXray };
const VAC_MID = { ...VIEW.vacXray, d: 64, az: -28, el: 10 }; // (retouche) the motor bigger in the glass (d 96 → 64)
const COIL = { ...VIEW.coil };
const COIL_END = { tx: VAC.motor.at[0], ty: 14, tz: 28, d: 38, az: -18, el: 9, shift: 30 };

const L_CUT = { fx: L, fy: 19.8, fz: -1.3, fs: 9 };
const L_VAC = { fx: VAC.motor.at[0], fy: 14, fz: VAC.motor.at[2], fs: 60 };

export default function acte2b({ D, world, co }) {
  const { tl, st, cut, path, punch, chip } = D;
  const A = world.prise.A;
  const t = D.times({
    principe: "principe", pourquoi: "principe:Pourquoi", ton: "principe:Ton", commande: "principe:commande$",
    donc: "principe:Donc", saute: "principe:saute", emportant: "principe:emportant", metal: "principe:métal",
    arc: "principe:arc", eteint: "principe:s'éteint", annule: "principe:s'annule$", fois: "principe:fois", seconde: "principe:seconde$",
    repos: "repos", aspirateur: "repos:aspirateur", moteur: "repos:moteur", sa: "repos:Sa", bobine: "repos:bobine",
    refuse: "repos:refuse", arrete: "repos:s'arrête", tozero: "tozero",
  });
  const t0 = t.principe - 0.33; // 27.6: acte2's last frame — the same picture, the same state (a cut nobody sees)
  t.il = t.eteint - 0.16; // « Il » (the ref « principe:Il » would catch the « il » of « Donc il saute »)
  const tOff = t.annule - 0.06; // the current's zero, the arc dies: on « s'annule »
  const tRepos = t.repos - 0.11; // 36.95, in the breath before « Mais »

  /* ───────────── « Pourquoi ? » — the macro on the lip, as acte2 left it; it draws back to the pin in its clip ───────────── */
  cut(t0, SET.SCENE, POINT, {
    ...BENCHED, run: 0.1, ...L_CUT,
    pull: 1.05, explode: 0, half: 1, heat: 0.6, melt: 0, burst: 0, arc: 0, spray: 0, flick: 0, flow: 0, wear: 0, wave: 0,
  });
  path([
    [t0, POINT],
    [t.ton + 0.25, PIN_CLIP],
    [t.donc, MELT],
    [t.arc - 0.1, ARC],
    [t.il + 0.35, LOW],
    [tRepos - 0.02, LOW_END],
  ], { from: "rest", to: "go" }); // acte2's camera has settled on POINT: leave it from a stop

  // the two parts named, each pointing at its own: the clip's lip (left) and the pin (right)
  const pinMark = anchor(A.plug.parent, L, 0, -1.45); // on the left pin (x = the cut plane), near its tip: off the buttons (x < 905)
  const cPince = co.add({ title: "Pince", x: 150, y: 600, align: "start", tone: "system", anchor: A.lip });
  const cBroche = co.add({ title: "Broche", x: 880, y: 1010, align: "end", anchor: pinMark }); // (retouche) under the pin, on the dark, off the buttons
  cPince.show(tl, t.pourquoi - 0.05);
  cBroche.show(tl, t.pourquoi + 0.1);
  cPince.hide(tl, t.donc - 0.3);
  cBroche.hide(tl, t.donc - 0.3);

  /* ───────────── « Ton courant ne s'arrête pas sur commande. » — the pin backs out, the clip lets go, the point holds ───────────── */
  st(t0, t.donc - 0.5 - t0, { flick: 30 }, "none");
  st(t.ton, 0.6, { flow: 1 }, "power2.out");
  st(t.ton, t.commande - t.ton, { pull: 1.09 }, "sine.inOut"); // the last point holds (PULL.part 1.1: the header says « Un point »)
  st(t.ton + 0.3, t.commande - t.ton - 0.3, { melt: 0.4, heat: 0.9 }, "sine.inOut");

  /* ───────────── « Donc il saute l'écart en emportant du métal, c'est un arc. » ───────────── */
  st(t.donc - 0.5, t.il - (t.donc - 0.5), { flick: 93 }, "none");
  st(t.donc, t.saute - t.donc, { melt: 1, pull: 1.15, heat: 1 }, "sine.in");
  st(t.donc - 0.45, 0.3, { flow: 0 }, "power2.in"); // (retouche) the hot point is the one light from « Donc »: no veille dash with it
  st(t.saute, 0.1, { burst: 0.45 }, "power2.out"); // (retouche) a spark, not a white ball: the sheaf below makes the burst
  st(t.saute, 0.12, { spray: 0.55 }, "power2.out");
  st(t.saute + 0.1, 0.35, { burst: 0 }, "power2.in");
  st(t.saute + 0.06, 0.1, { arc: 1 }, "power2.out");
  st(t.saute + 0.12, 0.25, { melt: 0 }, "power2.out");
  st(t.emportant, t.metal + 0.05 - t.emportant, { spray: 0.8 }, "power2.out");
  st(t.saute, 0.2, { flow: 0 }, "power2.in"); // (retouche) the arc is the ONE neon: no veille dash while it burns
  punch(t.arc, 0.06, { hold: 0.2, down: 0.4 });

  /* ───────────── « Il s'éteint quand le courant s'annule, » — the curve; the arc dies at its zero ───────────── */
  st(t.il, 0.2, { wave: 1 }, "power2.out");
  st(t.il, tOff - t.il, { flick: 100 }, "none");
  st(tOff, 0.08, { arc: 0 }, "power2.in");
  st(tOff, 0.3, { spray: 0 }, "power2.in");
  st(tOff, 0.08, { flow: 0 }, "power2.in"); // the zero: nothing flows any more (the pin has left the clip)
  st(tOff + 0.04, 0.12, { wave: 0 }, "power2.in"); // gone by 35.42: the giant figure starts counting at 35.45
  st(tOff, tRepos - tOff, { pull: 1.22 }, "sine.inOut");

  /* ───────────── « cent fois par seconde. » — the giant figure; the point cools under it ───────────── */
  t.cent = t.fois - 0.13; // « cent »: the ref « principe:cent » landed on 35.2 (a.jpg: the figure over the curve)
  keyFigure(tl, {
    at: t.cent - 0.05, hideAt: tRepos - 0.3, value: 100, from: 0, count: 0.25, // it counts up to `at`: from 35.45, the curve gone
    unit: "fois par seconde", kicker: "Le courant s'annule", tone: "veille",
  });
  st(t.cent - 0.1, 0.8, { heat: 0.2 }, "sine.out");

  /* ───────────── « Mais ton aspirateur a un moteur. » — the vacuum, solid, running; its shell turns to glass on « moteur » ───────────── */
  cut(tRepos, SET.SCENE, VAC_WIDE, {
    ...BENCHED, room: 0.5, sun: 0.6, lamp: 0.8, run: 1, ...L_VAC,
    pull: 0, explode: 0, half: 0, heat: 0, melt: 0, burst: 0, arc: 0, spray: 0, flow: 0, wear: 0, wave: 0, see: 0, coil: 0,
    flick: 102,
  });
  // the vacuum runs: the current flows again, the header's « Courant » breathes (10 ms of the story a second)
  st(tRepos, t.tozero - tRepos, { flick: 143 }, "none");
  path([
    [tRepos, VAC_WIDE],
    [t.moteur + 0.2, VAC_MID],
    [t.bobine + 0.6, COIL],
    [t.tozero - 0.02, COIL_END],
  ], { from: "go", to: "go" });
  st(t.moteur - 0.18, 0.5, { see: 1 }, "sine.inOut");
  st(t.moteur + 0.4, 1.2, { fs: 30 }, "sine.inOut");

  /* ───────────── « Sa bobine refuse que le courant s'arrête. » ───────────── */
  st(t.bobine - 0.12, 0.3, { coil: 1 }, "power2.out");
  chip("chip-bobine", world.salon.A.coil, -120, -300, t.bobine - 0.05, t.arrete + 0.05);
  punch(t.bobine, 0.06, { hold: 0.18, down: 0.45 });
  st(t.refuse - 0.05, 0.5, { flow: 1 }, "power2.out");
  // the X-ray holds to the cut: acte3's cut (STAGED, see 0) is the way back to the solid — closing the shell here put the
  // camera, at d 38 from the motor, behind an opaque blur for the last half second (b1.jpg, 40.9)
}
