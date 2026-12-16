// 03 RÉPONSE — zero, reponse (tozero → toverdict). docs/077-actes.md « acte3.js », docs/077-actes-maj.md (it wins).
//
// « Zéro. Batterie pleine. » : the phone's screen turns 100 % under the giant 0. « Seul dans la prise, » : the cable's end
// slides off the phone and falls down the table's front; the camera dives along it to the charger, alone in its socket, which
// turns to X-ray glass. « …un dixième de watt » : the current thins to a thread under the giant 0,1. Then the heart, OPEN
// (explode 0.35: the shell off, the trio seated on its board): the controller lights on « change », the ear's band takes the
// sound in; « Un paquet. Une pause. Un paquet. » beaten by hand (burst 0, gate on the words, the band's pauses lit on
// « pause »); « Cette cadence » : the packets run on their own (burst 1, ring 2.5 /s), the first veille ring leaves the shell.
// THE CLIMAX (point 7: the biggest, most mobile, most lit shot of the film): the windings in very close up, pulled together on
// « tirent », thrown apart on « poussent », the core trembling on « noyau »; on « vibre » the camera recoils (jolt) and the
// rings cross the shell into the bedroom. fin.js cuts at toverdict.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { SET, VIEW, STAGED, BENCHED } from "./world.js";

const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/* ── the poses ── */
// the phone on its table, the screen LOW in the frame (the giant 0 above it), its port end and the cable's plug in the frame:
// the plug slides off on « Seul » (the same shot), the camera turning toward the port end
const PHONE_A = { ...VIEW.phone, ...T(27.5, 50.5, 30.5), d: 48, az: -26, el: 50, shift: -220, dof: 6 };
const PHONE_B = { ...PHONE_A, ...T(23, 50.5, 31.5), d: 44, az: -32, el: 48 };
// « Seul dans la prise » : the charger alone in its socket (VIEW.alone, a touch higher: the 0,1 above it, the shell clear
// of the captions), plain first, then X-ray glass to see the thread inside
const ALONE = { ...VIEW.alone, d: 29, az: -46, shift: -160 };
// (retouche 15/12) « Seul » : a cut in on the phone's port end, the plug sliding off toward the table's edge (in the wide
// shot of the phone it did not read at 270 px)
// the plug runs from the port (20.65, 50.45, 30) to the table's corner (14, 50, 40): framed on the middle of its run, from above
const PORT = { ...VIEW.phone, ...T(17.3, 50.5, 35), d: 30, az: -10, el: 50, shift: 60, dof: 0 };
const ALONE2 = { ...VIEW.alone, d: 26, az: -32, el: 12, shift: -160 };
// the heart, open (explode 0.35): the trio on its board under the ear's band (maj 3: d 18, shift −120), then nearer the
// transformer, swinging toward the climax's side so the cut in is on the same axis
const LIGHT = { fx: 0.75, fy: 20.5, fz: 2.3, fs: 10 };
const TRIO_A = { ...VIEW.trio, d: 20, az: 10, el: 24, shift: -140 };
const TRIO_B = { ...VIEW.trio, d: 18.6, az: 17, el: 22, shift: -140 };
const TRIO_C = { ...VIEW.trio, ...T(0.8, 20.3, 2.2), d: 16.8, az: 24, el: 20, shift: -140 };
const TRIO_D = { ...VIEW.trio, ...T(0.78, 20.6, 2.22), d: 14.2, az: 30, el: 18, shift: -100 };
// THE CLIMAX: the two windings and the core, very close (CLOSE), turning round them all along the sentence
// (retouche 15/12: d +18 % and shift −90 → −20 — the bottom of the windings ran under the captions from 47.2 to 48.9)
const CLIMAX_A = { ...VIEW.climax, d: 11, az: 36, el: 17, shift: 10 };
const CLIMAX_B = { ...VIEW.climax, d: 9.7, az: 27, el: 13, shift: 10 };
const CLIMAX_C = { ...VIEW.climax, d: 9.2, az: 20, el: 16, shift: 20 };
const OUT = { ...VIEW.climaxOut, d: 20, shift: -60 }; // one step back, not two: the charger stays big as the ring leaves it

export default function acte3({ D }) {
  const { tl, st, now, cut, path, jolt } = D;
  const t = D.times({
    tozero: "tozero",
    zero: "zero:zéro",
    pleine: "zero:pleine",
    seul: "zero:seul",
    prise: "zero:prise",
    dixieme: "zero:dixième",
    reponse: "reponse",
    change: "reponse:change",
    paquet: "reponse:paquet",
    pause: "reponse:pause",
    paquet2: "reponse:paquet#2",
    cette: "reponse:cette",
    entends: "reponse:l'entends",
    bobines: "reponse:bobines",
    tirent: "reponse:tirent",
    poussent: "reponse:poussent",
    noyau: "reponse:noyau",
    trigger: "trigger",
    toverdict: "toverdict",
  });
  const END = t.toverdict; // fin.js cuts here (50.49)
  setAct(tl, 3, t.tozero);

  /* ── « Zéro. Batterie pleine. » : the phone, the bedroom lit; acte2b's glide ended on it (the raccord) ── */
  cut(t.tozero, SET.SCENE, PHONE_A, {
    ...STAGED, mood: 0, see: 0, explode: 0, flow: 0.3, chop: 1, gate: 1, burst: 0, buzz: 0, heart: 0,
    wake: 0, charge: 99, screen: 1, reach: 0, touch: 0, pull: 0, hot: 0, smoke: 0, cable: 1, unplug: 0,
    ring: 60, whine: 0, ear: 0, cad: 0, gaps: 0,
  });
  now(t.zero, { charge: 100 }); // 99 → 100 on the word (the header's « Pleine » too)
  keyFigure(tl, { at: t.zero + 0.14, hideAt: t.seul - 0.16, value: 0, from: 3, count: 0.2, unit: "seconde", kicker: "Batterie pleine dans", tone: "veille" });
  const toAlone = t.prise - 0.14; // 38.86, before « la prise »: the charger alone lands on the words
  st(t.seul - 0.1, toAlone - t.seul + 0.1, { unplug: 0.45 }, "sine.inOut"); // the plug slides off the phone, to the table's edge
  st(toAlone, 0.32, { unplug: 1 }, "power2.in"); // …and drops: the cable falls slack at the charger
  const toPort = t.seul - 0.1; // the figure is gone (hideAt seul − 0.16)
  path([[t.tozero, PHONE_A], [toPort, PHONE_B]], { from: "go", to: "go" });
  cut(toPort, null, PORT);
  path([[toPort, PORT], [toAlone, { d: 28, az: -14 }]], { from: "go", to: "go" });

  /* ── « …dans la prise, » : the charger alone in its socket, plain, then glass ── */
  cut(toAlone, null, ALONE);
  path([[toAlone, ALONE], [t.reponse - 0.13, ALONE2]], { from: "go", to: "go" });
  st(toAlone + 0.12, 0.4, { see: 1 }, "sine.inOut"); // the shell turns to glass: the thread inside
  now(toAlone, { screen: 0.5 });

  /* ── « …la loi ne lui laisse qu'un dixième de watt. » ── */
  keyFigure(tl, { at: t.dixieme - 0.14, hideAt: t.reponse - 0.21, value: 0.1, from: 0, count: 0.3, decimals: 1, unit: "watt", kicker: "Seul, la loi : au plus", tone: "veille" });
  st(t.dixieme, 0.5, { flow: 0.03 }, "sine.out"); // a thread

  /* ── « Alors il change de rythme. » : the heart, open — the trio seated on its board, under the ear's band ── */
  const toHeart = t.reponse - 0.13; // 41.70, in the breath after « watt »
  cut(toHeart, SET.SCENE, TRIO_A, {
    ...BENCHED, ...LIGHT, explode: 0.35, see: 1, room: 0.3, flow: 0.15, chop: 1, gate: 1, burst: 0, buzz: 0, heart: 0,
    whine: 0, charge: 100, screen: 0.5, cable: 1, unplug: 1, ear: 0, cad: 0, gaps: 0,
  });
  path([
    [toHeart, TRIO_A],
    [t.paquet, TRIO_B],
    [t.paquet2, TRIO_C],
    [t.bobines - 0.14, TRIO_D],
  ], { from: "go", to: "go" });
  st(t.change - 0.2, 0.25, { ear: 1 }, "sine.out"); // the band « TON OREILLE », the switching beyond it (MUET)
  st(t.change, 0.35, { heart: 1 }, "power2.out"); // the controller changes the rhythm
  st(t.change + 0.1, 0.6, { cad: 1 }, "sine.inOut"); // the tight wave leaves « MUET » and becomes packets in the band

  /* ── « Un paquet. Une pause. Un paquet. » : beaten by hand ── */
  now(t.paquet - 0.3, { gate: 0 }); // the switching stops: the first silence before the first packet
  st(t.paquet - 0.3, 0.2, { buzz: 0.6 }, "sine.out");
  st(t.paquet - 0.04, 0.06, { gate: 1 }, "power3.out"); // a packet: the tab lights, the bars run, the windings tug
  st(t.paquet - 0.04, 0.38, { ring: 61 }, "none"); // the band's packets scroll by one
  st(t.paquet + 0.32, 0.08, { gate: 0 }, "power2.in"); // …and nothing: everything freezes
  st(t.pause, 0.16, { gaps: 1 }, "power2.out"); // the pause lights in the band
  st(t.paquet2 - 0.3, 0.2, { gaps: 0 }, "sine.inOut");
  st(t.paquet2 - 0.04, 0.06, { gate: 1 }, "power3.out");
  st(t.paquet2 - 0.04, 0.38, { ring: 62 }, "none");
  st(t.paquet2 + 0.34, 0.08, { gate: 0 }, "power2.in");

  /* ── « Cette cadence, tu l'entends. » : the packets run on their own; the first veille ring leaves the shell ── */
  const run = t.cette - 0.04;
  now(run, { burst: 1, gate: 1 });
  st(run, END - run, { ring: 62 + 2.5 * (END - run) }, "none"); // ≈ 2.5 packets a second, to the verdict
  st(run, 0.3, { whine: 0.6 }, "sine.out"); // d ≥ 14 here: no ring reaches the lens
  st(t.entends + 0.36, 0.24, { ear: 0 }, "sine.in"); // the band is gone before the cut

  /* ── THE CLIMAX « Les bobines tirent, poussent. » ── */
  const toClimax = t.bobines - 0.14; // 47.24, in the breath after « l'entends »
  cut(toClimax, SET.SCENE, CLIMAX_A, {
    ...BENCHED, ...LIGHT, explode: 0.35, see: 1, room: 0.3, flow: 0.15, chop: 1, gate: 0, burst: 0, buzz: 1, heart: 1,
    whine: 0, charge: 100, screen: 0.5, cable: 1, unplug: 1, ear: 0, cad: 1, gaps: 0,
  });
  path([
    [toClimax, CLIMAX_A],
    [t.poussent, CLIMAX_B],
    [t.trigger, CLIMAX_C],
    [END, OUT],
  ], { from: "go", to: "go" });
  st(t.tirent - 0.03, 0.07, { gate: 1 }, "power3.out"); // the two windings pull together in one go
  D.punch(t.tirent, 0.07, { hold: 0.16, down: 0.3 }); // the one punch of the sentence: the pull is felt
  st(t.poussent - 0.03, 0.1, { gate: 0 }, "power3.out"); // …and are thrown apart
  jolt(t.poussent, 0.3, 0.35);
  D.chip("chip-bobines", null, 96, 440, t.bobines - 0.02, t.poussent + 0.42);

  /* ── « Le noyau vibre. » : the core trembles; on « vibre » the camera recoils and the rings cross into the room ── */
  st(t.noyau - 0.04, 0.06, { gate: 1 }, "power3.out");
  now(t.trigger, { burst: 1 }); // the packets again: the core trembles at their cadence, a ring born on each
  st(t.trigger + 0.12, 0.4, { whine: 1 }, "sine.out"); // the camera is past d 12 before the rings grow
  st(t.trigger, 0.8, { room: 0.7 }, "sine.inOut"); // the bedroom comes back around the charger
  jolt(t.trigger, 0.9);
  D.chip("chip-noyau", null, 96, 440, t.noyau, END - 0.2);
}
