// DOSSIER 077 — Le chargeur qui siffle : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by chambre.js and chargeur.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// ONE place, no bench (docs/standard-064.md: a real place, never a grid in the dark). A bedroom at night (chambre.js: oak parquet,
// white skirting, the back wall painted linen, THE BEDSIDE LAMP lit low on the oak table — the light that has a place —, the
// window's street-lamp bands through the shutter, the low bed, THE SLEEPER painted on the pillow, the phone on the table, THE
// HAND that comes in; and 075's socket, imported), and the system (chargeur.js): THE CHARGER, white, solid, in post A, its USB-C
// cable up to the phone; inside it, seen only through X-ray (`see`) or the exploded view, the diode bridge, the capacitor, THE
// TRANSISTOR, THE TRANSFORMER (ferrite, two copper windings), THE CONTROLLER (the heart).
// The autopsy happens IN the bedroom: the room recedes (`room` 0.3), it never goes black.
// Three colours. signal is the threat: the rings of the whine while it frightens (`mood` 1), the heat (`hot`, `smoke`).
// veille is the system alive: the current (`flow`), the switching (`chop`), the controller (`heart`), the rings once understood
// (`mood` 0). ink is the rest — the lamp and the street lamp are ink (warm white): lit, not luminous.
//
// EXACTITUDE (docs/faits/077-chargeur-qui-siffle.md « À ne pas dire », 077-contre-verification.md): what you hear is the CADENCE
// OF THE PACKETS (burst mode, at low load), never the switching frequency (> 20 000 per second, silent). The whine is NOT a
// fault and says nothing of the battery's state; the vibration is a few micrometres (shown EXAGGERATED: `buzz`, said in
// `sources`) and never damages the charger. Figures on screen: « 20 000 » (vibrations par seconde), « 0,1 » (watt, EU 2019/1782,
// AC-DC ≤ 49 W, no load), « 0 » (the countdown) and the battery % — no frequency in kHz, no 230 V, no temperature, no age, no
// brand, no standard's name. The hand touches an INTACT charger only (`touch` 1 never with `hot` > 0.2 or `smoke` > 0).
//
// THE HEADER (main.js): the clock is the countdown to the full battery, in real seconds (« T−37 s » → « Pleine » on « Zéro »,
// then « Seul » once the cable is off), the story's (said in `sources`); « Batterie » reads `charge` (98 → 99 → 100 %).
// THE EAR (#ear, the top slot, main.js): `ear` shows it, `cad` moves the sound from beyond the band (the switching, silent) into
// it (the packets' cadence, heard), `gaps` lights the pauses of the score (the chute).
import { setMood } from "@kit/blocks.js";
import {
  DEG, SIZE, FLOOR, ROOM, WALL, PLINTHE, WINDOW, STREET, SOCKET, TABLE, LAMP, PHONE, BED, SLEEPER, CHARGER, PULL, chargerAt, CABLE,
  EXPLODE, explodeOf, PACKET, packetOf, RING,
} from "./plan.js";
import { buildChambre } from "./chambre.js";
import { buildChargeur } from "./chargeur.js";

/** One set. `set` stays in the state for the director's cut(); there is no bench. */
export const SET = { SCENE: 1 };
export { SIZE };

/** Aim at a point (cm, plan.js frame). */
const T = (x, y, z) => ({ tx: x, ty: y, tz: z });

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE), ≤ 8; `air` off until a planche shows the lamp's contre-jour
 *  gains at 270 px; `finish` on the solids (the nickel pins, the ferrite, the copper, the shell). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The charger's centre (seated) and a few points the poses aim at.
const C = [CHARGER.axis[0], CHARGER.axis[1], (CHARGER.body.z[0] + CHARGER.body.z[1]) / 2]; // [0, 20, 2.4]
const XC = C[2] + 5.5; // the middle of the exploded view along z

// The first frame is the hook, « Ton chargeur siffle. À côté de ton lit. » (docs/077-actes.md « Les candidates »): at the
// skirting, from −x, a touch from below: the white charger in its socket on the left of centre, ≈ 40 % of the width, UNDER the
// title card (it holds the top slot until ≈ 6.3 s); behind it, soft, the bedside table, the cable rising to the phone, the edge
// of the low bed and the sleeper's head on the pillow; the lamp's warm pool on the wall; the rings of the whine already beating
// (signal). PROVISIONAL (set on stubs: .cache/planches/077/architecte/): the planche of the four, after the sets and the
// dressing, chooses it — candidate C (three quarters, close, the shell lit) is the safe one for « éclairé ».
export const POSE0 = { tx: 0.5, ty: 21, tz: 3, d: 28, az: -52, el: -10, fov: 34, shift: -80, side: 0, roll: 0, drift: 0, dof: 0 }; // passe 5 (17/12): the charger BIG (≈ 50 % of the width), whole, three quarters, a touch from below, on its socket plate against the dark wall, under the title card; 56 % éclairé (planche p5-b). Was, passe 4 (17/12): the camera on the parquet against the wall (−22, 12, 2.5), from the window side, looking up along the skirting: the charger ≈ 38 % of the width, the open nightstand and the bed's lit edge behind it (« À côté de ton lit »), 26 % éclairé. (C4, d 24 az −44: a cube on a wall, no room)

export const FIRST = {
  set: SET.SCENE,
  /* ── the bedroom (chambre.js) ── */
  room: 1, //      the room's light: 1 the bedroom at night as lit (lamp, street) … 0.3 a dim backdrop (the autopsy). Never 0
  lamp: 1, //      the bedside lamp, on its dimmer: the shade lit, its warm pool on the wall and the table (0–1)
  street: 1, //    the street lamp's bands through the shutter, on the back wall and the floor (0–1)
  table: 1, //     passe 6: the nightstand, its lamp and the phone in the frame (1) or out of it (0: « Tu tends l'oreille », seen from the pillow — the lamp still lights)
  wake: 0, //      the sleeper: 0 asleep, the head on the pillow … 1 the head raised, listening (« tu tends l'oreille »)
  charge: 98, //   the phone's battery, in % (98 → 99 → 100): its screen shows it, the header's « Batterie » reads it
  screen: 0.5, //  the phone's screen lit (0 off … 1 full): it lights the cable's end and the table's top
  reach: 0, //     THE HAND: 0 off-frame … 1 by the charger (it comes in from up and right, its forearm leaving the frame)
  touch: 0, //     the hand's gesture at reach 1: 0 a centimetre off the charger, fingers open (hesitating) · 1 the BACK of the hand
  //               on the shell (« effleure-le ») · 2 the fingers round the body, gripping (it pulls with `pull`)
  /* ── the system (chargeur.js) ── */
  pull: 0, //      the charger out of its socket, in cm (plan.js PULL: 0 seated · 1.9 the pins leave the alvéoles · 3.4 clear · 8 out)
  explode: 0, //   « on l'ouvre »: the charger apart along +z (plan.js EXPLODE, explodeOf: rear shell, USB, transformer, transistor,
  //               capacitor, bridge, board, CONTROLLER last); the front shell and its pins stay seated
  see: 0, //       the shell turns to X-ray glass: the parts seen inside, solid (0 painted … 1 glass)
  flow: 0.3, //    the current through the converter (veille pulses: pins → bridge → transistor → transformer → USB → cable → phone);
  //               its width: 1 charging hard … 0.3 near full … 0.03 the thread of « un dixième de watt » — seen with `see` or `explode`
  chop: 1, //      the transistor switching (0 off … 1 on): its blink, so fast it looks steady, and the tight pulses into the transformer
  gate: 1, //      the switching let through (1) or paused (0): the acts beat it word by word in act 3 (« Un paquet. Une pause. »)
  burst: 1, //     burst mode: 0 the transistor chops without a pause · 1 it fires in PACKETS on the `ring` clock (plan.js packetOf)
  ring: 0, //      the whine's clock, in packets (one ring per packet). The acts RAMP it ("none"): ≈ 2/s calm, 3–4/s « s'accentue »,
  //               one per « Un paquet » in act 3; held = frozen
  whine: 1, //     the rings of the whine around the charger (0 none … 1 full): signal while it frightens, veille once understood (`mood`)
  buzz: 0, //      the transformer's vibration, EXAGGERATED (0 … 1): on each packet the two windings pull together, the core trembles
  heart: 0, //     THE CONTROLLER lit (veille, 0 … 1) and its track to the transistor: the heart of the exploded view and of act 3
  hot: 0, //       the shell too hot (signal, 0 … 1): a signal glow that ripples on the shell (the « feu » of the hook at ≤ 0.4; full in « trop chaud »)
  smoke: 0, //     a wisp of smoke from the pins' side and a small spark at the socket's face (0 … 1): « odeur, crépitement »
  shimmer: 0, //   passe 6: the air above the shell trembles (heat haze, ink, never a glow; 0 … 1): « tiède » 0.5, « trop chaud » 1
  dread: 0, //     « tu penses au feu »: the fire imagined (signal glow under/behind the charger, a backlit wisp, an ember at the plug), reversible
  cable: 1, //     the USB-C cable in the charger (1) or gone (0: the charger alone in the socket)
  unplug: 0, //    the cable's phone end: 0 in the phone … 1 off it, fallen down the table's front (« seul dans la prise »)
  /* ── the ear (#ear, main.js: the top slot) ── */
  ear: 0, //       the band « TON OREILLE » up to 20 000 shown (0 … 1). One thing at a time in the top slot
  cad: 0, //       where the sound sits: 0 the switching, beyond the band (silent) … 1 the packets' cadence, inside it (heard): the band lights
  gaps: 0, //      the score of packets and pauses: 0 the packets lit … 1 the PAUSES lit (veille), the packets dim (the chute)
  /* ── the light ── */
  // what it stands around (fx, fy, fz) and its size fs; mood 0 veille → 1 signal (held frank); gel (multiplies)
  fx: C[0], fy: C[1], fz: C[2], fs: 10, mood: 1, gel: 0,
};

// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 34, side: 0, roll: 0, drift: 0.3, dof: 0 };
/** The poses (complete). PROVISIONAL — set on STUBS: the sets' journals give better ones (docs/journal/077-*.md). */
export const VIEW = {
  hook: POSE0,
  hook2: { ...P, tx: 1, ty: 21, tz: 2.4, d: 17, az: -91, el: -20, fov: 50, shift: -130, side: 240, dof: 0 },
  /* ── the story, plein ── */
  // the charger at the skirting, close, three quarters, the shell lit (candidate C: the safe « éclairé »)
  near: { ...P, ...CLOSE, ...T(0.5, 20.5, 3), d: 20, az: -38, el: 8, fov: 34, shift: -150 },
  // the hand by the charger (« débrancher », « effleure-le »): the charger and the hand ≈ 70 % of the width
  hand: { ...P, ...T(2, 22, 4), d: 30, az: -70, el: 14, fov: 34, shift: 0 },
  // from the pillow (« Tu tends l'oreille »): over the sleeper's head, down toward the table, the cable and the charger
  pillow: { ...P, ...T(10, 30, 10), d: 160, az: 71, el: 36, fov: 34, shift: 0, side: 0 }, // the camera above the pillow (y ≈ 95): clear of it; the raised head low right, in front
  // the phone on the table, its screen (« presque plein… »): 98 → 99
  phone: { ...P, ...CLOSE, ...T(25, 51, 30), d: 26, az: -30, el: 36, fov: 34, shift: 0 },
  // along the cable, from the table's corner down to the charger (« le chargeur »): the run's two ends
  cableTop: { ...P, ...T(14, 44, 38), d: 40, az: -40, el: 14, fov: 36, shift: 0 },
  // the bedroom low and wide (the like, the loop's way back): the bed, the sleeper, the table and its lamp, the charger small
  wide: { ...P, ...T(70, 40, 50), d: 240, az: -25, el: 6, fov: 44, shift: 40 },
  /* ── the autopsy ── */
  // the charger whole, plugged, three quarters, calm, on the lamp's pool (« Alors… »)
  whole: { ...P, ...T(0.5, 20.5, 3.2), d: 30, az: -42, el: 14, fov: 30, shift: 0 },
  // the exploded charger along +z (« …on l'ouvre »): every part reads, the controller the most lit; ≥ 60 % of the width
  exploded: { ...P, ...T(-1.3, 21.5, 6.2), d: 38, az: -23, el: 29, fov: 30, shift: 100, side: -35 },
  // close on the bridge (« redressé »), on the transistor (« Un transistor le découpe »), on the transformer, on THE CONTROLLER
  bridge: { ...P, ...CLOSE, ...T(-4.6, 22.1, 5.0), d: 13.6, az: -10, el: 20, fov: 30, shift: 0 },
  transistor: { ...P, ...CLOSE, ...T(2.33, 22.75, 5.33), d: 12.5, az: -40, el: 16, fov: 30, shift: -60, side: -90 },
  // (retouche 15/12: the transformer now stands in the middle of the fan, plan.js EXPLODE — target moved with it, same framing)
  transformer: { ...P, ...CLOSE, ...T(-1.4, 21.25, 7.1), d: 14.2, az: 15, el: 25, fov: 30, shift: 0 },
  heart: { ...P, ...CLOSE, ...T(-1.65, 18.3, 5.4), d: 9.2, az: -30, el: 30, fov: 30, shift: 0 },
  // the transformer big, LOW in the frame (the giant figure or the ear stands above it, y < 790; the part in y 800–1160)
  transformerLow: { ...P, ...T(-1.4, 21.25, 7.1), d: 15.3, az: 15, el: 18, fov: 30, shift: -300 },
  // the charger in X-ray, the cable and the phone in the same frame (« plus ta batterie se remplit, moins il donne »)
  xray: { ...P, ...T(12, 36, 18), d: 80, az: -20, el: 35, fov: 36, shift: 0 },
  // the charger in X-ray, close, alone in the socket (« Seul dans la prise »), lower in the frame (the « 0,1 » above it)
  alone: { ...P, ...T(0.5, 20.5, 3.2), d: 26, az: -40, el: 10, fov: 32, shift: -280 },
  /* ── the climax ── */
  // the transformer in very close up, three quarters: the windings, the core (« Les bobines tirent, poussent »)
  climax: { ...P, ...CLOSE, ...T(0.75, 20.85, 2.25), d: 7.5, az: 28, el: 14, fov: 32, shift: 100 },
  // one step back on « vibre »: the X-rayed shell round it, the rings crossing it into the room
  climaxOut: { ...P, ...T(0.2, 20.5, 3.5), d: 26, az: 12, el: 10, fov: 36, shift: 0 },
  trio: { ...P, ...T(0.8, 19.9, 2.2), d: 15, az: 20, el: 22, fov: 30, shift: 40 }, // the trio on its board, shell open (explode 0.35): act 3 and the verdict
};

/** What a cut to the AUTOPSY sets (no bench: the bedroom recedes around the charger), whatever came before.
 *  `explode`, `see`, `flow`, `chop`, `gate`, `burst`, `ring`, `buzz`, `heart`, `charge` are the act's. */
export const BENCHED = {
  room: 0.3, lamp: 0.7, street: 0.4, table: 1, wake: 0, screen: 0.3, reach: 0, touch: 0, pull: 0, whine: 0, hot: 0, smoke: 0, dread: 0, shimmer: 0,
  cable: 1, unplug: 0, ear: 0, cad: 0, gaps: 0, mood: 0, gel: 0, fx: -2.1, fy: 20.5, fz: 6.5, fs: 12,
};
/** What a cut to the STORY sets: the bedroom at night, everything solid and whole.
 *  `wake`, `charge`, `screen`, `reach`, `touch`, `pull`, `ring`, `whine`, `hot`, `smoke`, `cable`, `unplug` are the act's. */
export const STAGED = {
  room: 1, lamp: 1, street: 1, table: 1, shimmer: 0, explode: 0, see: 0, flow: 0.3, chop: 1, gate: 1, burst: 1, buzz: 0, heart: 0,
  ear: 0, cad: 0, gaps: 0, mood: 1, gel: 0, fx: C[0], fy: C[1], fz: C[2], fs: 10,
};

export function buildWorld(stage) {
  const { scene } = stage;
  const chambre = buildChambre();
  const chargeur = buildChargeur();
  scene.add(chambre.group, chargeur.group);
  if (chambre.env) { scene.environment = chambre.env; scene.environmentIntensity = 0.5; } // the bedroom's panorama in every reflection, if the decor builds one
  stage.grade.gel.set(0xff5b2e);

  const RP = { room: 1, lamp: 1, street: 1, table: 1, wake: 0, charge: 98, screen: 0.5, reach: 0, touch: 0, pull: 0, hot: 0, mood: 0 };
  // 075's socket, every number at rest (no plug: its plug and cord are hidden by chambre.js)
  const SP = { pull: 0, explode: 0, half: 0, heat: 0, melt: 0, burst: 0, arc: 0, spray: 0, flick: 0, flow: 0, wear: 0, soot: 0, tug: 0, room: 1, mood: 0 };
  const CP = {
    pull: 0, explode: 0, see: 0, flow: 0, chop: 0, gate: 0, burst: 0, ring: 0, whine: 0, buzz: 0, heart: 0, hot: 0, smoke: 0, dread: 0, shimmer: 0,
    cable: 1, unplug: 0, room: 1, mood: 0,
  };
  // passe 6 (17/12, « tout est brun-beige » next to the 064): a real night — the house grade without its warm highlights, firmer
  // blacks; the whites of the charger clear, the shadows cool. The lamp stays the one warm thing (chambre.js)
  Object.assign(stage.grade, { contrast: 1.26, pivot: 0.34, saturation: 0.95, vignette: 0.26 });
  stage.grade.highlights.setRGB(0, 0.002, 0.006);
  stage.grade.shadows.setRGB(-0.012, -0.002, 0.016);

  return {
    chambre, chargeur,
    /** Every frame (and several times per frame: it depends on S and `time` only — nothing allocated). */
    apply(S, time) {
      const px = stage.pixelScale();
      RP.room = S.room; RP.lamp = S.lamp; RP.street = S.street; RP.table = S.table; RP.wake = S.wake; RP.charge = S.charge; RP.screen = S.screen;
      RP.reach = S.reach; RP.touch = S.touch; RP.pull = S.pull; RP.hot = S.hot; RP.mood = S.mood;
      chambre.update(RP, time, px);
      SP.room = S.room;
      chambre.prise.update(SP, time, px);
      CP.pull = S.pull; CP.explode = S.explode; CP.see = S.see; CP.flow = S.flow; CP.chop = S.chop; CP.gate = S.gate;
      CP.burst = S.burst; CP.ring = S.ring; CP.whine = S.whine; CP.buzz = S.buzz; CP.heart = S.heart; CP.hot = S.hot;
      CP.smoke = S.smoke; CP.dread = S.dread; CP.shimmer = S.shimmer; CP.cable = S.cable; CP.unplug = S.unplug; CP.room = S.room; CP.mood = S.mood;
      chargeur.update(CP, time, px);
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.25);
      // the night: the key a clean white on the hero (passe 6: was warm 0xfff0e2 — the charger read cream), a cold rim (the
      // street, behind; was the lamp's 0xffc890), a cool low fill; the hemisphere almost off — the room is lit by its lamp and
      // the street, never by the studio
      stage.lights.rim.color.set(0xc4d4ff); stage.lights.rim.intensity = 1.1;
      stage.lights.fill.color.set(0xc0cee6); stage.lights.fill.intensity = 0.12;
      stage.lights.key.color.set(0xf6f8ff); stage.lights.key.intensity = 2.1;
      stage.lights.hemi.intensity = 0.06;
      scene.fog.density = 0.00002;
    },
  };
}

export {
  DEG, FLOOR, ROOM, WALL, PLINTHE, WINDOW, STREET, SOCKET, TABLE, LAMP, PHONE, BED, SLEEPER, CHARGER, PULL, chargerAt, CABLE,
  EXPLODE, explodeOf, PACKET, packetOf, RING,
};
