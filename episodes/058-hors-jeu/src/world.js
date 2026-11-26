// DOSSIER 058 — Hors-jeu : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by model.js, stade.js and this file)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// Three sets. The STADIUM (stade.js): a stadium seen like an X-ray — the pitch, the bowl and its roof, the ten tracking
// cameras under the rim (solid: they are the system), the twenty-two players as glass figures and their skeletons of
// 29 points, the referee, the offside line. The BENCH: the ball alone on its pool of light, and around it the lab of
// act 2 (model.js → buildLab: the kicker, one tracking camera, the strobe of a runner). The BOOTH: the video referee's
// desk, on the same dark floor (SET.BOOTH; the ball is hidden there). The ball is ONE object, re-parented: in the
// stadium it rides ballAt(clock) (plan.js), on the bench it stands on the origin — the cut matches on it.
// Three colours. signal is the threat: your teammate's toe past the line, « refusé ». veille is the system alive: the
// sensor, the cameras' lenses and cones, the skeletons, the offside line, the ten samples. ink is the rest.
//
// THE STORY (docs/faits/058-hors-jeu.md; the scene is reconstituted, `sources` says so): Euro 2024, Germany–Denmark —
// a team-mate is past the line « d'une pointe de pied » at the instant the ball is played; you score; the goal is
// disallowed. The image never names a player, never shows a club, a logo or a broadcast's graphics; the contact on the
// ball is a generic foot (the real gesture is not sourced). The sensor DATES the contact; it sees no player (the
// cameras do): never an image where the ball « looks » at a toe.
//
// THE STORY CLOCK. `clock` is story seconds, 0 = the passer's contact. Players and ball are functions of it (plan.js):
// the acts run it (in slow motion: the voice takes ≈ 3 s for 1 story second), freeze it, rewind it. The header shows
// it (main.js) and counts the sensor's measures from it (500 a second). On the bench it keeps its value (the bench
// does not draw the stadium): act 2 may run it on « cinq cents fois par seconde » — the counter climbs.
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import { BALL, LAB, ballAt, KICK_DIR, CONTACT_BALL } from "./plan.js";
import { buildModel, buildLab, MODEL } from "./model.js";
import { buildStade } from "./stade.js";

export const SET = { BENCH: 0, STADE: 1, BOOTH: 2 };
/** ≈ the radius of the system on the bench (the ball, its panels lifted): sizes the bench, its light, its shadows. */
export const SIZE = 16;
/** The sensor's rate and the cameras' (the header's counter, `sources`). */
export const RATE = { sensor: 500, cams: 50 };
/** Where the ball stands in the stadium on the cut to the bench (benchCut's origin): against the passer's boot. */
export const HOME = CONTACT_BALL;

/** The studio (kit/lib/stage.js, docs/recette-agents.md « Les options du plateau »). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof`    the lens on the CLOSE-UPS only (the poses that spread CLOSE): the sensor, the boot on the ball, the toe at
 *           the line. The hook, the wide shots, the exploded view, the stadium stay sharp everywhere.
 *  `air`    off (no gain shown at 270 px yet — try it on the floodlights of the rim, behind the players, if anywhere)
 *  `finish` the surface of the solid parts (the sensor, the cameras, the boots' soles) */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };
const P = { side: 0, roll: 0, drift: 0, dof: 0 };

// The first frame is the hook, « Tu marques. Un orteil te l'annule. » — candidate A of docs/058-actes.md (« Derrière le
// ballon »): low on the grass, just behind the ball that leaves the passer's boot (clock 0.02, squashed, its sensor
// glowing through the glass envelope), the offside line across the grass beyond it, your team-mate's toe on it, the
// defenders, you, the goal. PROVISIONAL (set on the stubs): the planche of the candidates chooses it, pasted here
// before the acts are staged.
export const POSE0 = { tx: -660, ty: 22, tz: 630, d: 115, az: -140, el: -4, fov: 44, shift: -90, ...P, side: 0 }; // E1 (planche .cache/planches/058/image0-e.jpg): ball ≈ 40 %, line and defence behind, boot in the strike
export const FIRST = {
  set: SET.STADE,
  // the story clock (story seconds, 0 = the contact)
  clock: 0.02,
  // the stadium — see stade.js
  shell: 1, cams: 0.25, bodies: 1, skel: 0, toe: 0, second: 0, line: 1, sweep: 1, band: 0, refEar: 0,
  // the ball — see model.js
  explode: 0, xray: 0.55, squash: 0.6, wave: 0, heart: 1.2, trace: 0, spike: 0, stream: 0,
  // the lab and the booth (bench) — see model.js → buildLab
  kicker: 0, kick: 0, lab: 0, frames: 0, ticks: 0, booth: 0, slide: 0,
  // the light: what it stands around (`fx, fy, fz`, `fs` its size), `mood` 0 veille → 1 signal (held frank), `gel`
  // a coloured light over the whole scene (it multiplies: black stays black), the bench's pool and grid
  fx: -660, fy: 24, fz: 630, fs: 300, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

/** The poses one act hands to the next (complete). PROVISIONAL unless marked « vu » (docs/journal/058-architecte.md):
 *  set on the stubs; the décors' journals give the poses that frame the real thing. [S] stadium · [B] bench · [V] booth. */
export const VIEW = {
  // [S] act 1 ends here, close on the ball against the passer's boot (clock 0) — act 2 cuts to the bench from it (benchCut, origin HOME)
  pass: { tx: CONTACT_BALL[0], ty: CONTACT_BALL[1], tz: CONTACT_BALL[2], d: 130, az: -100, el: 8, fov: 28, shift: 120, ...P, ...CLOSE },
  // [S] low behind your team-mate's boot, looking at the goal: the toe at the line in front, the net 22 m behind it, the referee ahead on the right (hook « orteil » → promesse)
  toeGoal: { tx: 3, ty: 6, tz: 0, d: 95, az: -95, el: 4, fov: 40, shift: -120, ...P },
  // [S] along the line of defence, low (scene) — the four defenders and your team-mate at their height
  defence: { tx: -340, ty: 80, tz: 150, d: 2300, az: -18, el: 9, fov: 34, shift: 40, ...P },
  // [S] the toe at the line, on the grass: looking along the line (−z), the team-mate's toe in front, past it (+x right)
  toe: { tx: 3, ty: 3, tz: 0, d: 82, az: 6, el: 6, fov: 36, shift: 120, ...P, ...CLOSE },
  // [S] the roof rim and its cameras, from the pitch looking up (repos « Sous le toit »)
  roof: { tx: -500, ty: 3560, tz: 4300, d: 560, az: 112, el: -16, fov: 34, shift: 0, ...P },
  // [S] the players as skeletons, mid-shot (repos « Chacun devient un squelette »)
  skeletons: { tx: -450, ty: 90, tz: 0, d: 1700, az: -15, el: 14, fov: 34, shift: 40, ...P },
  // [S] the 22 frozen skeletons from above, the line across the frame (reponse « 22 squelettes, à l'arrêt »)
  wide: { tx: -500, ty: 0, tz: 400, d: 6600, az: -6, el: 36, fov: 54, shift: 60, ...P },
  // [S] the line falling on the second-last defender (reponse « Une ligne tombe »)
  fall: { tx: 0, ty: 120, tz: -260, d: 760, az: -125, el: 8, fov: 34, shift: 60, ...P },
  // [S] the referee, hand to his earpiece (comment « l'arbitre décide »)
  ref: { tx: 1030, ty: 150, tz: 110, d: 330, az: 55, el: 4, fov: 30, shift: 40, ...P, ...CLOSE }, // clock 2.4; tx = 591 + 180·clock
  // [S] the stadium whole, the match going on (like, abo)
  stadium: { tx: -2600, ty: 600, tz: 0, d: 8600, az: 90, el: 18, fov: 46, shift: 0, ...P },
  // [B] the whole ball on the bench, just after the cut (benchCut gives the exact same picture as VIEW.pass)
  ball: { tx: 0, ty: BALL.r, tz: 0, d: 130, az: -100, el: 8, fov: 28, shift: 120, ...P, ...CLOSE },
  // [B] the exploded view — sharp: every part reads
  exploded: { tx: 0, ty: 21, tz: 0, d: 165, az: -40, el: 16, fov: 28, shift: 110, ...P },
  // [B] the sensor at the centre, on its suspension
  sensor: { tx: 0, ty: BALL.r + 10, tz: 0, d: 42, az: -36, el: 12, fov: 28, shift: 80, ...P, ...CLOSE }, // ball open (closed: ty BALL.r)
  // [B] the boot on the ball, « l'instant de la passe »
  kick: { tx: -16, ty: 14, tz: 0, d: 110, az: -15, el: 4, fov: 28, shift: 60, ...P, ...CLOSE },
  // [B] the strobe from the side: the stride horizontal in the picture, the two toes, the line, the ten ticks
  strobe: { tx: LAB.strobe[0], ty: 8, tz: LAB.strobe[2], d: 120, az: 0, el: 14, fov: 28, shift: 60, ...P },
  // [V] the booth: over the video referee's shoulder, his screen
  booth: { tx: -15, ty: 112, tz: 0, d: 270, az: 45, el: 14, fov: 30, shift: 60, ...P },
};
/** What a cut to the bench sets, whatever came before (the clock keeps its value: the header still reads it). */
export const BENCHED = {
  explode: 0, xray: 0, squash: 0, wave: 0, heart: 0.3, trace: 0, spike: 0, stream: 0,
  kicker: 0, kick: 0, lab: 0, frames: 0, ticks: 0, booth: 0, slide: 0,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: 0, fy: BALL.r, fz: 0, fs: SIZE,
};
/** What a cut to the stadium sets (the clock is the act's to say). */
export const STAGED = {
  shell: 1, cams: 0.25, bodies: 1, skel: 0, toe: 0, second: 0, line: 0, sweep: 0, band: 0, refEar: 0,
  explode: 0, xray: 0.55, squash: 0, wave: 0, trace: 0, spike: 0, stream: 0,
  kicker: 0, kick: 0, lab: 0, frames: 0, ticks: 0, booth: 0, slide: 0, gel: 0, fs: 600,
};
/** What a cut to the booth sets. */
export const BOOTHED = { ...BENCHED, booth: 1, slide: 0, fx: 0, fy: 110, fz: 0, fs: 160 };

export function buildWorld(stage) {
  const { scene } = stage;
  const hero = buildModel();
  const lab = buildLab();
  const stade = buildStade();
  const bench = makeBench(SIZE);

  // the ball's mount: it carries the ball along its path (turned to the kick, so the kicked side −x meets the boot) and
  // the trace, which does not spin; the ball spins inside it
  const mount = new THREE.Group();
  mount.add(hero.root, hero.trace);
  hero.trace.position.set(0, MODEL.radius + 16, 0);
  const KICK_YAW = Math.atan2(-KICK_DIR[2], KICK_DIR[0]);
  scene.add(stade.group, bench.group, lab.group, mount);

  const at = [0, 0, 0];
  return {
    hero, lab, stade, bench, mount,
    /** Every frame (and several times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const inStade = S.set === SET.STADE;
      const inBooth = S.set === SET.BOOTH;
      stade.group.visible = inStade;
      bench.group.visible = !inStade;
      lab.group.visible = !inStade;

      // the ball: along its story in the stadium, on the origin of the bench, absent from the booth
      if (inStade) {
        ballAt(S.clock, at);
        mount.position.set(at[0], at[1], at[2]);
        mount.rotation.y = KICK_YAW;
        // before the contact it rolls on the grass (≈ 10 m/s); after it, the flick's spin (story seconds)
        hero.root.rotation.z = S.clock < 0 ? S.clock * 90 : -S.clock * 30;
      } else {
        mount.position.set(LAB.ball[0], LAB.ball[1], LAB.ball[2]);
        mount.rotation.y = 0;
        hero.root.rotation.z = 0;
      }
      mount.visible = !inBooth;
      hero.pose(S, time);

      if (inStade) stade.update(S, time);
      lab.update({
        kicker: inStade || inBooth ? 0 : S.kicker, kick: S.kick, lab: inStade || inBooth ? 0 : S.lab,
        frames: S.frames, ticks: S.ticks, booth: inBooth ? S.booth : 0, slide: S.slide,
      }, time);

      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, inStade ? S.mood * 0.4 : 0);
      bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      scene.fog.density = inStade ? 0.000035 : bench.fog(stage.cam.d);
    },
  };
}
