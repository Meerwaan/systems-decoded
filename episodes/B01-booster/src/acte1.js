// 01 · MENACE — accroche, promesse, scene (0 → « Alors… », `toopen`). B01 booster de batterie.
//
// THE HOOK (0 → `boite`). The first frame (POSE0 / FIRST): the dead lead battery in X-ray at the centre of the open bay,
// the red clamp on its + post, the frosted wing in front. It moves BY ITS SUBJECT from frame 1: the dead marks on the
// posts beat twice, slow (the second lands on « morte »), the frost grows on the lid and the wing (0.8 → 1), your breath
// crosses low in the cold air; the camera pushes in on a ramp (glide). On « vide » the pale gauge rises: not empty.
// THE PROMISE. A cut: the booster raised in your gloved hand (« une boîte qui tient dans ta main »), then one pull-back
// by ratio to the whole frosted car (« …redémarre ta voiture »). A cut: the battery close, alone — its own feeble red
// current leaves the + post and stalls on « quoi ».
// THE SCENE (the second hook, a change every 1 to 3 s): the dash (7:52, the warning light) → the key turns → a cut to
// the starter in X-ray, the pinion in the ring gear, cranking slower and slower → « clic »: it stops, the pinion drops
// out → a cut to the dash: on « rien » every light dies → a cut to the + post: the lead unrolls, the red clamp rides in
// and bites on « plus » → a cut over the bay: the black clamp lifts and hesitates between the − post and the earth eye,
// the booster whole on the wing. Act 2 cuts on `toopen`.
// The header: `clock` runs in real time (−75 → ≈ −56 s); `volts` 12,4 → 4,2 (the dive) → 8 (cranking) → 12,4 at rest.
import { setAct } from "@kit/overlay.js";
import { glide } from "@kit/direct.js";
import { SET, POSE0, VIEW, STAGED } from "./world.js";

/* ── the poses (VIEW and the sets' journals, adjusted on the act's planches) ── */
const CLOSE = { dof: 8 };
// the hook's push: the same picture, a little closer and turned toward the wing
const HOOK_IN = { ...POSE0, d: 92, az: -53, el: 22, shift: -40 }; // retouche 09/12: d 97 → 92, a push that never sits still // the battery bigger, the dark hinge pushed to the corner
// the booster in your hand, the frosted car behind
// retouche vendeur 10/12: a packshot — the booster big (≈ 60 % of the width), three quarters, low, the frosted car blurred
// behind it, its LED alive; the lens orbits it slowly (az −58 → −44, el ≤ 12: at az −36…−40 the sun burns its top)
const HELD = { ...VIEW.held, ...CLOSE, d: 78, az: -58, el: 7, fov: 30, shift: 40, side: 0 };
const HELD_END = { ...HELD, d: 70, az: -44, el: 11 };
// the whole car, frosted, bonnet open, low sun behind (lit with fx 110, fs 260)
const CAR = { ...VIEW.car, d: 1250, side: 90 };
const CAR_IN = { ...CAR, d: 1130, az: -42 };
// the battery alone, close: its gauge, its + post, the red trickle
const BATT = { ...POSE0, ...CLOSE, d: 78, az: -40, el: 20, fov: 40, shift: -20 };
const BATT_IN = { d: 70, az: -36 };
// inside: the cluster, then the key
const DASH = { ...VIEW.dash, shift: 200 }; // the cluster above the captions
const DASH_IN = { ...DASH, d: 46 }; // retouche 09/12: a firmer push (8,5–10,5 s was a still range)
const KEY = VIEW.key;
// the starter and the ring gear in X-ray — retouche 09/12: from further and more from the side, the whole ring and its
// teeth over the starter and its pinion (at VIEW.starter the black body filled the frame, the ring out of it)
const STARTER = { ...VIEW.starter, tx: 3, ty: 46, tz: 30, d: 115, az: 28, el: 14, shift: 70, dof: 0 };
const STARTER_IN = { ...STARTER, d: 100, az: 34 };
// « Plus rien »: the dash again, from a hair further
const DARK = { ...DASH, d: 70, az: 86 };
// the + post, the red clamp
const PLUS = VIEW.plus;
const PLUS_IN = { ...VIEW.plus, d: 40, az: -38 };
// over the bay: the black clamp hesitating, the booster whole
// retouche 09/12: from the rear-right, high and close — the black clamp hangs over the frosted battery lid (black on
// pale: at az −24 it was dark on the dark head, and small), the − post under it, the red clamp on +
const DOUBT = { ...VIEW.doubt, tx: -16, ty: 96, tz: 38, d: 85, az: 122, el: 48, fov: 38, shift: 60 };
const DOUBT_IN = { ...DOUBT, d: 76, az: 128 };

// the light: what it stands around
const L_BATT = { fx: -30, fy: 78, fz: 44, fs: 90 };
const L_HELD = { fx: -96, fy: 118, fz: 140, fs: 120 };
const L_CAR = { fx: 110, fy: 70, fz: 0, fs: 260 };
const L_DASH = { fx: 112, fy: 95, fz: 30, fs: 60 };
const L_STARTER = { fx: 9.6, fy: 40, fz: 28, fs: 45 };
const L_PLUS = { fx: -39, fy: 82, fz: 49, fs: 40 };
const L_DOUBT = { fx: -14, fy: 90, fz: 50, fs: 90 };

export default function acte1({ D }) {
  const { tl, st, shot, cut, punch, chip } = D;
  const t = D.times({
    choc: "choc", vide: "vide", boite: "boite", redemarre: "promesse:redémarre", voiture: "promesse:voiture",
    mais: "promesse:mais", quoi: "quoi", scene: "scene", tournes: "scene:tournes", cle: "cle", demarreur: "scene:démarreur",
    traine: "traine", clic: "clic", plusrien: "scene:plus", rien: "scene:rien", pince: "pince", plus: "plus",
    et: "scene:et", noire: "noire", ou: "scene:où", toopen: "toopen", gel: "gel", retard: "scene:retard", pas: "scene:pas",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  // No label waits on screen: every chip of the page is hidden from the first frame; each act shows its own.
  document.querySelectorAll("#root .chip--live").forEach((el) => tl.set(el, { opacity: 0 }, 0));

  // the story's clock, in real time to « Alors… »
  st(0, t.toopen, { clock: -75 + t.toopen }, "none");

  /* ── ACCROCHE · « Ta batterie est morte. Pourtant, elle n'est pas vide. » ── */
  const cBoite = t.boite - 0.15;
  shot(0, cBoite, HOOK_IN, glide(2.8, 1.0)); // rushing from frame 1, still moving on the cut: no frozen end
  // retouche 09/12 (qa: motion 1,5 in the first half-second): the frost WINS at sight in 0.7 s, then creeps on
  st(0, 0.7, { frost: 0.96 }, "power2.out");
  st(0.7, cBoite - 0.7, { frost: 1 }, "sine.inOut");
  st(0, 1.6, { breath: 1 }, "power1.out"); //        your breath crosses the cold air, fast from frame 1
  // the dead marks: a first quick beat from frame 1, then the slow one that lands on « morte », then two more
  st(0, 0.14, { dead: 0.2 }, "power2.out");
  st(0.14, 0.24, { dead: 1 }, "power2.out");
  st(0.38, Math.max(0.05, t.choc - 0.3 - 0.38), { dead: 0.3 }, "sine.inOut");
  st(t.choc - 0.3, 0.3, { dead: 1 }, "power2.out");
  st(t.choc + 0.55, 0.4, { dead: 0.35 }, "sine.inOut");
  st(t.choc + 0.95, 0.45, { dead: 1 }, "sine.inOut");
  punch(t.choc, 0.06);
  st(t.vide - 0.15, 0.6, { charge: 0.55 }, "power2.out"); // « pas vide »: the gauge rises

  /* ── PROMESSE · « Et une boîte qui tient dans ta main… redémarre ta voiture. » ── */
  // you 0.2 (retouche 09/12): at 1 your glass arm and head passed as a blurred ghost at the top of the frame; the glove
  // is hidden under the box from this height anyway
  // retouche vendeur 10/12: the cut finds it already raised (lift 0.82: the whole rise from the wing smeared into a blur at
  // 4,2 s) — it finishes rising in the hand, the LED live, while the lens orbits
  cut(cBoite, SET.CAR, HELD, { ...STAGED, ...L_HELD, you: 0.3, lift: 0.82, cable: 0, clamp: 0, doubt: 0, black: 0, live: 1, charge: 0.55, dead: 1, frost: 1, mood: 1 });
  st(cBoite + 0.02, 0.9, { lift: 1 }, "power2.out");
  shot(cBoite, t.redemarre - 0.12 - cBoite, HELD_END, "none");
  // « …redémarre ta voiture »: a cut to the whole frosted car, the booster small on its wing (you out of the picture:
  // a pull-back from your hand ran into you, a big glass mannequin)
  const cCar = t.redemarre - 0.12;
  cut(cCar, SET.CAR, CAR, { ...STAGED, ...L_CAR, you: 0, lift: 0, live: 0, cable: 0, clamp: 0, charge: 0.55, dead: 1, frost: 1, mood: 1 });
  shot(cCar, t.mais - 0.1 - cCar, CAR_IN, "sine.inOut");
  punch(t.voiture, 0.05);

  /* ── « Mais alors… il lui manque quoi ? » — the battery alone, its feeble current stalls ── */
  const cMais = t.mais - 0.1;
  cut(cMais, SET.CAR, BATT, { ...STAGED, ...L_BATT, you: 0, lift: 0, cable: 0, clamp: 0, charge: 0.55, dead: 1, trickle: 0, frost: 1, mood: 1 });
  shot(cMais, t.scene - 0.14 - cMais, { ...BATT, ...BATT_IN }, "sine.inOut");
  st(t.quoi - 0.55, 0.55, { trickle: 1 }, "power2.out");

  /* ── SCÈNE · « Matin de gel, déjà en retard. Tu tournes la clé : » ── */
  const cScene = t.scene - 0.14;
  cut(cScene, SET.CAR, DASH, { ...STAGED, ...L_DASH, cable: 0, clamp: 0, dash: 1, warn: 1, key: 0, crank: 0, pinion: 0, charge: 0.55, mood: 1 });
  const toKey = t.tournes - 0.3; // a slow glide from the cluster down to the key (≈ 1.5 s: far under a quarter turn a second)
  shot(cScene, toKey - cScene, DASH_IN, "sine.inOut");
  shot(toKey, t.demarreur - 0.12 - toKey, KEY, "sine.inOut");
  st(t.cle - 0.12, 0.3, { key: 1 }, "power2.out");
  // retouche 09/12 (still range 8,5–10,5): the warning light beats twice, slow, on « gel » and on « retard »
  for (const w of [t.gel, t.retard]) {
    st(w - 0.12, 0.22, { warn: 0.1 }, "power2.in");
    st(w + 0.1, 0.35, { warn: 1 }, "power2.out");
  }

  /* ── « le démarreur traîne, puis clic. » ── */
  const cStarter = t.demarreur - 0.12;
  cut(cStarter, SET.CAR, STARTER, { ...STAGED, ...L_STARTER, skin: 0, cable: 0, clamp: 0, key: 1, pinion: 1, crank: 0, mood: 1 });
  shot(cStarter, t.clic - cStarter + 0.5, STARTER_IN, "sine.inOut");
  st(cStarter, t.clic - cStarter, { crank: 1.6 }, "sine.out"); // it turns, slower and slower (retouche: 0.8 read still)
  st(cStarter + 0.05, 0.25, { volts: 4.2 }, "power2.out"); //      the dive
  st(cStarter + 0.4, 0.6, { volts: 8 }, "sine.inOut"); //          cranking without help
  st(t.clic - 0.02, 0.15, { pinion: 0 }, "power2.in"); //          « clic »: it drops out
  punch(t.clic, 0.06);

  /* ── « Plus rien. » — every light of the dash dies ── */
  const cDark = t.plusrien - 0.12;
  cut(cDark, SET.CAR, DARK, { ...STAGED, ...L_DASH, cable: 0, clamp: 0, skin: 1, pinion: 0, key: 0, dash: 1, warn: 1, volts: 12.4, mood: 1 });
  shot(cDark, t.pince - 0.12 - cDark, { ...DARK, d: 64 }, "sine.inOut");
  st(t.rien - 0.05, 0.25, { dash: 0, warn: 0 }, "power2.in");

  /* ── « Pince rouge sur le plus. » ── */
  const cPlus = t.pince - 0.12;
  cut(cPlus, SET.CAR, PLUS, { ...STAGED, ...L_PLUS, cable: 0, clamp: 0, doubt: 0, black: 0, dash: 0, warn: 0, charge: 0.55, mood: 1 });
  shot(cPlus, t.et - 0.12 - cPlus, PLUS_IN, "sine.inOut");
  st(cPlus + 0.05, t.plus - 0.3 - cPlus, { cable: 1 }, "sine.inOut"); // the lead unrolls, the clamp rides in
  st(t.plus - 0.22, 0.22, { clamp: 1 }, "power3.in"); //                 …and bites on « plus »
  chip("chip-plus", null, 110, 520, t.pince, t.et - 0.26); // fixed, top left: on the post it covered the − ring

  /* ── « Et la noire… pas n'importe où. » ── */
  const cDoubt = t.et - 0.12;
  cut(cDoubt, SET.CAR, DOUBT, { ...STAGED, ...L_DOUBT, cable: 1, clamp: 1, doubt: 0, black: 0, dash: 0, warn: 0, charge: 0.55, mood: 1 });
  shot(cDoubt, t.toopen - cDoubt, DOUBT_IN, "sine.inOut");
  st(t.noire - 0.2, 1.1, { doubt: 1 }, "sine.inOut"); // it lifts, and hesitates
  // retouche 09/12: the hesitation is a gesture — it leans toward the engine's eye, comes back over the − post, leans
  // again, and is back over the battery on the cut (black 0: acte2's cut finds it as it was)
  const lean = [[t.pas - 0.15, 0.4, 0.22], [t.pas + 0.3, 0.4, 0.03], [t.pas + 0.7, 0.35, 0.15]];
  for (const [at, dur, v] of lean) st(at, dur, { black: v }, "sine.inOut");
  st(t.pas + 1.05, Math.max(0.05, t.toopen - 0.03 - (t.pas + 1.05)), { black: 0 }, "sine.inOut");
  punch(t.ou, 0.05);
}
