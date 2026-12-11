// 03 · RÉPONSE — from « Zéro. » to « …pour vous deux. » (tozero → toverdict). You on a bike at the same crossroads;
// the loop barely feels you; a car comes behind; the frequency jumps; one green for both.
// In cuts, one shot per breath. Every cut is laid a few frames before its sentence, its pose is complete and so is its
// state (built on STAGED or BENCHED): nothing is inherited from the act before, nothing from the shot before.
//
// NOTHING SUGGESTS GOING THROUGH THE RED: the bike stops with its front tyre on the rectangle, short of the line, foot
// down; the car behind stops behind it; nobody moves until the lens is green (63.04), and then only by a few cm.
//
// The shots, and why:
//   · « Zéro. Même carrefour, même nuit. » — the empty street from behind, a little above the road: the red head on its
//     mast, the junction beyond; the giant « 0 » (the header's clock, back to zero) alone in the top slot, the street
//     under it. The bike comes into the frame from the bottom right, freewheeling toward the red.
//   · « Mais cette fois, tu es à vélo. » — low behind you (your back, the red above), the camera follows you in;
//     « Tu t'arrêtes au rouge, pile sur le rectangle. » — the same move cranes up and to the left until the whole
//     rectangle is in the frame with your two tyres inside it, the stop line ahead. The header's clock starts to run.
//   · « Sous ta roue, la fréquence frémit… à peine. » — the section (the plug cut across, seen from the junction): the
//     bike thin over the rings, which barely move; the trace over the section, its gauge short, signal.
//   · « Parfois, le détecteur ne dit rien, » — the card in the cabinet, its trace trembling under the threshold;
//     « donc ton rouge tient. » — the red head over you, low behind (the same frame comes back green).
//   · « Puis une voiture arrive derrière. » — low in front, from the junction side: the headlamps grow behind you.
//   · « La fréquence saute. » — THE CLIMAX, the strongest shot of the film: the section again, the car's headlamps behind
//     you, the rings crushed, the eddies lit in the car's floor, the gauge past the threshold — the camera climbs and
//     turns while it happens; the pulse leaves for the cabinet.
//   · « Le feu passe au vert, pour vous deux. » — the head from the pavement (the car now stands where the red shot's
//     camera was): the lens turns green on « vert »; the camera comes down and back onto you and the car, in the green.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { STAGED, BENCHED, aim } from "./world.js";
import { BIKE, STORY } from "./plan.js";

/** A length of time between two instants, whatever the voice does to them. */
const span = (from, to) => Math.max(0.05, to - from);

/* ── the poses ── */
// « Zéro »: the empty street from behind, a little above the road; the head at mid-frame, under the giant figure
const ZERO0 = aim([60, 130, -260], [-60, 250, 1250], { fov: 38, shift: -40 });
const ZERO1 = aim([50, 120, -180], [-30, 220, 1080], { fov: 38, shift: -40 });
// low behind you, then the crane up to the rectangle
const BACK0 = aim([60, 150, 100], [-150, 90, 800], { fov: 40, shift: 40 }); // VIEW.bikeBack, further back, aimed at you
const BACK1 = aim([60, 120, 80], [-110, 80, 440], { fov: 40, shift: 40 });
const RECT = aim([20, 20, 120], [-200, 420, 560], { fov: 46, shift: -20 });
// the section through the loop, seen from the junction; a slow turn while the rings barely move
// (from above the junction side: the rings at the bottom of the band, the bike over them, the trace beside it)
const SEC0 = aim([20, 40, 170], [-150, 300, -450], { fov: 38, shift: -60 });
const SEC1 = aim([20, 40, 170], [-95, 290, -430], { fov: 38, shift: -60 });
// the card in the cabinet (a hair further than VIEW.card: the trace touched the right edge)
// retouche 10/12: the old one ([392, 140, -440] from [170, 170, -400]) had the X-ray shell's wall as a big washed grey
// pan on the left → act 2b's card pose: the controller on the left, the card and its trace whole
const CARD0 = { ...aim([392, 120, -462], [175, 150, -410], { fov: 34, shift: 0 }), dof: 8 };
const CARD1 = { ...CARD0, az: CARD0.az - 6, d: Math.round(CARD0.d * 0.95) };
// the red head over you, low behind and to the left
const HEAD0 = aim([150, 190, -20], [-120, 40, 430], { fov: 40, shift: 0 });
const HEAD1 = aim([150, 195, -20], [-110, 45, 410], { fov: 40, shift: 0 });
// low in front of you, from the junction side: the car's headlamps grow behind you
const CAR0 = aim([20, 85, 250], [-75, 85, -490], { fov: 34, shift: -30 });
const CAR1 = aim([20, 85, 250], [-40, 95, -450], { fov: 34, shift: -30 });
// the climax: the section, wider and lower, then up and round while the rings crush
const CLX0 = aim([20, 50, 180], [-280, 150, -560], { fov: 38, shift: -60 });
const CLX1 = aim([20, 40, 170], [-120, 330, -480], { fov: 38, shift: -60 });
const CLX2 = aim([20, 40, 170], [-20, 380, -420], { fov: 38, shift: -60 });
// the head again (red → green), then down and back onto the bike and the car
// (from the pavement, behind and right: the car stands where HEAD0's camera was. The head's two lenses under the
// header, then the camera comes down and back onto you and the car's front corner, the crosswalk ahead, in the green)
// retouche 10/12: GREEN0 → GREEN1 in 0.8 s was motion-blurred and cut the green head at the right edge → one frame for
// the whole sentence, from behind the car and above, a long lens: the head green high on the right, you on the bike under
// it, the car's roof behind you; only a slow push
const GREEN0 = { ...aim([0, 0, 0], [0, 0, 1]), tx: 130, ty: 180, tz: 40, d: 1450, az: -14, el: 16, fov: 28, shift: -60 };
const GREEN2 = { ...GREEN0, az: GREEN0.az + 2, d: Math.round(GREEN0.d * 0.94) };

/* ── the state ── */
const STREET = { fx: 90, fy: 60, fz: 260, fs: 600 }; //  FIRST's: the stage's halo where the place is lit
const PLUG = { fx: 0, fy: 5, fz: 160, fs: 260 }; //      BENCHED's: the plug on its halo
const CARD = { fx: 392, fy: 112, fz: -470, fs: 140 };
// the street at the red, empty: you are not there yet, nobody waits
const HERE = { ...STAGED, ...STREET, car: 0, brake: 0, car2: 0, drive2: 30, bike: 1, foot: 0, go: 0, mood: 1, sense: 0, loop: 0.35, dig: 0 };
// you stopped on the rectangle, foot down
const STOPPED = { bike: 1, ride: BIKE.stop, foot: 1 };
// the section (the place in the dark around the plug)
const SECTION = { ...BENCHED, ...PLUG, ...STOPPED, cut: 1, dig: 1, place: 0.15, field: 1, flow: 1, go: 0, mood: 1 };

export default function acte3({ D, world }) {
  const { st, cut, tl, path, chip, punch } = D;
  const t = D.times({
    tozero: "tozero", zero: "zero:Zéro", meme: "zero:Même", mais: "zero:Mais", velo: "velo2", arrete: "zero:t'arrêtes",
    rouge: "zero:rouge", pile: "zero:pile", rect: "onrect", sous: "reponse:Sous", fremit: "fremit", peine: "reponse:peine",
    parfois: "reponse:Parfois", detecteur: "reponse:détecteur", rien: "reponse:rien", ton: "reponse:ton", tient: "tient",
    puis: "reponse:Puis", derriere: "derriere", trigger: "trigger", saute: "reponse:saute", vert: "green2",
    pour: "reponse:pour", toverdict: "toverdict",
  });
  setAct(tl, 3, t.tozero);
  const A = world.sys.A;

  /* ───────────── « Zéro. Même carrefour, même nuit. » ───────────── */
  // the clock back to zero, giant, alone in the top slot; the empty street under it; the bike comes in from the
  // bottom right, freewheeling (it rides from behind the camera, never through it)
  cut(t.tozero, null, ZERO0, { ...HERE, wait: 0, ride: 12 });
  const tBack = t.mais - 0.1;
  path([[t.tozero, ZERO0], [tBack, ZERO1]], { from: "rest" });
  keyFigure(tl, { at: t.tozero + 0.06, hideAt: Math.min(t.zero + 1.42, tBack - 0.02), value: 0, count: 0, kicker: "Chrono", tone: "signal" });
  st(t.meme - 0.15, span(t.meme - 0.15, tBack), { ride: 4.6 }, "none");

  /* ───────────── « Mais cette fois, tu es à vélo. Tu t'arrêtes au rouge, pile sur le rectangle. » ───────────── */
  // low behind you; the camera follows you in, then cranes up and left until the rectangle is whole, your two tyres in it
  // retouche 11/12: the crane BACK1 → RECT (≈ 35° in 1.8 s, under « rouge ») jarred (18.6 at 52.2) → the follow takes
  // until « pile », then a clean cut on the rectangle (it sets nothing: the stop, the foot and the clock run on); the
  // follow leaves from rest (13.3 at 50.2: the dolly at 2 m/s on top of the bike coming in close)
  const tPile = t.pile - 0.12;
  cut(tBack, null, BACK0, { ...HERE, wait: 0, ride: 4.6 });
  path([[tBack, BACK0], [tPile, BACK1]], { from: "rest", to: "rest" });
  cut(tPile, null, RECT);
  path([[tPile, RECT], [t.sous - 0.12, { ...RECT, az: RECT.az - 4, d: Math.round(RECT.d * 0.9) }]], { from: "rest" });
  st(tBack, span(tBack, t.rouge + 0.05), { ride: BIKE.stop }, "power2.out");
  st(t.rouge - 0.2, 0.45, { foot: 1 }, "sine.inOut");
  st(t.rect - 0.3, 0.5, { loop: 0.55 }, "sine.out"); //       the wire under you wakes a little: you are on it
  chip("chip-toi", null, 96, 470, t.velo - 0.05, t.arrete + 0.6);
  chip("chip-rect", null, 96, 470, t.rect - 0.1, t.sous - 0.22);
  // the header's clock: the seconds you stand at the red, from the stop to the green (it freezes there, veille)
  const tStop = t.rouge + 0.05;
  st(tStop, span(tStop, t.vert), { wait: t.vert - tStop }, "none");

  /* ───────────── « Sous ta roue, la fréquence frémit… à peine. » ───────────── */
  // the section: the bike thin over the rings; on « frémit » they stir, barely; the gauge stays short, signal
  const tSec = t.sous - 0.12;
  cut(tSec, null, SEC0, { ...SECTION, loop: 0.6, sense: 0.04, trace: 1, eddyY: 34 });
  path([[tSec, SEC0], [t.parfois - 0.12, SEC1]], { from: "go" });
  st(t.fremit - 0.05, 0.35, { sense: 0.17 }, "power2.out");
  st(t.fremit + 0.3, 0.5, { sense: 0.1 }, "sine.inOut");
  st(t.peine - 0.05, 0.3, { sense: 0.15 }, "sine.out");

  /* ───────────── « Parfois, le détecteur ne dit rien, » ───────────── */
  // the card, its trace trembling under the threshold; « Seuil » on the threshold, then « Rien »
  const tCard = t.parfois - 0.12;
  const tHead = t.ton - 0.12;
  cut(tCard, null, CARD0, { ...STAGED, ...STOPPED, ...CARD, place: 0.35, cab: 1, heart: 1, trace: 1, sense: 0.15, loop: 0.6, go: 0, mood: 1 });
  path([[tCard, CARD0], [tHead, CARD1]], { from: "go" });
  st(t.detecteur, 0.3, { sense: 0.19 }, "sine.out");
  st(t.detecteur + 0.3, 0.5, { sense: 0.13 }, "sine.inOut");
  chip("chip-seuil", A.trace, -60, -150, t.detecteur - 0.1, t.rien - 0.12);
  chip("chip-rien", null, 96, 470, t.rien - 0.05, tHead - 0.1);

  /* ───────────── « donc ton rouge tient. » ───────────── */
  // the red head over you, low behind and to the left (the car behind will stand here: the green is seen from the pavement)
  cut(tHead, null, HEAD0, { ...HERE, ...STOPPED, sense: 0.15, loop: 0.55 });
  path([[tHead, HEAD0], [t.puis - 0.12, HEAD1]], { from: "go" });
  punch(t.tient, 0.06);

  /* ───────────── « Puis une voiture arrive derrière. » ───────────── */
  // low in front of you: the headlamps come up behind you and stop behind your back wheel, on the loop's back part
  const tCar = t.puis - 0.12;
  const tClx = t.saute - 0.62;
  cut(tCar, null, CAR0, { ...HERE, ...STOPPED, sense: 0.15, loop: 0.55, car2: 1, drive2: 9 });
  path([[tCar, CAR0], [tClx, CAR1]], { from: "go" });
  st(tCar, span(tCar, tClx - 0.05), { drive2: STORY.car2 }, "power2.out");

  /* ───────────── « La fréquence saute. » — THE CLIMAX ───────────── */
  // the section again, the car's headlamps behind you: on « saute » the rings crush, the eddies light in its floor, the
  // gauge leaps past the threshold (« Présence »); the camera climbs and turns while it happens; the pulse leaves
  const tGreen = t.vert - 0.55;
  cut(tClx, null, CLX0, { ...SECTION, car2: 1, drive2: STORY.car2, loop: 0.6, sense: 0.15, trace: 1, eddyY: 25 });
  path([[tClx, CLX0], [t.trigger + 0.3, CLX1], [tGreen, CLX2]], { from: "go" });
  st(t.trigger, 0.28, { sense: 1.25 }, "power3.out");
  st(t.trigger, 0.4, { loop: 1 }, "power2.out");
  punch(t.saute, 0.07);
  st(t.saute + 0.3, span(t.saute + 0.3, tGreen - 0.05), { link: 1 }, "sine.in"); // done before the cut, which sets it back to 0
  chip("chip-presence", null, 96, 470, t.trigger + 0.12, tGreen - 0.12);

  /* ───────────── « Le feu passe au vert, pour vous deux. » ───────────── */
  // the head from the pavement: on « vert » the lens turns green (a switch, never a fade), the night goes veille; the camera
  // comes down and back onto both of you, in the same green. Only then does anyone move, and only by a few cm
  cut(tGreen, null, GREEN0, { ...HERE, ...STOPPED, car2: 1, drive2: STORY.car2, sense: 1.25, loop: 1, link: 0 });
  path([[tGreen, GREEN0], [t.toverdict, GREEN2]], { from: "go" });
  st(t.vert - 0.05, 0.1, { go: 1, mood: 0 }, "none");
  st(t.pour, 0.35, { foot: 0 }, "sine.inOut");
  st(t.pour + 0.25, span(t.pour + 0.25, t.toverdict), { ride: BIKE.stop - 0.25, drive2: STORY.car2 - 0.15 }, "sine.in");
}
