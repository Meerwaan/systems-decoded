// DOSSIER 080 — La porte du lave-linge : the world. The contract between the acts:
//   · SET: the laundry room (SCENE) — the whole film, the autopsy too: there is no bench — and the road (ROUTE, beat `abo`)
//   · FIRST   the state on the first frame: the closed list of numbers the acts may move
//   · POSE0   the camera of the first frame, VIEW the poses one act hands to the next, `coast` the drum that stops
//   · apply   what each number does, every frame
// THE AUTOPSY STAYS IN THE ROOM: on `ouvre` the lock is cut to SHOW (`seat` 1), in front of the porthole and exactly on the
// line of a camera at az −46: the lit porthole, out of focus, is its halo, the drum turns behind it, the room falls in the
// half-light (`place` 0.3, never 0). plan.js says the frame and the azimuths.
import {
  DEG, SIZE, ROOM, LAMP, CAB, PANEL, DOOR, HANDLE, DRUM, RPS, RPM, SOCKET, PLUG, LOCK, SHOW, SHOW_YAW, STACK, EXPLODE, BLADE, SLIDE, KID, ROUTE, hookOf, pawlOf,
} from "./plan.js";
import { setMood } from "@kit/blocks.js";
import { buildBuanderie } from "./buanderie.js";
import { buildVerrou } from "./verrou.js";
import { buildEnfant } from "./enfant.js";
import { buildRoute, lightRoute } from "./route.js";

export const SET = { SCENE: 1, ROUTE: 2 };
export { SIZE };

/** Aim at a point (cm, plan.js frame). */
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });
/** Aim at a point of the lock (cm, the LOCK's frame), shown or mounted: L(SHOW, x, y, z), L(LOCK.home, x, y, z). */
export const L = (home, x = 0, y = 0, z = 0) => {
  const a = home === SHOW ? SHOW_YAW * DEG : 0;
  return T(home[0] + x * Math.cos(a) + z * Math.sin(a), home[1] + y, home[2] - x * Math.sin(a) + z * Math.cos(a));
};

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }. `dof` on the CLOSE-UPS only (CLOSE). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) };
const CLOSE = { dof: LOOK.dof };
const P = { shift: 0, side: 0, roll: 0, drift: 0, dof: 0 };

// The first frame is the hook (docs/080-actes.md « Les candidates », A). PROVISIONAL: set on stubs; the planche of the four,
// sets and dressing done, chooses. The title card holds the top slot (436–790) until 4.54 s: the porthole is framed UNDER it.
export const POSE0 = { ...T(14, 42, 40), d: 236, az: -20, el: -5, fov: 39, shift: -275, side: 50, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.SCENE,
  // the room and the machine (buanderie.js) — `place` 1 the room lit → 0.3 the autopsy's half-light · `lamp` the light inside
  // the drum · `spin` 1 full speed (smeared) → 0 at rest: also the header's rpm · `motor` 1 the drum is driven (its angle is
  // the film's time) → 0 its angle is `turn` alone (use coast()) · `turn` turns · `tremble` the door shakes in its frame ·
  // `door` degrees open · `pane` the front panel round the lock: 0 painted steel → 1 X-ray · `plug` 1 in the wall → 0 out
  place: 1, lamp: 1, motor: 1, turn: 0, spin: 1, tremble: 1, door: 0, pane: 0.7, plug: 1,
  // the child (enfant.js) — `kid` there or not · `grip` 1 both hands on the handle → 0 let go, standing, waiting · `pull` the effort
  kid: 1, grip: 1, pull: 0.6,
  // the lock (verrou.js) — `seat` 0 in the machine, 1 shown in front of the porthole (on a cut only) · `explode` · `section`
  // its cover and side walls cut away · `live` the small light that says it holds (first frame) · `power` the current in the
  // resistance (and the machine's running light) · `heat` the blade's glow · `bend` the blade's curve: it alone moves the
  // pawl (pawlOf) · `slide` 0 it holds the hook → 1 let go (only once bend < 0.35) · `layers` the two metals told apart, one
  // stretching more · `solo` the blade alone
  seat: 0, explode: 0, section: 0, live: 1, power: 1, heat: 1, bend: 1, slide: 0, layers: 0, solo: 0,
  // the road (route.js) — metres before the mast
  car: 30,
  // the light: what it stands around, `mood` 0 veille → 1 signal, `gel` a coloured light over everything
  fx: 5, fy: 45, fz: 45, fs: 95, mood: 0, gel: 0,
};

/** The poses one act hands to the next (complete). Set on STUBS by the architect: provisional, see docs/journal/080-architecte.md. */
export const VIEW = {
  // the lock in the machine, through the front panel (`pane` 1), the porthole beside it (promise: `kid` 0)
  lock: { ...P, ...L(LOCK.home, -5, 0.5, 3), d: 56, az: 26, el: 9, fov: 40, shift: 130 },
  // the plug in its socket, beside the machine
  plug: { ...P, ...T(54, 57, -28), d: 84, az: 34, el: 10, fov: 34 },
  // the child whole, from behind, against the porthole
  scene: { ...P, ...T(15, 42, 50), d: 168, az: -34, el: 3, fov: 42 },
  // the lock shown, shut, in front of the porthole (« Alors… »)
  show: { ...P, ...L(SHOW, 0, -0.4, 1), d: 45, az: -46, el: 12, fov: 34, shift: 145, dof: 10 },
  // …and apart: every piece reads (sharp in front, the porthole soft behind)
  exploded: { ...P, ...L(SHOW, 0, -0.6, 1.8), d: 55, side: 78, shift: 130, roll: 9, az: -38, el: 18, fov: 34, dof: 10 },
  // the blade alone, from its edge: the two metals
  blade: { ...P, ...L(SHOW, 0.3, -0.6, 0), d: 33.5, az: -50, el: 12, fov: 34, shift: 135, dof: 10 },
  // the lock in section, shown: hook, slide, pawl, blade, resistance in one profile; the drum behind
  profile: { ...P, ...L(SHOW, 0, 0, 0.9), d: 41, az: -50, el: 9, fov: 34, shift: 135, dof: 10 },
  // THE CLIMAX: in the machine, from the lock's side: the lock in section in front, the porthole and its drum just behind
  climax: { ...P, ...L(LOCK.home, 0.2, 0, 1.2), d: 34, az: 45, el: 8, fov: 40, shift: 110, dof: 14 },
  // the door that lets go, the child who waits
  open: { ...P, ...T(24, 50, 60), d: 215, az: -32, el: 5, fov: 42 },
  // the machine whole
  whole: { ...P, ...T(4, 46, 30), d: 190, az: -28, el: 6, fov: 40 },
  // the turret by the road, seen from beyond it: the car arrives toward us from the horizon, passes under it (panel above y 790)
  route: { ...P, ...T(-105, 350, 0), d: 1120, az: 180, el: 0, fov: 36, shift: -156 },
};

/** What a cut to the AUTOPSY sets, whatever came before: the lock in front of the lit porthole, hot and holding, the drum turning. */
export const BENCHED = {
  seat: 1, kid: 0, place: 0.3, lamp: 1, motor: 1, spin: 1, tremble: 0, door: 0, pane: 0, plug: 1,
  explode: 0, section: 0, live: 0, power: 1, heat: 1, bend: 1, slide: 0, layers: 0, solo: 0,
  mood: 0, gel: 0, fx: SHOW[0], fy: SHOW[1], fz: SHOW[2] + 2, fs: 14,
};
/** What a cut to the STORY sets: the room lit, the machine whole, the lock in it. `spin`, `motor`, `power`, `heat`, `bend`, `slide`, `door`, `grip`, `pull` are the act's. */
export const STAGED = {
  seat: 0, kid: 1, place: 1, lamp: 1, pane: 0, plug: 1, tremble: 0, explode: 0, section: 0, live: 0, layers: 0, solo: 0,
  mood: 0, gel: 0, fx: 5, fy: 45, fz: 45, fs: 95,
};
/** What a cut INSIDE THE MACHINE'S FRONT sets (the climax): the lock in its place, the panel and its case in section, the drum just behind. Over STAGED. */
export const SECTION = { ...STAGED, kid: 0, pane: 1, section: 1, place: 0.32, lamp: 0.4, fx: LOCK.home[0], fy: LOCK.home[1], fz: LOCK.home[2] + 2, fs: 22 };

const frac = (x) => x - Math.floor(x);
/** Turns per second drawn at full speed, rounded so that the drum is at the same angle on the last frame as on the first. */
const DUR = (typeof window !== "undefined" && window.__EPISODE?.duration) || 60;
export const RATE = Math.round(RPS * DUR) / DUR;
/** THE DRUM COASTS TO A STOP, from `from` to `to` (seconds), without a jump: it leaves at full speed, brakes evenly. Call it once
 *  per coast; afterwards the drum is at rest until a cut (or D.now) says motor: 1, spin: 1. */
export function coast(D, from, to) {
  const a = frac(RATE * from);
  D.now(from, { motor: 0, turn: a });
  D.st(from, to - from, { turn: a + (RATE * (to - from)) / 2 }, "power1.out");
  D.st(from, to - from, { spin: 0 }, "none");
}

export function buildWorld(stage) {
  const { scene } = stage;
  const buanderie = buildBuanderie();
  const verrou = buildVerrou();
  const enfant = buildEnfant();
  const route = buildRoute();
  stage.lights.key.shadow.normalBias = 0.25; // big flat panels under a raking key: no stripes
  scene.add(buanderie.group, verrou.group, enfant.group, route.group);
  stage.grade.gel.set(0xff5b2e);

  // what each file reads, kept between frames (no allocation in apply)
  const BP = { place: 1, lamp: 1, angle: 0, spin: 1, tremble: 0, door: 0, pane: 0, power: 1, plug: 1 };
  const VP = { seat: 0, explode: 0, section: 0, live: 0, power: 1, heat: 1, bend: 1, slide: 0, layers: 0, solo: 0, hook: 0, place: 1 };
  const KP = { kid: 1, grip: 1, pull: 0, tremble: 0, door: 0 };
  const RP = { car: 30 };

  return {
    buanderie, verrou, enfant, route,
    /** Every frame (and sixteen times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const px = stage.pixelScale();
      const onRoad = S.set === SET.ROUTE;
      buanderie.group.visible = verrou.group.visible = !onRoad;
      route.group.visible = onRoad;
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.3);
      scene.fog.density = 0.00004;
      stage.lights.rim.color.set(0xffe6cc); // the kit's rim is green: here nothing is green but what lives
      stage.lights.rim.intensity = 0.7;
      if (onRoad) {
        enfant.group.visible = false;
        RP.car = S.car;
        route.update(RP, time, px);
        lightRoute(stage);
        return;
      }
      for (const k in BP) BP[k] = S[k] ?? 0;
      BP.angle = S.turn + (S.motor > 0.5 ? RATE * time : 0);
      buanderie.update(BP, time, px);
      for (const k in KP) KP[k] = S[k];
      enfant.update(KP, time, px);
      const at = S.seat > 0.5 ? SHOW : LOCK.home;
      verrou.group.position.set(at[0], at[1], at[2]);
      verrou.group.rotation.y = S.seat > 0.5 ? SHOW_YAW * DEG : 0;
      for (const k in VP) VP[k] = S[k] ?? 0;
      VP.hook = hookOf(S.door);
      verrou.update(VP, time, px);
      // PROVISIONAL light (set on stubs; buanderie.js owns the room's real lamps — its journal says what to keep here)
      stage.lights.key.intensity = 1.5 + (S.seat > 0.5 ? 0.7 : 0);
      stage.lights.hemi.intensity = 0.2 * S.place;
      stage.lights.fill.intensity = 0.15 * S.place;
      // the autopsy (verrou.js lights it from the side): the key steps back, the porthole behind draws the pieces' rims
      if (S.seat > 0.5) { stage.lights.key.intensity = 2.1; stage.lights.rim.intensity = 0.5; stage.lights.hemi.intensity = 0.12; }
    },
  };
}

export { DEG, ROOM, LAMP, CAB, PANEL, DOOR, HANDLE, DRUM, RPS, RPM, SOCKET, PLUG, LOCK, SHOW, SHOW_YAW, STACK, EXPLODE, BLADE, SLIDE, KID, ROUTE, hookOf, pawlOf };
