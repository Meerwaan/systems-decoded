// 01 · MENACE — from the first frame (POSE0, FIRST) to `tobench`: the hook, the promise, the scene. Two cuts.
//
// THE HOOK (0 → 3.3). « Ton tableau électrique fait clac. » — the first frame is already the event: low under the
// board, the contactor solid on its veille pool, its near half-case taken off (xray 0.7), its armature half-way. On
// frame 1 the contacts slam (a white flash where they touch), the 20 A line's head leaves the contactor, and behind the
// glass wall the element goes from grey to signal. The camera pushes in from frame 1 (d 68 → 60, az −68 → −70: never
// toward −61, where the element hides behind the contactor), fast at first (glide). « Personne n'y a touché » : the
// water starts to move around the element; no hand. The top slot stays black until the hook title has left (2.92).
// THE PROMISE. « C'est Enedis. » — a cut (3.30, in the breath) on the Linky, big, its supply going up out of the
// picture: a pulse comes down it and it lights (the calendar is written from afar); it pulls back steadily. CUT 1 (4.40,
// matched on the move: the pull-back carries on) to France under the giant 9,3; on « changent » the homes turn veille,
// plate by plate (« peu à peu »). CUT 2 (8.62): the handle, close, in profile, on « auto », named (« Ta manette a le
// dernier mot »). The house is back at rest: the instant of noon is going to be played again, for real.
// THE SCENE, three moving shots (D.path, 8.62 → 18.97): from the handle to the contactor's works on « Midi pile » (dry
// contact, command, coil, the contacts slam in the breath after « pile », the camera settled, sharp). CUT 3, a few
// frames before « Ton ballon » : the heater, lit, the head of the 20 A line coming down to its cover, the camera closing
// in on the element as it lights on « chauffer ». « …il peut l'éteindre » : the inverse gesture, a flash (0.15 s down,
// held 0.3 s, back): the heater is never shown cut off nor cold. CUT 4, a few frames before « Trouve » : the board, the
// scan lights its modules one by one from slot 8 toward the contactor (« la pièce qui vient d'obéir »), and the camera
// settles on VIEW.cjn, where act 2's benchCut takes the contactor in place.
// The header: 12:00:00 from frame 0, held through the promise; it runs in real time from « pile » and stops with the
// voice (18.18): the breath before « Alors… » holds the time.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { glide } from "@kit/direct.js";
import { SET, POSE0, STAGED, MAPPED, VIEW, HOME, BOARD, TANK, ELEMENT, NOON } from "./world.js";

const [HX, HY, HZ] = HOME;
const CY = HY + 4.25; // the contactor's middle
const CZ = HZ + 3.5;

/* ── the poses (complete where a cut or a path starts; the path's other keys say only what changes) ── */
// the hook's push-in, from POSE0 (d 68, az −68): it leaves at 3.4 times its mean speed (and the slam knocks it)
const PUSH = { ...POSE0, d: 55, az: -73 };
// « C'est Enedis. » : the Linky big (≈ 40 % of the width), its supply going up out of the picture; a steady pull-back
// that carries on over France after cut 1
const LK0 = { ...VIEW.linky, d: 100, az: -34, el: 6, shift: 160 }; // (shift 160: above the captions)
const LK1 = { ...VIEW.linky, d: 128, az: -40, el: 4, shift: 160 };
// France: VIEW.france, the pull-back going on from a little closer, and a steady turn over the map
const FR0 = { ...VIEW.france, d: 69000, az: -14, el: 32 };
const FR1 = { ...VIEW.france, d: 86000, az: 12, el: 25 };
// the handle (VIEW.knob) from three-quarters front and a little above (az −50): it stands on the solid dark case, the
// spring and the row of modules out of the picture; the lever's tilt still reads. A slow turn toward the works
const K0 = { ...VIEW.knob, d: 24, az: -50, el: 12 };
const K1 = { d: 21, az: -56, el: 9 };
// the contactor's works, its contacts and the lower terminals where the 20 A line leaves (the camera settles here
// for the slam: a sharp picture, then it rushes after the head)
const WORKS = { tx: HX, ty: CY - 1, tz: CZ, d: 46, az: -60, el: -2, shift: 0, side: -60, dof: 0 };
// cut 3: the heater whole and lit, the head of the line coming down to its cover; the camera closes in on the element
// (28/11, chef) HEAD inside the bathroom (camera z ≈ −21): from d 200 the push to ELEM crossed the wall and veiled 11.77–11.97
const HEAD = { tx: TANK.at[0], ty: TANK.at[1] + 25, tz: TANK.at[2], d: 105, az: -28, el: 5, fov: 40, shift: 45, side: 20, roll: 0, drift: 0.2, dof: 0 };
const ELEM = { ...VIEW.element };
const ELEM2 = { d: 100, az: -28, el: 8, ty: ELEMENT.from[1] + 16, dof: 6 };
// the pull-back stays in the bathroom (camera z ≈ −17, the wall's near face at z −10): a lens that crosses the 10 cm
// wall sees each glass face veil the whole picture (14.17 and 14.37 on the 28/11 render) — it goes through on a cut
const ELEM3 = { d: 110, az: -27, el: 7 };
const TANKW = { tx: TANK.at[0], ty: TANK.at[1] + 18, tz: TANK.at[2], d: 165, az: -24, el: 4, fov: 30, shift: 50, side: 20, roll: 0, drift: 0.2, dof: 0 };
const TANKX = { d: 185, az: -20 };
// cut 4: the board, the camera closes in along the row (slowly: a striped pattern), then onto the contactor
const ROW0 = { ...VIEW.board, d: 178, az: -25, el: -12 };
const ROWV = { ...VIEW.board };
const ROW2 = { tx: BOARD.at[0] - 6, ty: BOARD.at[1], tz: 4, d: 95, az: -40, el: -4, shift: 50, side: 20 };
const CJN = { ...VIEW.cjn };

// the light: what it stands around, and how wide (docs/060-actes.md: 40 the contactor, 60 the board, 150 the heater)
const L_LINKY = { fx: VIEW.linky.tx - 4, fy: VIEW.linky.ty - 4, fz: 2, fs: 55 };
const L_TANK = { fx: ELEMENT.from[0], fy: ELEMENT.from[1] + 14, fz: ELEMENT.from[2], fs: 150 };
const L_BOARD = { fx: BOARD.at[0], fy: BOARD.at[1], fz: 2, fs: 60 };
const L_CJN = { fx: HX, fy: CY, fz: CZ, fs: 40 };

/* ── the handle's XL label (index.html's chip-auto is the end's: this one is built here, as act 2 does) ── */
function xlChip(id, kicker, name) {
  let el = document.getElementById(id);
  if (el) return id;
  const ref = document.getElementById("chip-commande");
  el = document.createElement("div");
  el.id = id;
  el.className = "chip chip--live";
  el.style.opacity = "0";
  el.style.color = "var(--veille)";
  const k = document.createElement("span");
  k.textContent = kicker;
  const b = document.createElement("b");
  b.textContent = name;
  el.append(k, b);
  if (ref) ref.after(el);
  else document.getElementById("root").append(el);
  return id;
}

export default function acte1({ D }) {
  const { tl, st, shot, cut, path, punch, jolt, chip } = D;
  const t = D.times({
    clac: "choc", touche: "accroche:touché", promesse: "promesse", enedis: "promesse:Enedis", des: "promesse:Dès",
    k93: "k93", changent: "promesse:changent", ta: "promesse:Ta", mot: "promesse:mot",
    scene: "scene", pile: "pile", ton: "scene:Ton", chauffer: "scene:chauffer", eteint: "eteint",
    trouve: "scene:Trouve", tableau: "scene:tableau", obeir: "obeir", sceneEnd: "scene$", tobench: "tobench",
  });
  const cut1 = t.des - 0.12; // 4.40: a few frames before « Dès décembre »
  const cut2 = t.ta - 0.13; // 8.62: before « Ta manette »
  const back = t.promesse - 0.1; // 3.30: the pull-back leaves in the breath before « C'est »
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ── THE HOOK: the event is under way from frame 1 ── */
  st(0, 0.1, { shut: 1 }, "power2.in"); // the armature slams by frame 3
  st(0.09, 0.04, { clack: 1 }, "power2.out"); // the flash where the contacts touch
  st(0.2, 0.3, { clack: 0 }, "power2.out"); // held a few frames: the flash reads
  st(0.1, 0.9, { power: 1 }, "none"); // the 20 A line's head leaves the contactor
  st(0.12, 0.7, { hot: 1 }, "sine.out"); // the element goes to signal, at once
  jolt(0.1, 0.5, 0.45); // the slam knocks the camera (frame 3)
  st(t.touche - 0.6, 0.8, { convect: 0.6 }, "sine.inOut"); // « Personne n'y a touché » : the water moves, no hand
  shot(0, back, PUSH, glide(3.4, 0.4));
  punch(t.clac, 0.06);

  /* ── « C'est Enedis. » : a cut on the Linky, the calendar comes down its supply, it lights ── */
  // a steady pull-back from the cut, still going into cut 1: the move goes on over France
  cut(back, null, LK0, L_LINKY);
  path([[back, LK0], [cut1, LK1]], { from: "go", to: "go" });
  st(back + 0.15, 0.8, { downlink: 1 }, "none");
  st(t.enedis - 0.1, 0.25, { litLinky: 1 }, "power2.out");

  /* ── CUT 1: France, under the giant 9,3 — on « changent », the homes move, plate by plate ── */
  cut(cut1, SET.MAP, FR0, { ...MAPPED, downlink: 0 });
  shot(cut1, cut2 - cut1, FR1, "none"); // a steady pace to cut 2: never a still map
  keyFigure(tl, { at: t.k93 - 0.15, hideAt: cut2 - 0.22, value: 9.3, decimals: 1, unit: "millions de foyers", kicker: "Dès décembre", tone: "signal" });
  st(t.changent, 1.3, { moved: 1 }, "sine.inOut");

  /* ── CUT 2: the handle, on « auto » — the house at rest, the instant of noon will be played again ── */
  // the case solid (xray 0): only the handle on its face, no spring behind it; the works show as the camera goes to them
  cut(cut2, SET.HOME, K0, { ...STAGED, xray: 0, halo: 1, knob: 0, litKnob: 1, ...L_CJN });
  chip(xlChip("chip-manette", "Au tableau", "Manette"), null, 96, 470, t.ta + 0.05, t.scene - 0.3);
  punch(t.mot, 0.06);
  st(t.scene - 0.2, 0.4, { litKnob: 0 }, "sine.inOut");
  st(t.scene - 0.2, 0.7, { xray: 0.7 }, "sine.inOut");

  /* ── « Midi pile. » : the calendar's dry contact, the command, the coil, the contacts slam (in the breath) ── */
  st(t.pile - 0.02, 0.06, { dry: 1 }, "power2.out");
  st(t.pile, 0.3, { cmd: 1 }, "none");
  st(t.pile + 0.14, 0.14, { coil: 1 }, "power2.out");
  const slam = t.pile + 0.32; // 11.14, the breath after « pile »
  st(slam - 0.1, 0.1, { shut: 1 }, "power2.in");
  st(slam - 0.01, 0.04, { clack: 1 }, "power2.out");
  st(slam + 0.03, 0.18, { clack: 0 }, "power2.out");
  st(t.pile, t.sceneEnd - t.pile, { hour: NOON + (t.sceneEnd - t.pile) / 3600 }, "none"); // real time, then held

  /* ── « Ton ballon se met à chauffer. » : the head of the 20 A line, followed to the element ── */
  const run = slam + 0.02;
  st(run, t.chauffer - 0.04 - run, { power: 1 }, "none"); // (the light jumps to the heater with cut 3)
  st(t.chauffer - 0.12, 0.6, { hot: 1 }, "sine.inOut");
  st(t.chauffer, 0.9, { convect: 1 }, "sine.inOut");
  punch(t.chauffer, 0.06);

  /* ── « …il peut l'éteindre. » : the inverse gesture, a flash, and back ── */
  st(t.eteint, 0.15, { hot: 0, power: 0 }, "power2.out");
  st(t.eteint + 0.45, 0.45, { power: 1 }, "none");
  st(t.eteint + 0.55, 0.4, { hot: 1 }, "sine.inOut");

  /* ── « Trouve, dans ton tableau, la pièce qui vient d'obéir. » : back to the board, the scan, the contactor ── */
  st(t.tableau, 1.3, { scan: 1 }, "none"); // (the light jumps to the board with cut 4)
  st(t.obeir - 0.15, 0.3, { litContacts: 1 }, "power2.out");
  st(t.obeir, t.tobench - t.obeir - 0.05, L_CJN, "sine.inOut");
  punch(t.obeir, 0.06);

  // THE SCENE'S MOVE: from the handle to the works, where it settles an instant for the slam (sharp)…
  path([[cut2, K0], [t.scene - 0.2, K1], [slam + 0.04, WORKS]], { from: "go", to: "rest" });
  // CUT 3, a few frames before « Ton ballon » : the heater, the head coming down to its cover, onto the element, the tank
  const cut3 = t.ton - 0.1;
  const cutW = t.eteint - 0.35; // 14.36, in the breath before « il peut » : the pull-back goes on, through the wall
  const cut4 = t.trouve - 0.1;
  cut(cut3, null, HEAD, L_TANK);
  path([[cut3, HEAD], [t.chauffer + 0.4, ELEM], [t.eteint - 1.0, ELEM2], [cutW, ELEM3]], { from: "go", to: "go" });
  cut(cutW, null, TANKW); // the tank whole from the corridor (camera z ≈ +36): « l'éteindre » seen whole
  path([[cutW, TANKW], [cut4, TANKX]], { from: "go", to: "go" });
  // CUT 4, a few frames before « Trouve » : the board, along the row, onto VIEW.cjn (act 2's benchCut)
  cut(cut4, null, ROW0, L_BOARD);
  path([[cut4, ROW0], [t.tableau + 0.18, ROWV], [t.obeir + 0.05, ROW2], [t.tobench, CJN]], { from: "go", to: "rest" });
}
