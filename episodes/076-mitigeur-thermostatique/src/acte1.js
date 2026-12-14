// 01 · MENACE — accroche, promesse, scene (0 → 17.64 s). docs/076-actes.md « acte1.js », docs/076-actes-maj.md.
//
// THE HOOK (POSE0 / FIRST, M3): under the round head, looking up: the jet falls toward us through the steam, the child's
// forearm in from the right under the title card, the chrome bar and its veille handle below. It moves by its subject
// from frame 1 (the spray, the steam, the cistern emptying behind the wall in X-ray) while the camera creeps in. On
// « brûler » the steam swells and the hand jumps back; on « cire » the handle's ring lights and the hand comes back.
// THE PROMISE (a cut): the hand under the jet, low in the frame, the two giant figures above it — « 60 degrés » (Ton
// ballon) while the hand goes into the spray, « 1 seconde » as it snaps out. Then ONE dive: off the hand, onto the
// handle, through the chrome (`see`) to the cartridge — « bloc »; on « gripper » the white crust climbs on the spool,
// which twitches without moving.
// THE SCENE (a cut): the wall in X-ray, the cistern drinking (`flush` in its refill) on the cold pipe, the cold thinning,
// one travel along the pipe to the tee and the two risers: the hot column swells. A cut: the hand under the jet again,
// the steam thicker; one push off it onto THE handle (« Ta seule chance : la manette »), tight — act 2 cuts to the
// whole mixer from there (VIEW.whole moved back, d 215: a pull-back by cut on the same handle).
// EXACTITUDE: no temperature anywhere during the flush (the header's « Part chaude » is a share, not a degree); the only
// 60 is the giant figure « Ton ballon ». No « même sans eau froide ». Three cuts, as the plan's table.
import { setAct } from "@kit/overlay.js";
import { keyFigure } from "@kit/blocks.js";
import { glide } from "@kit/direct.js";
import { SET, POSE0, VIEW, STAGED } from "./world.js";

/* ── the poses ── */
// the hook creeps in under the head (d 85 → 76): the hand stays under the title card (y > 800) until it leaves
const HOOK_IN = { ...POSE0, d: POSE0.d - 9, az: POSE0.az + 3 };
// the promise: the hand under the jet, low (the giant figures above it), then a breath closer and a little round
// (VIEW.kidLow put the hand at the bottom-left corner, under the captions: aimed at the hand itself here)
const KID_LOW = { ...VIEW.kidLow, tx: 148, ty: 112, tz: -28, d: 110, az: 48, el: 4, shift: -150 };
const KID_LOW_IN = { ...KID_LOW, d: KID_LOW.d - 10, az: KID_LOW.az - 4 };
// the dive: onto the handle, through the chrome to the cartridge
const HANDLE = { ...VIEW.handle };
const SECTION = { ...VIEW.section, dof: 0 };
const SECTION_IN = { ...SECTION, d: SECTION.d - 4, az: SECTION.az + 6 };
// the wall in X-ray: the cistern drinking → along the cold pipe → the tee and the two risers
const WALL_WC = { ...VIEW.wallWC };
const WALL_WC_2 = { ...VIEW.wallWC, d: VIEW.wallWC.d - 15, az: VIEW.wallWC.az - 6 };
// (from az −10 the jet fell in front of the two risers; from az −26 it lands on the wall right of the cold one. Closer and
// lower than VIEW.wallMix: the two risers tall in the frame, the bar under the header)
const WALL_MIX = { ...VIEW.wallMix, tx: 132, ty: 70, d: 178, az: -31, el: 10, shift: -150 };
const WALL_MIX_IN = { ...WALL_MIX, d: 162, az: -26 };
// the hand under the jet, then the push onto the handle
const KID = { ...VIEW.kid };
const KID_2 = { ...VIEW.kid, d: VIEW.kid.d - 6, az: VIEW.kid.az - 7, el: VIEW.kid.el + 3 };
// THE handle, from a little higher (the arm under the frame), low in the frame (its label above it), clear of the app's
// buttons (side): ≈ 60 % of the width, the veille ring
const HANDLE_END = { ...VIEW.handle, d: 46, az: 30, el: 18, shift: -60, side: 160 };
const HANDLE_IN = { ...HANDLE_END, d: 42, az: 26 };

// the light: what it stands around
const L_STORY = { fx: STAGED.fx, fy: STAGED.fy, fz: STAGED.fz, fs: STAGED.fs };
const L_WALL = { fx: 75, fy: 65, fz: -62, fs: 170 };
const L_CART = { fx: 152, fy: 110, fz: -61, fs: 45 };

export default function acte1({ D, world }) {
  const { tl, st, shot, cut, chip, path } = D;
  const AD = world.douche.A;
  const t = D.times({
    brule: "accroche:brûler", cire: "accroche:cire", promesse: "promesse", soixante: "promesse:60",
    seconde: "promesse:seconde", bloc: "promesse:bloc", gripper: "promesse:gripper",
    scene: "scene", boit: "scene:boit", froide: "scene:froide", chaud: "scene:chaud", gagner: "scene:gagner",
    sous: "scene:sous", enfant: "scene:enfant", seule: "scene:seule", manette: "scene:manette", tobench: "tobench",
  });
  setAct(tl, 1, 0);
  D.captionStyle({ hit: 0.25 });

  /* ── 0 → 5: the hook ── */
  // moves by its subject from frame 1: the cistern emptying behind the wall, the steam rising, the jet; the camera creeps
  shot(0, t.promesse - 0.2, HOOK_IN, glide(1.8, 0.4));
  st(0, t.brule - 0.1, { flush: 0.42, steam: 0.8 }, "sine.out");
  // « brûler »: the steam swells, the hand jumps back
  st(t.brule - 0.06, 0.18, { reach: 0 }, "power3.out");
  st(t.brule - 0.1, 0.5, { steam: 1 }, "power2.out");
  D.punch(t.brule, 0.06);
  // « cire »: the handle's ring lights, the steam settles, the hand comes back
  st(t.cire - 0.1, 0.5, { litHandle: 1 }, "power2.out");
  st(t.cire - 0.1, 0.8, { steam: 0.55, reach: 0.7 }, "sine.inOut");

  /* ── 5 → 10: the promise ── */
  const toPromise = t.promesse - 0.14;
  cut(toPromise, SET.SCENE, KID_LOW, {
    ...STAGED, ...L_STORY, flush: 0, xwall: 0, cold: 1, hot: 1, heat: 0.6, steam: 0.6, kid: 1, reach: 0.45,
    melt: 0.4, spool: 0, litHandle: 1,
  });
  shot(toPromise + 0.02, t.seconde - toPromise, KID_LOW_IN, "sine.inOut");
  // « soixante degrés »: the hand goes into the spray, the steam thickens round it
  st(t.soixante - 0.3, 0.9, { reach: 1, steam: 0.8, heat: 0.75 }, "sine.inOut");
  keyFigure(tl, { at: t.soixante - 0.15, hideAt: t.seconde - 0.28, value: 60, from: 30, count: 0.35, unit: "degrés", kicker: "Ton ballon", tone: "signal" });
  // « une seconde »: it snaps out
  st(t.seconde - 0.08, 0.2, { reach: 0.05 }, "power3.out");
  keyFigure(tl, { at: t.seconde - 0.16, hideAt: t.bloc - 0.4, value: 1, count: 0, unit: "seconde", kicker: "Un enfant brûlé en", tone: "signal" });
  // « Mais ce bloc… »: one dive off the hand onto the handle and through the chrome to the cartridge (the arm, brushed by
  // the move, fades out first)
  const dive = t.bloc - 0.32;
  st(t.bloc - 0.45, 0.3, { kid: 0 }, "sine.in");
  st(dive, 0.35, { steam: 0.3 }, "sine.in");
  path([[dive, KID_LOW_IN], [t.bloc + 0.22, HANDLE], [t.gripper - 0.05, SECTION], [t.scene - 0.14, SECTION_IN]], { from: "rest", to: "go" });
  st(t.bloc - 0.05, 0.45, { see: 1, room: 0.55, litHandle: 0, ...L_CART }, "sine.inOut"); // the ring would be a green blur on the lens
  // « gripper »: the crust climbs on the spool, which twitches without getting anywhere
  st(t.gripper - 0.05, 0.4, { calc: 0.9 }, "power2.out");
  for (let i = 0; i < 4; i++) {
    st(t.gripper + 0.15 + i * 0.16, 0.06, { spool: i % 2 ? -0.06 : 0.08 }, "power2.out");
  }
  st(t.gripper + 0.79, 0.1, { spool: 0 }, "power2.out");
  D.punch(t.gripper, 0.05, { hold: 0.18, down: 0.45 });

  /* ── 10 → 13.5: the wall, the cistern drinks the cold ── */
  const toWall = t.scene - 0.12;
  cut(toWall, SET.SCENE, WALL_WC, {
    ...STAGED, ...L_WALL, room: 0.45, xwall: 1, see: 0, calc: 0, flush: 0.5, cold: 1, hot: 1, heat: 0.55,
    steam: 0.45, kid: 0, reach: 0, melt: 0.4, spool: 0, litHandle: 1,
  });
  // the WC held while it drinks, then ONE quick travel along the cold pipe (past the basin) to the tee and the risers
  path([[toWall, WALL_WC], [t.froide + 0.3, WALL_WC_2], [t.chaud + 0.15, WALL_MIX], [t.sous - 0.14, WALL_MIX_IN]], { from: "go", to: "go" });
  st(toWall, t.sous - toWall, { flush: 0.82 }, "none"); // the refill: the cistern drinks all through the sentence
  st(t.boit - 0.1, 1.4, { cold: 0.45 }, "sine.inOut"); // the cold thins
  st(t.chaud - 0.2, 1.3, { heat: 0.88 }, "sine.inOut"); // the hot column swells
  chip("chip-reservoir", AD.cistern, 0, -260, t.boit - 0.1, t.froide);
  chip("chip-froide", AD.coldRiser, 40, -150, t.froide - 0.05, t.chaud - 0.15); // at the frame's right edge first: where the travel goes
  chip("chip-chaude", AD.hotRiser, -170, -40, t.chaud + 0.1, t.sous - 0.35); // left of its riser, never on it

  /* ── 13.5 → 17.64: the hand, then THE handle ── */
  const toKid = t.sous - 0.12;
  cut(toKid, SET.SCENE, KID, {
    ...STAGED, ...L_STORY, xwall: 0, flush: 0.85, cold: 0.45, hot: 1, heat: 0.88, steam: 0.75, kid: 1, reach: 0.55,
    melt: 0.4, spool: 0, litHandle: 1,
  });
  // « Sous le jet, ton enfant »: the hand goes into it, the steam thickens
  st(toKid + 0.1, t.enfant - toKid, { reach: 1, steam: 0.95 }, "sine.inOut");
  path([[toKid, KID], [t.seule - 0.2, KID_2], [t.manette, HANDLE_END], [t.tobench, HANDLE_IN]], { from: "go", to: "go" });
  st(t.seule, 0.8, { steam: 0.6, room: 0.9 }, "sine.inOut");
  st(t.seule - 0.15, 0.6, { kid: 0, reach: 0.4 }, "sine.in"); // the camera leaves the hand: the arm it would brush is gone
  chip("chip-manette", null, 420, 560, t.manette - 0.08, t.tobench - 0.2); // the top slot, above the handle
  D.punch(t.manette, 0.06, { hold: 0.18, down: 0.4 });
}
