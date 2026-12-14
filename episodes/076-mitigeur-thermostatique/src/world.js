// DOSSIER 076 — Le mitigeur thermostatique : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by douche.js and mitigeur.js; the frame is the 073 bathroom's)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// ONE place, no bench (docs/standard-064.md: a real place, never a grid in the dark): the 073's bathroom on a winter morning
// (douche.js imports it as it is — tiled floor, faience, the frosted window in the left wall and its LOW SUN landing on the
// shower tray, the basin, the WC — and adds the glass screen, the plumbing in the wall, the cistern's inside, the jet, the
// steam, the child's forearm) and THE SYSTEM (mitigeur.js): a chrome bar thermostatic mixer on the back wall of the shower,
// its column and round head, and in the bar's right end THE CARTRIDGE (spool, seats, the wax cup, the piston, the spring).
// The autopsy happens IN the bathroom: the room recedes (`room` 0.35), it never goes black; the X-rays open only to see
// inside — the wall (`xwall`: the pipes, the cistern), the chrome bar (`see`) — for one or two sentences, then all is solid.
// Three colours. signal is the threat: the hot water (`hot`, `heat`). ink is the cold water (a cold white: never blue) and
// everything else; the sun is ink (a warm white). veille is the system alive: the handle's ring (`litHandle`), the wax
// (`litWax`), the chute's path of the water that touches you (`safe`).
//
// EXACTITUDE (docs/faits/076-contre-verification.md, « À ne pas dire »): NO temperature figure anywhere during the flush —
// no thermometer, no gauge climbing to 60 °C; the only 60 is the giant figure of « Ton ballon à soixante degrés », kicker
// « Ton ballon ». The picture never promises « même sans eau froide, toujours » (the climax shows THIS shower stopping, no
// banner of a guarantee). Hot left / cold right is an image choice, never labelled as a rule. Not « tous » the mixers are
// wax: no caption says so. The cartridge's parts are a reconstruction (sources): the patents' order, no brand.
//
// THE HEADER (main.js): the clock reads the cold water in words — « Froide » / « Faible » / « Coupée » (signal) — off
// `cold`; « Part chaude » the hot share of what reaches the head, in %, off `hot`, `cold` and `spool` (a reading of the
// picture, never a temperature). Nothing to do in the acts: move the numbers, the header follows.
import * as THREE from "three";
import { setMood } from "@kit/blocks.js";
import { DEG, SIZE, ROOM, WALL, WINDOW, SUN, TRAY, DRAIN, WC, BASIN, SCREEN, PIPES, CISTERN, MIXER, COLUMN, HEAD, JET, CARTRIDGE, EXPLODE, explodeOf, FLUSH, cisternLevel, drinking, HAND } from "./plan.js";
import { buildDouche } from "./douche.js";
import { buildMitigeur } from "./mitigeur.js";

/** One set. `set` stays in the state for the director's cut(); there is no bench. */
export const SET = { SCENE: 1 };
export { SIZE };

/** Aim at a point (cm, plan.js frame). */
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE), ≤ 8; `air` off until a planche shows the window's contre-jour
 *  on the steam gains at 270 px; `finish` on the solids (the chrome, the brass). */
const ENV_K = 0.6; // the room's panorama as scene.environment (0: off): the chrome reflects the bathroom
const KEY_COL = 0xf6f7fa, KEY_K = 2.5; // the 073's neutral key (white faience, white porcelain, chrome)
const KEY_WARM = new THREE.Color(0xffd6a8), RIM_WARM = new THREE.Color(0xffc488); // retouche v2: the story's low sun
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) };
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook, « Quelqu'un tire la chasse : ta douche peut brûler » (docs/076-actes.md « Les candidates »):
// low in the shower, in contre-plongée toward the window (contre-jour): the round head and its jet, STEAMING, lit through
// the steam by the window; the child's hand under the spray; the chrome mixer on the wall, its handle ring veille, small but
// readable; through the misted glass screen, the WC FLUSHING (flush already running) and, in X-ray, the cistern drinking
// on the cold pipe. PROVISIONAL (candidate A, set on stubs): the planche of the candidates, after the sets and the dressing,
// chooses it. The title card (hookTitle) holds the top slot down to y ≈ 790 until ≈ 4.2 s: the subject is framed UNDER it.
// Retouche 13/12 (M3): under the head, looking up at az 46 (never 30–38: the column's halo): the round head and its jet at
// the top, the child's forearm in from the right under the title, the chrome bar and its hot riser below, the faience sharp.
// Was I5 (az 70: the window's glare on the chrome at the centre, the steam a milky veil, the head out of the frame).
// Retouche v2 (13/12, K5): almost frontal and low (az 14, never 30–38), the bar whole and ≈ 65 % of the width, its handle
// left of x 905 (the app's buttons); the forearm in from the right above it, the hand over the bar under the jet; the jet
// to the left of the hand, no longer a curtain across the bar. Was M3 (az 46: the bar ran off the right edge).
export const POSE0 = { tx: 146, ty: 118, tz: -40, d: 105, az: 14, el: -22, fov: 64, shift: 0, side: 30, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.SCENE,
  /* ── the place (douche.js) ── */
  room: 1, //      the room's light: 1 the bathroom in its morning sun … 0.35 a dim backdrop (the autopsy). Never 0
  sun: 1, //       the low sun through the frosted window (0–1)
  flush: 0.22, //  the WC's flush cycle 0 → 1 (plan.js FLUSH): 0 and 1 rest; 0.5–0.95 the cistern REFILLS (« boit »). Ramp it
  xwall: 0.5, //   the wall and the cistern in X-ray: the pipes, the tee, the cistern's water and fill valve, drawn through (0–1)
  cold: 0.75, //   the cold water flowing (pipes, cistern branch, the bar's cold port): 1 full … 0 none (« coupée »)
  hot: 1, //       the hot water flowing (its riser, the bar's hot port): 1 full … 0 none (the spool shut it, or the chute's grey)
  heat: 0.55, //   the mixed water's tint where it shows (bar in X-ray, column, the cup's chamber): 0 tepid ink … 1 hot signal
  flow: 1, //      the shower running: 1 the full spray … 0 stopped (the last drops fall off the plate)
  steam: 0.65, //  the steam off the jet and the tray, lit by the window (0 none … 1 thick, scalding)
  kid: 1, //       the child's forearm in the shower (0 absent … 1 there; never the body)
  reach: 1, //     the child's palm: 1 under the spray … 0 pulled back (« brûler »)
  safe: 0, //      the chute: the water that touches you — cup, column, head, jet, the hand — glows veille (0–1)
  /* ── the system (mitigeur.js) ── */
  see: 0, //       the chrome bar turns to X-ray glass: the cartridge seen inside, solid brass (0 chrome … 1 glass)
  section: 0, //   the cartridge (and the bar round it) in section, +z half away: the cup open on its wax, the spool, the seats (0–1)
  explode: 0, //   « on l'ouvre »: the handle unscrews and the cartridge comes out along +x in cascade (plan.js EXPLODE)
  melt: 0.4, //    the wax: 0 solid, matte … 1 molten, glossy, SWOLLEN against the membrane
  spool: 0, //     the spool between its seats: 0 balanced · +1 against the hot seat (hot shut) · −1 against the cold seat
  litWax: 0, //    the cup and its wax glow veille (« le cœur »; 0–1)
  litHandle: 0.5, // the temperature handle's ring glows veille: the system on watch, small but readable (0–1)
  calc: 0, //      limescale: a white crust on the spool and its seats (« gripper », « le calcaire »; 0–1)
  knob: 0.5, //    the temperature handle's turn: 0 the cold stop … 1 the 38 °C stop (« d'un bout à l'autre »)
  /* ── the light ── */
  // what it stands around (fx, fy, fz) and its size fs; mood 0 veille → 1 signal (held frank); gel (multiplies)
  fx: 140, fy: 110, fz: -45, fs: 70, mood: 1, gel: 0,
};

// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
/** The poses (complete). PROVISIONAL, set on STUBS: the sets' journals give better ones (docs/journal/076-*.md). */
export const VIEW = {
  hook: POSE0,
  /* ── the story ── */
  // the child's hand under the spray, the steam in contre-jour, the mixer at the right (« Sous le jet, ton enfant »)
  kid: { ...P, ...T(142, 112, -32), d: 95, az: 48, el: 2, fov: 40, shift: 0 },
  // the same, lower in the frame: the giant figures of the promesse (60 degrés, 1 seconde) stand above (y < 790)
  kidLow: { ...P, ...T(148, 112, -28), d: 110, az: 48, el: 4, fov: 40, shift: -150 },
  // the wall in X-ray, from the room, one travel along the cold pipe (« Le réservoir boit ton eau froide »): wallWC the WC
  // and its cistern drinking (flush in its refill), the flexible, the angle valve → wallMix the tee, the two risers, the mixer
  wallWC: { ...P, ...T(20, 50, -66), d: 240, az: 14, el: 8, fov: 40, shift: -60 },
  wallMix: { ...P, ...T(125, 65, -66), d: 230, az: -10, el: 6, fov: 40, shift: -60 },
  wallAll: { ...P, ...T(72, 62, -66), d: 330, az: 8, el: 5, fov: 40, shift: -40 },
  // the temperature handle, close, three quarters (« Ta seule chance : la manette »; the comment's knob)
  handle: { ...P, ...CLOSE, ...T(158, 110, -58), d: 48, az: 32, el: 8, fov: 34, shift: 40 },
  /* ── the autopsy ── */
  // the mixer whole, three quarters, plein, on the faience's halo (« Alors… »): bar, handles, the column's foot
  whole: { ...P, ...T(136, 118, -61), d: 165, az: 34, el: 12, fov: 34, shift: 0 },
  // the exploded cartridge along +x, the bar's own axis (« …on l'ouvre »): three quarters, tight, the brass line ≈ 76 % of
  // the width from the bar's dark mouth to the head's spindle (tip at x ≈ 915, above y 880: clear of the app's buttons);
  // the faience blurred behind (dof: the one close-up of the autopsy's opening), the window's cold edge on the brass
  exploded: { ...P, ...CLOSE, ...T(172, 110.5, -61), d: 60, az: 44, el: 14, fov: 36, shift: 220 },
  // the cup alone, close, in section (« le cœur : une coupelle de cire »)
  heart: { ...P, ...CLOSE, ...T(150.8, 110.2, -61), d: 15, az: 40, el: 22, fov: 32, shift: 0 },
  // the cartridge in place, in section (section 1, see 1): the principle, the rest, the climax's close shot
  section: { ...P, ...T(151, 110, -61), d: 36, az: 14, el: 8, fov: 32, shift: 0 },
  // the same, lower in the frame: the giant figure ×10 à ×20 above, the cartridge under it
  sectionLow: { ...P, ...T(151, 114, -61), d: 70, az: 18, el: 8, fov: 32, shift: -190 },
  /* ── the climax ── */
  // the mechanism, big, three quarters, plein cadre (« Alors la cire gonfle… le chaud se ferme »)
  climaxClose: { ...P, ...CLOSE, ...T(150, 110, -61), d: 24, az: 24, el: 10, fov: 34, shift: 0 },
  // the shower, wide, from beyond the right wall toward the window: the jet collapsing to drops, the steam falling, the hand
  // safe, the screen and the WC in contre-jour (« Ta douche s'arrête »)
  climaxWide: { ...P, ...T(143, 118, -36), d: 102, az: 56, el: -11, fov: 42, shift: 110 },
  /* ── the end ── */
  // the water that touches you: from the cup up the column, out of the head, down the jet to the hand (the chute)
  path: { ...P, ...T(145, 135, -45), d: 220, az: 34, el: 6, fov: 38, shift: -60 },
  // the shower calm, the WC flushing behind the misted screen (the like)
  calm: { ...P, ...T(92, 90, -40), d: 290, az: 30, el: 7, fov: 52, shift: 0 },
};

/** What a cut to the AUTOPSY sets (no bench: the bathroom recedes around the system), whatever came before.
 *  `see`, `section`, `explode`, `melt`, `spool`, `litWax`, `calc`, `hot`, `cold`, `heat` are the act's. */
export const BENCHED = {
  room: 0.35, sun: 0.45, flush: 0, xwall: 0, flow: 0, steam: 0, kid: 0, reach: 0, safe: 0, litHandle: 0, knob: 0.5,
  mood: 0, gel: 0, fx: 165, fy: 110, fz: -61, fs: 50,
};
/** What a cut to the STORY sets: the bathroom in its sun, everything solid and whole, the shower running.
 *  `flush`, `xwall`, `cold`, `hot`, `heat`, `steam`, `kid`, `reach`, `spool`, `melt` are the act's. */
export const STAGED = {
  room: 1, sun: 1, flow: 1, safe: 0, see: 0, section: 0, explode: 0, litWax: 0, calc: 0, knob: 0.5,
  mood: 1, gel: 0, fx: 140, fy: 110, fz: -45, fs: 70,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const douche = buildDouche();
  const mitigeur = buildMitigeur();
  scene.add(douche.group, mitigeur.group);
  if (ENV_K > 0 && douche.env) { scene.environment = douche.env; scene.environmentIntensity = ENV_K; }
  stage.grade.gel.set(0xff5b2e);

  const DP = { room: 1, sun: 1, flush: 0, xwall: 0, cold: 1, hot: 1, heat: 0, flow: 1, steam: 0, kid: 0, reach: 0, safe: 0, mood: 0 };
  const MP = { see: 0, section: 0, explode: 0, melt: 0, spool: 0, hot: 1, cold: 1, heat: 0, litWax: 0, litHandle: 0, calc: 0, knob: 0.5, safe: 0, room: 1 };

  return {
    douche, mitigeur,
    /** Every frame (and several times per frame: it depends on S and `time` only — nothing allocated). */
    apply(S, time) {
      const px = stage.pixelScale();
      DP.room = S.room; DP.sun = S.sun; DP.flush = S.flush; DP.xwall = S.xwall; DP.cold = S.cold; DP.hot = S.hot; DP.heat = S.heat;
      DP.flow = S.flow; DP.steam = S.steam; DP.kid = S.kid; DP.reach = S.reach; DP.safe = S.safe; DP.mood = S.mood;
      douche.update(DP, time, px);
      MP.see = S.see; MP.section = S.section; MP.explode = S.explode; MP.melt = S.melt; MP.spool = S.spool; MP.hot = S.hot;
      MP.cold = S.cold; MP.heat = S.heat; MP.litWax = S.litWax; MP.litHandle = S.litHandle; MP.calc = S.calc; MP.knob = S.knob;
      MP.safe = S.safe; MP.room = S.room;
      mitigeur.update(MP, time, px);
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.3);
      // retouche v2: in the story (room ≥ 0.8, the sun up) the key takes the low sun's colour and the rim turns to a warm
      // contre-jour on the chrome and the steam; the cuts (room ≤ 0.7) keep the 073's neutral key
      const w = S.sun * Math.min(1, Math.max(0, (S.room - 0.75) / 0.2));
      stage.lights.rim.color.set(0xffe2c4).lerp(RIM_WARM, w); stage.lights.rim.intensity = 0.8 + 0.9 * w; // a sun's rim, never a neon
      stage.lights.fill.color.set(0xfff0e0);
      stage.lights.key.color.set(KEY_COL).lerp(KEY_WARM, 0.6 * w); stage.lights.key.intensity = KEY_K * (1 - 0.12 * w);
      stage.lights.fill.intensity = 0; stage.lights.hemi.intensity = 0.06;
      scene.fog.density = 0.00002;
    },
  };
}

export { DEG, ROOM, WALL, WINDOW, SUN, TRAY, DRAIN, WC, BASIN, SCREEN, PIPES, CISTERN, MIXER, COLUMN, HEAD, JET, CARTRIDGE, EXPLODE, explodeOf, FLUSH, cisternLevel, drinking, HAND };
