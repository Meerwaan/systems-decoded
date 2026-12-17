// 02 AUTOPSIE — ouvre, eclate (toopen → principe − 0.12). docs/077-actes.md « acte2.js », docs/077-actes-maj.md.
//
// « Alors… » : the charger whole, plain, three quarters, on the lamp's pool, almost still (a 6 % push); the rings of the
// whine die out, the bedroom recedes around it (room 0.3, never black). « …on l'ouvre » : on the word, the cascade along
// the pins' axis (+z) — the rear shell first, then the port, then the inside one part after the other (explodeOf: each
// in power3.out, the global tween linear) — while the camera rises and swings round so the fan opens DOWN the vertical
// frame, every part in the band 440–1240 (the rear shell kept above the captions). No current during the cascade
// (flow 0): solid parts on their own, nothing green but what changes state. Then ONE glide through the parts the voice
// names: the bridge (the wave turns straight there: flow comes on), the transistor (« découpe »: chop), along its bars
// to the transformer, and down to THE CONTROLLER, lit on « cœur ». acte2b cuts at principe − 0.12.
import { setAct } from "@kit/overlay.js";
import { SET, VIEW, STAGED, BENCHED } from "./world.js";

const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/* ── the poses ── */
// « Alors… »: VIEW.whole (act 1 arrives on it), and the same, 6 % nearer and turned a touch: the calm before the word
const WHOLE = VIEW.whole;
// (retouche 15/12: el 16 → 28 — from higher, the rear shell leaving along +z falls DOWN and out of the frame instead of
// flying at the lens, blurred, under « ON L'OUVRE »)
const WHOLE2 = { ...WHOLE, d: 27, az: -34, el: 44 }; // passe 4: nearer, and from higher (el 32 → 44): the rear shell drops out under the caption, never flies blurred across it
// the fan, once the cascade is out: from above and nearly square to the axis, so the parts fall down the frame; the
// inside on ≈ 80 % of the width, the rear shell low (no caption between « l'ouvre » and « Le secteur »)
// (retouche 15/12: d 38 → 30, the parts were ≈ 5 % of the width each; az −8 → −28: swinging to −8 brought the rear shell back
// to the middle of the frame — kept round at −28 it leaves bottom right and stays out)
// (retouche 2, 15/12: the transformer in the middle of the fan, the parts grown, the rear shell dropping out — plan.js EXPLODE.
// Seen three quarters and lower (el 30), centred on the fan; it opens wide (FAN_W, d 40) then the camera pushes in on it (FAN).)
// (passe 4: side −35 → −15 — the fan between the 53 px crop and x 905)
const FAN_W = { ...VIEW.exploded, ...T(-1.3, 21.5, 6.2), d: 40, az: -27, el: 31, fov: 30, shift: 100, side: -15, dof: 0 };
const FAN = { ...FAN_W, d: 37, az: -23, el: 29 };
// the parts the voice names (world.js, set by the decor on its planches)
// a dive from the fan to the bridge measured 100 °/s and smeared the frame: cut in on it instead (the same part, the
// same side), and glide slowly while the wave turns straight there; then cut to the transistor in the breath
const BRIDGE_IN = { ...VIEW.bridge, d: 15.4, az: -5, el: 22 }; // passe 4: the parts grew (plan.js EXPLODE), the close-ups step back
const BRIDGE = { ...VIEW.bridge, d: 13.1, az: -15, el: 19 };
const TRANSISTOR_IN = { ...VIEW.transistor, d: 14, az: -48, el: 18 };
// (passe 4: aimed between the transistor and the transformer, a step back: the chopped pulses leave its middle pin and run
// to the primary INSIDE the frame, not out by its bottom edge)
const TRANSISTOR = { ...VIEW.transistor, ...T(1.6, 21.6, 5.6), d: 14, az: -40, el: 24, shift: 0, side: 0, dof: 6 };
// along the tight bars, from the transistor toward the transformer (« des dizaines de milliers de fois par seconde »)
const BARS = { ...VIEW.transistor, ...T(-1.2, 22.75, 6.9), d: 13, az: -18, el: 20, shift: 420, side: 60 }; // retouche: the transformer above the captions (22.6)
const TRANSFORMER = { ...VIEW.transformer, shift: 200 }; // retouche: its windings above the captions
const HEART = { ...VIEW.heart, d: 9.5, az: -22 }; // 37° from the transformer, not 45
const HEART2 = { ...VIEW.heart, d: 10.3, az: -28, el: 33 }; // the same way round, a touch back: the chip and its track

export default function acte2({ D, world }) {
  const { tl, st, now, cut, path, punch } = D;
  const A = world.chargeur.A;
  const t = D.times({
    toopen: "toopen",
    ouvre: "explode",
    secteur: "eclate:secteur",
    redresse: "eclate:redressé",
    transistor: "eclate:transistor",
    decoupe: "eclate:découpe",
    milliers: "eclate:milliers",
    transfo: "eclate:transformateur",
    commandes: "eclate:commandes",
    coeur: "eclate:cœur",
    controleur: "eclate:contrôleur",
    principe: "principe",
  });
  const END = t.principe - 0.12; // acte2b cuts here (27.49), in the breath before « Pourquoi »
  setAct(tl, 2, t.toopen);

  /* ── « Alors… » : the cut is invisible (act 1 hands VIEW.whole over, the bedroom lit, the rings beating) ── */
  cut(t.toopen, SET.SCENE, WHOLE, {
    ...STAGED, see: 0, explode: 0, flow: 0, chop: 0, gate: 1, burst: 1, heart: 0, buzz: 0,
    whine: 1, mood: 1, cable: 1, unplug: 0, reach: 0, touch: 0, pull: 0, hot: 0, smoke: 0, dread: 0, charge: 99,
  });
  st(t.toopen, 0.45, { ring: "+=1.1" }, "none"); // the last rings run out as they fade (never frozen)
  st(t.toopen + 0.12, 0.3, { whine: 0 }, "power2.out"); // the silence of the sentence
  st(t.toopen + 0.1, 0.4, { mood: 0 }, "sine.inOut"); // frank: the rings are gone before the grade has turned
  const back = { room: BENCHED.room, lamp: BENCHED.lamp, street: BENCHED.street, screen: BENCHED.screen, wake: 0 };
  st(t.toopen + 0.14, 0.8, back, "sine.inOut"); // the bedroom recedes (0.3), it never goes black
  st(t.toopen + 0.3, 0.6, { fx: BENCHED.fx, fy: BENCHED.fy, fz: BENCHED.fz, fs: BENCHED.fs }, "sine.inOut"); // the pool moves under the fan
  now(t.toopen + 0.6, { burst: 0 }); // no rings left: the switching, continuous and mute, under the shell

  // the camera: almost still (a 6 % push, 4° round), settling just before the word
  path([[t.toopen, WHOLE], [t.ouvre - 0.04, WHOLE2]], { from: "go", to: "rest" });

  /* ── « …on l'ouvre » : the cascade, ON the word ── */
  st(t.ouvre, 0.95, { explode: 1 }, "none"); // each part runs power3.out on its own turn (plan.js explodeOf)

  /* ── one glide: the fan, then the parts the voice names ── */
  const toBridge = t.secteur - 0.13; // the cut in on the bridge, in the breath before « Le secteur »
  const toTransistor = t.transistor - 0.32; // the cut to the transistor, in the breath before « Un transistor »
  path([[t.ouvre - 0.04, WHOLE2], [t.ouvre + 0.62, FAN_W], [toBridge, FAN]], { from: "rest", to: "go" }); // out wide at ≈ 17.9, pushed in by 18.4
  cut(toBridge, null, BRIDGE_IN);
  path([[toBridge, BRIDGE_IN], [toTransistor, BRIDGE]], { from: "go", to: "go" });
  cut(toTransistor, null, TRANSISTOR_IN);
  path([
    [toTransistor, TRANSISTOR_IN],
    [t.decoupe - 0.07, TRANSISTOR],
    [t.milliers + 0.1, BARS],
    [t.transfo - 0.1, TRANSFORMER],
    [t.coeur - 0.1, HEART],
    [END, HEART2],
  ], { from: "go", to: "go" });

  // « Le secteur est redressé » : the wave comes in from the pins and turns straight at the bridge
  st(t.secteur - 0.05, 0.45, { flow: 0.4 }, "sine.out"); // a thread, not a rope
  st(t.commandes, END - 0.2 - t.commandes, { flow: 0.6 }, "sine.inOut"); // the hand-over value (acte2b), unseen as it grows
  D.chip("chip-pont", null, 96, 500, t.redresse - 0.3, toTransistor - 0.18); // gone before the cut

  // « Un transistor le découpe » : the tab looks steady, the tight bars leave it
  now(t.decoupe, { chop: 1 }); // (passe 4: no punch here — it burnt the tab)
  D.chip("chip-transistor", null, 96, 500, t.transistor, t.milliers + 0.3);

  // « …vers un transformateur » : the bars run into the windings
  D.chip("chip-transfo", null, 96, 500, t.transfo, t.commandes - 0.2);

  // « Et aux commandes… le cœur : le contrôleur » : the chip lights, its track to the transistor too; the rest recedes
  st(t.coeur, 0.35, { heart: 1 }, "power2.out");
  st(t.coeur, 0.6, { room: 0.25 }, "sine.inOut");
  D.chip("chip-controleur", null, 96, 500, t.controleur, END - 0.16);
  punch(t.controleur, 0.06, { hold: 0.18, down: 0.4 });

  void A; // anchors kept for a chip that follows its part (none needed: the chips hold the top slot while the camera glides)
}
