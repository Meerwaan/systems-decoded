// 02 · AUTOPSIE, end — the rest (« La noire… » → « Reste ta clé. »; `repos` −0.12 → `tozero`). Back in the frosted bay,
// the booster closed on its wing: how the system waits, one idea per sentence, the last one tightening toward act 3.
//
//   « La noire : là où le dit ta notice, »          the bay from over the wing (act 1's last frame, a step closer): the
//                                                    black clamp still hovering, swaying; the camera turns toward the
//                                                    steel eye on the head.
//   « sinon une masse métallique, »                  close on the eye: the black clamp drops and BITES on « masse ».
//   « loin de la batterie. »                         pull back and turn: the clamp on the eye, the battery across the bay.
//   « Pinces à l'envers ? »                          cut on the two posts, the clamps swapped (red on −, black on +), mood
//                                                    signal; the camera climbs along the lead to the clamp box: LED red.
//   « Sur la plupart, la porte reste fermée. »       the top shell lifts off the tray: the gate, shut; the red return runs
//                                                    up the lead and BUTTS on it on « fermée » (act 3 replays it).
//   « À l'endroit, »                                  cut on the posts again, the clamps right (red on +): mood veille.
//   « elle s'ouvre. »                                cut back on the gate's frame: LED green, the door swings open on the
//                                                    word, the clamps and the lead go live.
//   « Reste ta clé. »                                cut on the cluster from the driver's seat, dim (VIEW.key): a slow push
//                                                    that lands on act 3's first frame (KEY0) — its cut on « Zéro » is seamless.
// The header: `clock` runs −56 → −2 (act 3 cuts it to 0 on « Zéro »); `volts` holds 12,4 (the battery at rest).
import { SET, VIEW, STAGED, ENGINE, BATTERY, BOOSTER, VOLTS } from "./world.js";

const [BX, BY, BZ] = BOOSTER.rest.at;
const [AX, AY, AZ] = BATTERY.at;
const [EX, EY, EZ] = ENGINE.earth;
const POST_Y = AY + 21; // the lid, between the posts

/* ── the poses ── */
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
const CLOSE = { dof: 8 };
// over the bay, act 1's « pas n'importe où » frame a step closer: the black clamp hovering, the battery, the booster
// (from above, act 1's side: low and from the front, the clamp is dark on the dark head — planche p3)
const DOUBT = { ...P, tx: -13, ty: 95, tz: 40, d: 130, az: -16, el: 34, fov: 38, shift: 100 };
const DOUBT_TURN = { tx: -12, ty: 100, tz: 32, d: 95, az: -22, el: 30 }; // closer on the hovering clamp
// the steel eye on the head, close: the black clamp bites
// retouche 09/12: from the rear-left and higher (az 36, el 42; was az 4, el 30): the steel eye face-on, big, against the
// lit cam cover — the black clamp biting it reads (the battery is shown by the cut to FAR on « loin »)
const EYE = { ...P, ...CLOSE, tx: EX, ty: EY, tz: EZ, d: 64, az: 36, el: 42, fov: 34, shift: 90 };
// pulled back: the clamp on the eye, the battery across the bay (« loin de la batterie »)
// (from the rear-left, high: the eye → battery line lies across the frame, the bonnet behind the lens)
// retouche vendeur 10/12: from the kerb side, high (az 150): the black clamp on the eye in the foreground, big, the
// battery beyond it — the distance lies in depth (at az 30, d 165 the clamp was a speck at 46,5 s)
const FAR = { ...P, tx: -6, ty: 88, tz: 26, d: 115, az: 150, el: 48, fov: 36, shift: 60, dof: 0 };
// retouche 09/12: the eye and « loin » are now reached by CUTS — the glide over the head put a black engine mass on half
// the frame (44,9–45,4) and the pull-back to FAR jolted (qa 21,5 at 47,5 s)
const EYE0 = { ...EYE, d: 72, az: 40, el: 44 }; // the cut lands a step back, the push brings it to EYE on « masse »
const FAR_IN = { d: FAR.d * 0.92, az: FAR.az - 6 };
// the two posts, the clamps on them
const POSTS = { ...P, ...CLOSE, tx: AX, ty: POST_Y, tz: AZ + 4, d: 66, az: -46, el: 34, fov: 34, shift: 70 };
// the booster, its top shell up (explode 0.45): the clamp box and its LED, the tray, the gate (act 3's verified GATE0, a hair wider)
const GATE = { ...P, tx: -14, ty: 94, tz: 84, d: 54, az: -56, el: 22, fov: 30, shift: 160 };
// the cluster from the driver's seat (VIEW.key is the cluster now): act 3 opens on exactly KEY0
const KEY0 = { ...VIEW.dash, shift: 330 };
const KEY_IN = { ...KEY0, d: KEY0.d * 1.12, az: KEY0.az + 3 };

/* ── the light: what it stands around ── */
const L_BAY = { fx: -12, fy: 86, fz: 36, fs: 90 };
const L_EYE = { fx: EX, fy: EY, fz: EZ, fs: 50 };
const L_POSTS = { fx: AX, fy: POST_Y, fz: AZ, fs: 40 };
const L_BOOST = { fx: BX, fy: BY, fz: BZ, fs: 30 };
const L_KEY = { fx: 112, fy: 95, fz: 30, fs: 60 };

/** A length of time between two cues, whatever the voice does to them. */
const span = (from, to) => Math.max(0.05, to - from);

export default function acte2b({ D }) {
  const { st, now, shot, cut, path, punch, chip } = D;
  const t = D.times({
    toopen: "toopen", repos: "repos", noire: "repos:noire", notice: "notice", sinon: "repos:sinon", masse: "masse",
    loin: "repos:loin", batterie: "repos:batterie", pinces: "repos:Pinces", envers: "envers", sur: "repos:Sur",
    porte: "repos:porte", fermee: "fermee", a: "endroit-0.12", endroit: "endroit", elle: "repos:elle", souvre: "souvre",
    reste: "cle2-0.48", cle2: "cle2", tozero: "tozero",
  });

  // what every shot of this act finds: the booster closed and plugged, the red clamp on, the battery not empty, the cold
  const base = { ...STAGED, frost: 1, you: 0, lift: 0, explode: 0, cable: 1, clamp: 1, charge: 0.55, dead: 1, cells: 1,
    skin: 1, bonnet: 1, dash: 0, warn: 0, key: 0, crank: 0, pinion: 0, idle: 0, volts: VOLTS.rest };

  /* ───────────── « La noire : là où le dit ta notice, sinon une masse métallique, loin de la batterie. » ───────────── */
  const c0 = t.repos - 0.12; // acte2 hands over here
  cut(c0, SET.CAR, DOUBT, { ...base, black: 0, doubt: 1, swap: 0, led: 1, gate: 0, live: 0, clock: -75 + t.toopen, mood: 0, ...L_BAY });
  st(c0, span(c0, t.tozero), { clock: -2 }, "none"); // the story's clock runs to the last seconds before « Zéro »
  // it drops on the eye and bites on « masse » (doubt held: the hover is the arc's start, the eye its end)
  st(t.masse - 0.42, 0.42, { black: 1 }, "power2.in");
  now(t.masse + 0.1, { doubt: 0 });
  chip("chip-masse", null, 96, 470, t.masse - 0.04, t.pinces - 0.42);
  const cEye = t.sinon - 0.12; // « sinon une masse » : a cut on the eye (the light with it)
  const cFar = t.loin - 0.12; //  « loin de la batterie » : a cut to the pull-back
  path([
    [c0, DOUBT],
    [t.notice, DOUBT_TURN],
    [cEye, { d: DOUBT_TURN.d * 0.95 }],
  ], { from: "go", to: "go" });
  cut(cEye, SET.CAR, EYE0, { ...L_EYE });
  path([
    [cEye, EYE0],
    [t.masse - 0.25, EYE],
    [cFar, { d: EYE.d * 1.06, az: EYE.az + 5 }],
  ], { from: "go", to: "go" });
  cut(cFar, SET.CAR, FAR, { ...L_BAY, fs: 100 });
  path([
    [cFar, FAR],
    [t.pinces - 0.14, FAR_IN],
  ], { from: "go", to: "go" });

  /* ───────────── « Pinces à l'envers ? Sur la plupart, la porte reste fermée. » ───────────── */
  const c1 = t.pinces - 0.14;
  cut(c1, SET.CAR, POSTS, { ...base, swap: 1, black: 1, doubt: 0, led: 0, gate: 0, live: 0, back: 0, mood: 1, ...L_POSTS });
  now(t.envers, { led: -1 }); // the box says no on the word (the cut to it lands before « Sur la plupart »)
  // retouche vendeur 10/12 (qa: à-coup at 47,5 s): the climb from the posts to the box was a quarter turn in under a
  // second — now a slow push on the swapped posts, then a CUT to the box, the light with it; the shell lifts: the gate, shut
  shot(c1, span(c1, t.sur - 0.12), { ...POSTS, d: POSTS.d * 0.9, az: POSTS.az - 6 }, "none");
  cut(t.sur - 0.12, SET.CAR, GATE, { ...L_BOOST });
  st(t.sur - 0.1, span(t.sur - 0.1, t.porte), { explode: 0.45 }, "power2.out");
  // the red return runs up the red leg and the lead… and butts on the shut door on « fermée »
  st(t.sur + 0.2, span(t.sur + 0.2, t.fermee - 0.12), { back: 0.9 }, "sine.inOut");
  st(t.fermee - 0.12, 0.14, { back: 1 }, "power3.out");
  chip("chip-fermee", null, 96, 470, t.fermee - 0.04, t.a - 0.36);
  shot(t.sur - 0.12, span(t.sur - 0.12, t.a - 0.14), { ...GATE, d: GATE.d * 0.9, az: GATE.az - 6 }, "sine.out");

  /* ───────────── « À l'endroit, elle s'ouvre. » ───────────── */
  const c2 = t.a - 0.12;
  cut(c2, SET.CAR, { ...POSTS, az: POSTS.az + 6 }, { ...base, swap: 0, black: 1, doubt: 0, led: 0, gate: 0, live: 0, back: 0, mood: 0, ...L_POSTS });
  shot(c2, span(c2, t.elle - 0.12), { ...POSTS, d: POSTS.d * 0.92, az: POSTS.az + 2 }, "sine.inOut");
  now(t.endroit, { led: 1 });
  const c3 = t.elle - 0.12;
  const GATE_SHUT = { ...GATE, d: GATE.d * 0.9, az: GATE.az - 6 }; // the frame where it stayed shut
  cut(c3, SET.CAR, GATE_SHUT, { ...base, explode: 0.45, swap: 0, black: 1, doubt: 0, led: 1, gate: 0, live: 0, back: 0, mood: 0, ...L_BOOST });
  shot(c3, span(c3, t.reste - 0.12), { ...GATE_SHUT, d: GATE_SHUT.d * 0.94, az: GATE_SHUT.az - 3 }, "sine.inOut");
  st(t.souvre - 0.06, 0.4, { gate: 1 }, "power3.out");
  st(t.souvre + 0.05, 0.45, { live: 1 }, "power2.out");

  /* ───────────── « Reste ta clé. » — the cluster, dim; act 3 opens on this very frame ───────────── */
  const c4 = t.reste - 0.12;
  cut(c4, SET.CAR, KEY_IN, { ...base, explode: 0, swap: 0, black: 1, doubt: 0, led: 1, gate: 1, live: 1, back: 0, frost: 0.8,
    dash: 0.45, warn: 0, key: 0, mood: 1, ...L_KEY });
  shot(c4, span(c4, t.tozero), KEY0, "sine.inOut");
  punch(t.cle2, 0.05, { up: 0.08, hold: 0.08, down: 0.2 }); // let go before act 3's cut
}
